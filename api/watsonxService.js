import { VAGUE_CHECK_PROMPT, parseModelJson } from "./prompts.js";

let cachedToken = null;
let tokenExpiry = 0; // timestamp in ms

export async function getBearerToken(apiKey) {
  const now = Date.now();
  if (cachedToken && now < tokenExpiry - 60000) {
    return cachedToken;
  }

  const response = await fetch("https://iam.cloud.ibm.com/identity/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({
      grant_type: "urn:ibm:params:oauth:grant-type:apikey",
      apikey: apiKey
    })
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to get IAM token (${response.status}): ${text}`);
  }

  const data = await response.json();
  cachedToken = data.access_token;
  tokenExpiry = now + (data.expires_in || 3600) * 1000;
  return cachedToken;
}

export async function chat(systemPrompt, userMessage, credentials, options = {}) {
  const { apiKey, projectId, baseUrl, modelId } = credentials;
  const url = `${baseUrl.replace(/\/$/, "")}/ml/v1/text/chat?version=2024-03-14`;

  let formattedMessages = [];
  if (Array.isArray(userMessage)) {
    formattedMessages = userMessage.map(msg => ({
      role: msg.role === "assistant" ? "assistant" : "user",
      content: msg.content || msg.text || ""
    }));
  } else {
    formattedMessages = [
      { role: "user", content: String(userMessage) }
    ];
  }

  const payload = {
    model_id: modelId,
    project_id: projectId,
    messages: [
      { role: "system", content: systemPrompt },
      ...formattedMessages
    ],
    temperature: options.temperature ?? 0.2,
    max_tokens: options.maxTokens ?? 1500
  };

  const maxRetries = 2;
  const baseDelay = 1000;
  const backoffFactor = 2;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const token = await getBearerToken(apiKey);
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(20000)
      });

      if (response.status === 429) {
        if (attempt < maxRetries) {
          const retryAfter = response.headers.get("Retry-After");
          const sleepTime = retryAfter 
            ? parseFloat(retryAfter) * 1000 
            : (baseDelay * Math.pow(backoffFactor, attempt)) + Math.random() * 400;
          console.warn(`watsonx.ai 429 Rate Limit hit. Retrying in ${sleepTime} ms...`);
          await new Promise(resolve => setTimeout(resolve, sleepTime));
          continue;
        }
        throw new Error(`watsonx.ai error (429) after ${maxRetries} retries: ${await response.text()}`);
      }

      if (!response.ok) {
        const text = await response.text();
        if (response.status === 404) {
          try {
            const data = JSON.parse(text);
            if (data.errors && data.errors.some(e => e.code === "container_not_found")) {
              throw new Error(
                "watsonx.ai could not find the project_id in this region or account. " +
                "Check that project_id was copied from the current watsonx.ai project details " +
                "and that base_url matches the same region as the project."
              );
            }
          } catch (e) {}
        }
        throw new Error(`watsonx.ai error (${response.status}): ${text}`);
      }

      const data = await response.json();
      if (data.choices && data.choices[0] && data.choices[0].message) {
        return data.choices[0].message.content;
      }
      throw new Error(`Unexpected response shape: ${JSON.stringify(data)}`);
    } catch (err) {
      if (attempt < maxRetries && err.name !== "AbortError") {
        const sleepTime = (baseDelay * Math.pow(backoffFactor, attempt)) + Math.random() * 400;
        console.warn(`Network error calling watsonx.ai. Retrying in ${sleepTime} ms... Error: ${err.message}`);
        await new Promise(resolve => setTimeout(resolve, sleepTime));
        continue;
      }
      throw err;
    }
  }
}

export async function detectLanguage(text, credentials) {
  const trimmed = text.trim();
  if (!trimmed || trimmed.length < 3) {
    return "English";
  }

  const systemPrompt = 
    "Analyze the following text and determine its language. " +
    "Respond with ONLY the name of the language in English (e.g. 'Spanish', 'French', 'German', 'English'). " +
    "Do not include punctuation, explanation, or markdown formatting. If unsure, respond with 'English'.";
  const userMessage = `Text to analyze:\n"""${text}"""`;

  try {
    const detected = await chat(systemPrompt, userMessage, credentials, { temperature: 0.0, maxTokens: 20 });
    let clean = detected.trim();
    // Keep alphanumeric and spaces, clean up casing
    clean = clean.replace(/[^a-zA-Z\s]/g, "").trim();
    if (clean.length > 0) {
      // Title case (e.g. "Spanish")
      return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
    }
    return "English";
  } catch (e) {
    console.error("Language detection error:", e);
    return "English";
  }
}

export async function translateText(text, targetLang, credentials) {
  if (!text || !text.trim()) {
    return text;
  }
  const targetClean = targetLang.trim().charAt(0).toUpperCase() + targetLang.trim().slice(1).toLowerCase();
  if (targetClean === "English") {
    return text;
  }

  const systemPrompt = 
    `You are a professional medical translator. Translate the user's text into ${targetClean}. ` +
    "Provide only the direct translation. Do not include any explanation, greeting, preamble, or markdown formatting.";
  const userMessage = `Text to translate:\n"""${text}"""`;

  try {
    const translated = await chat(systemPrompt, userMessage, credentials, { temperature: 0.0, maxTokens: 500 });
    return translated.trim();
  } catch (e) {
    console.error("Translation error:", e);
    return text;
  }
}

export async function translateJsonValues(data, targetLang, credentials) {
  if (!targetLang) {
    return data;
  }
  const targetClean = targetLang.trim().charAt(0).toUpperCase() + targetLang.trim().slice(1).toLowerCase();
  if (targetClean === "English") {
    return data;
  }

  const jsonStr = JSON.stringify(data, null, 2);
  const systemPrompt = 
    `You are a professional medical translator. Translate all English text values in the following JSON into ${targetClean}. ` +
    "Follow these rules strictly:\n" +
    "1. Keep all JSON keys exactly the same (in English).\n" +
    "2. Keep structural values like 'urgencyLevel' (low, moderate, urgent, emergency) and 'likelihood' (low, medium, high) in English.\n" +
    "3. Translate names of conditions, explanations, reasons, remedies, doctor advice, and disclaimer into natural, grammatically correct medical terminology in the target language. Keep sources array as is.\n" +
    "4. Respond ONLY with the valid translated JSON. Do not include markdown fences, preamble, or any extra text.";
  const userMessage = `JSON to translate:\n${jsonStr}`;

  try {
    const translatedRaw = await chat(systemPrompt, userMessage, credentials, { temperature: 0.0, maxTokens: 1500 });
    const translatedData = parseModelJson(translatedRaw);
    if (translatedData && typeof translatedData === "object") {
      // Enforce the standard keys
      translatedData.urgencyLevel = data.urgencyLevel || "low";
      
      const requiredKeys = ["possibleConditions", "urgencyReason", "homeRemedies", "whenToSeeADoctor", "disclaimer", "sources", "patientSymptoms", "patientMedications", "patientPainScale"];
      for (const key of requiredKeys) {
        if (!(key in translatedData)) {
          translatedData[key] = data[key] || (key === "homeRemedies" || key === "possibleConditions" || key === "sources" ? [] : "");
        }
      }
      return translatedData;
    }
  } catch (e) {
    console.error("JSON translation error:", e);
  }
  return data;
}

export async function checkSymptomsVague(symptoms, credentials) {
  try {
    const rawReply = await chat(VAGUE_CHECK_PROMPT, `Symptoms: ${symptoms}`, credentials, { temperature: 0.0, maxTokens: 200 });
    const result = parseModelJson(rawReply);
    if (result && typeof result === "object" && "is_vague" in result) {
      return result;
    }
  } catch (e) {
    console.error("Vague symptom check error:", e);
  }
  return { is_vague: false, clarifying_question: "" };
}
