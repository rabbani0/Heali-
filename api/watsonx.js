import { SYSTEM_PROMPT, buildIntakePrompt, parseModelJson } from "./prompts.js";
import { checkEmergencyOverride } from "./safetyRules.js";
import {
  chat,
  detectLanguage,
  translateText,
  translateJsonValues,
  checkSymptomsVague
} from "./watsonxService.js";
import fs from "fs";
import path from "path";

function getMatchedGuidelines(englishText) {
  try {
    const filePath = path.join(process.cwd(), "api", "knowledge", "symptomGuidelines.json");
    if (!fs.existsSync(filePath)) return [];
    
    const rawData = fs.readFileSync(filePath, "utf-8");
    const guidelines = JSON.parse(rawData);
    
    const cleanText = (englishText || "").toLowerCase().replace(/[^a-z0-9\s]/g, "");
    const words = new Set(cleanText.split(/\s+/));
    
    const matches = [];
    for (const entry of guidelines) {
      let score = 0;
      for (const keyword of entry.keywords) {
        if (words.has(keyword.toLowerCase()) || cleanText.includes(keyword.toLowerCase())) {
          score++;
        }
      }
      if (score > 0) {
        matches.push({ entry, score });
      }
    }
    
    matches.sort((a, b) => b.score - a.score);
    return matches.slice(0, 5).map(m => m.entry);
  } catch (e) {
    console.error("Error reading/matching guidelines:", e);
    return [];
  }
}

function determineIntakeStep(chat_history) {
  const assistantMessages = (chat_history || []).filter(m => m.role === "assistant");
  
  if (assistantMessages.length <= 1) {
    return 1;
  }
  
  const lastQuestion = assistantMessages[assistantMessages.length - 1].text.toLowerCase();
  
  if (lastQuestion.includes("bothering you") || lastQuestion.includes("describe your symptoms") || lastQuestion.includes("describe the symptoms") || lastQuestion.includes("experiencing today") || lastQuestion.includes("feel free to describe")) {
    return 2;
  }
  if (lastQuestion.includes("where exactly") || lastQuestion.includes("located") || lastQuestion.includes("how long") || lastQuestion.includes("bruise") || lastQuestion.includes("mark") || lastQuestion.includes("location")) {
    return 3;
  }
  if (lastQuestion.includes("rate") || lastQuestion.includes("1 to 10") || lastQuestion.includes("pain level") || lastQuestion.includes("pain or discomfort level") || lastQuestion.includes("intensity")) {
    return 4;
  }
  if (lastQuestion.includes("medication") || lastQuestion.includes("taking") || lastQuestion.includes("medicine") || lastQuestion.includes("prescription") || lastQuestion.includes("counter")) {
    return 5;
  }
  if (lastQuestion.includes("medical history") || lastQuestion.includes("diabetes") || lastQuestion.includes("sugar") || lastQuestion.includes("blood pressure") || lastQuestion.includes("conditions")) {
    return 6;
  }
  
  // Fallback to user message count
  const userMessages = (chat_history || []).filter(m => m.role === "user");
  return Math.min(userMessages.length + 1, 6);
}

export default async function handler(req, res) {
  // Set CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).send("OK");
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const {
    action,
    text,
    user_language,
    symptoms,
    symptoms_english,
    medications_history,
    medications_history_english,
    pain_score,
    clarification_text,
    clarification_asked,
    new_message
  } = req.body;

  // Input length guard
  const incomingMessage = new_message || text || symptoms || "";
  if (incomingMessage.length > 2000) {
    return res.status(400).json({ error: "Please shorten your message. Input exceeds the limit of 2000 characters." });
  }

  // Retrieve credentials from Environment Variables
  const credentials = {
    apiKey: process.env.WATSONX_API_KEY,
    projectId: process.env.WATSONX_PROJECT_ID,
    baseUrl: process.env.WATSONX_BASE_URL || "https://us-south.ml.cloud.ibm.com",
    modelId: process.env.WATSONX_MODEL_ID || "meta-llama/llama-3-3-70b-instruct"
  };

  if (!credentials.apiKey || !credentials.projectId) {
    return res.status(500).json({
      error: "IBM WatsonX credentials are not configured on the server. Please check environment variables."
    });
  }

  try {
    if (action === "chat_intake") {
      const { chat_history, new_message, user_language } = req.body;
      const userLang = user_language || "English";

      // Get the english translation of the new message for safety rule checks and guideline retrieval
      let englishMessage = new_message;
      if (userLang.toLowerCase() !== "english") {
        try {
          englishMessage = await translateText(new_message, "English", credentials);
        } catch (e) {}
      }

      // Run safety emergency overrides
      const safetyCheckOriginal = checkEmergencyOverride(new_message, userLang);
      const safetyCheckEnglish = checkEmergencyOverride(englishMessage, "English");
      const isEmergency = safetyCheckOriginal.isEmergency || safetyCheckEnglish.isEmergency;
      const matchedKeyword = safetyCheckOriginal.matchedKeyword || safetyCheckEnglish.matchedKeyword;

      // Extract guidelines using englishMessage
      const matched = getMatchedGuidelines(englishMessage);

      // Define the conversational intake steps
      const step = determineIntakeStep(chat_history);

      let stepInstruction = "";
      let forceTriage = false;

      if (step === 1) {
        stepInstruction = 
          `Step 1: The user has just greeted or started the conversation.
          - If their message is just a greeting (e.g. "hi", "hello", "hey", etc.) and does not describe symptoms, reply with: "Hi! What's bothering you today? If you are feeling ill, please describe your symptoms or health concerns."
          - If they did describe symptoms, ask a short, dynamic, empathetic follow-up question in ${userLang} to find out details about these symptoms, such as where exactly the pain, bruise, mark, or discomfort is located, and when it started.
          - Set "ready_for_triage" to false.
          - Set "triage_result" to null.`;
      } else if (step === 2) {
        stepInstruction = 
          `Step 2: The user has reported symptoms. Ask a short, dynamic, empathetic follow-up question in ${userLang} to find out details about these symptoms, such as where exactly the pain, bruise, mark, or discomfort is located, and when it started. Do not rate pain, check medications, or history yet.
          - Set "ready_for_triage" to false.
          - Set "triage_result" to null.`;
      } else if (step === 3) {
        stepInstruction = 
          `Step 3: Ask a short, empathetic question in ${userLang} requesting the user to rate their pain or discomfort level on a scale from 1 to 10. Do not ask about medications or history yet.
          - Set "ready_for_triage" to false.
          - Set "triage_result" to null.`;
      } else if (step === 4) {
        stepInstruction = 
          `Step 4: The user has rated their pain. Ask a short, empathetic question in ${userLang} asking if they are currently taking any prescription or over-the-counter medications. Do not ask about history yet.
          - Set "ready_for_triage" to false.
          - Set "triage_result" to null.`;
      } else if (step === 5) {
        stepInstruction = 
          `Step 5: Ask a short, empathetic question in ${userLang} about their medical history (e.g. existing conditions like diabetes, sugar, high blood pressure, or allergies). Do not perform triage yet.
          - Set "ready_for_triage" to false.
          - Set "triage_result" to null.`;
      } else {
        stepInstruction = 
          `Step 6: The user has answered all questions (symptoms, pain rating, medications, and medical history). Conclude the conversation warmly in ${userLang}, set "ready_for_triage" to true, and generate the full "triage_result" JSON object based on the gathered information.`;
        forceTriage = true;
      }

      // Prepare system prompt for dynamic intake conversation
      let systemPrompt = 
        `You are Heali AI, an empathetic health intake assistant. Your goal is to gather details about a patient's symptoms so that we can provide general educational triage and advice.

Follow these rules strictly:
1. Have a natural, warm, and empathetic conversation.
2. Ask context-aware, relevant follow-up questions one by one. Do not ask for everything at once. Keep your questions and responses extremely short, sweet, and dynamic (maximum 1 sentence, under 20 words).
3. We are following a 5-step intake pipeline. Perform the instructions for the current step:
${stepInstruction}
4. Respond ONLY in valid JSON matching this schema:
{
  "reply": "<your short conversational reply or question>",
  "ready_for_triage": true|false,
  "triage_result": null or {
    "possibleConditions": [
      {"name": "<condition>", "likelihood": "low|medium|high", "why": "<short description under 12 words>"}
    ],
    "urgencyLevel": "low|moderate|urgent|emergency",
    "urgencyReason": "<urgency reason under 12 words>",
    "homeRemedies": ["<actionable tip>", "..."],
    "whenToSeeADoctor": "<short guidance>",
    "disclaimer": "This is educational information, not a medical diagnosis. Please consult a qualified doctor for confirmation and not a substitute for professional medical advice.",
    "sources": [
      {"source": "WHO|CDC|MedlinePlus", "url": "<url>"}
    ],
    "patientSymptoms": "<short summary of user's reported symptoms>",
    "patientMedications": "<short summary of patient medications & medical history>",
    "patientPainScale": "<1-10 score or assessment>"
  }
}
5. If the user indicates a medical emergency (e.g. chest pain, difficulty breathing, matched override), immediately bypass all steps, set "ready_for_triage" to true, and triage_result.urgencyLevel to "emergency".
6. Maintain the conversation and generate the JSON values in the user's language: ${userLang}. All JSON keys must remain in English.`;

      if (matched.length > 0) {
        systemPrompt += `\n\n[VERIFIED MEDICAL CONTEXT FROM TRUSTED SOURCES]:\n` +
          matched.map(g => `- Source: ${g.source}, URL: ${g.url}, Summary: ${g.summary}`).join("\n") +
          `\n\nGround your answers in the above context where applicable and do not contradict it. Under "sources", list which of the provided sources you actually used.`;
      }

      // Format history messages
      const formattedHistory = (chat_history || []).map(m => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.text
      }));

      // Keep context of last 12 messages (6 turns)
      const contextMessages = formattedHistory.slice(-12);
      contextMessages.push({ role: "user", content: new_message });

      let resultJson;
      try {
        const rawResponse = await chat(systemPrompt, contextMessages, credentials, { temperature: 0.5, maxTokens: 1500 });
        resultJson = parseModelJson(rawResponse);
      } catch (err) {
        console.error("watsonx chat_intake error:", err);
        resultJson = {
          reply: "I understand. I am preparing your report now.",
          ready_for_triage: true,
          triage_result: {
            possibleConditions: [],
            urgencyLevel: "low",
            urgencyReason: "Failed to connect to triage model.",
            homeRemedies: ["Rest and monitor symptoms."],
            whenToSeeADoctor: "If symptoms worsen.",
            disclaimer: "This is educational information, not a medical diagnosis. Please consult a qualified doctor for confirmation and not a substitute for professional medical advice.",
            sources: matched.map(m => ({ source: m.source, url: m.url }))
          }
        };
      }

      // Force programmatic overrides to prevent the model from triggering triage early
      if (!forceTriage && !isEmergency) {
        resultJson.ready_for_triage = false;
        resultJson.triage_result = null;
      }

      // Force emergency overrides
      if (isEmergency) {
        resultJson.ready_for_triage = true;
        if (!resultJson.triage_result) {
          resultJson.triage_result = {
            possibleConditions: [],
            homeRemedies: ["Do not exert yourself. Sit upright.", "Stay calm."],
            whenToSeeADoctor: "Seek immediate medical attention.",
            disclaimer: "This is educational information, not a medical diagnosis. Please consult a qualified doctor for confirmation and not a substitute for professional medical advice.",
            sources: matched.map(m => ({ source: m.source, url: m.url }))
          };
        }
        resultJson.triage_result.urgencyLevel = "emergency";
        resultJson.triage_result.urgencyReason = 
          "Certain words match patterns indicating a potential medical emergency. Please seek immediate care.";
      }

      if (resultJson.ready_for_triage && resultJson.triage_result) {
        // Populate sources if empty
        if (!resultJson.triage_result.sources || resultJson.triage_result.sources.length === 0) {
          resultJson.triage_result.sources = matched.map(m => ({ source: m.source, url: m.url }));
        }

        // Generate English version of the triage result for PDF utility
        let englishResult = resultJson.triage_result;
        if (userLang.toLowerCase() !== "english") {
          try {
            englishResult = await translateJsonValues(resultJson.triage_result, "English", credentials);
            if (isEmergency) {
              englishResult.urgencyLevel = "emergency";
              englishResult.urgencyReason = "Emergency override matched.";
            }
          } catch (e) {
            console.error("Translation of triage to English failed:", e);
          }
        }

        return res.status(200).json({
          reply: resultJson.reply,
          ready_for_triage: true,
          triage_result: resultJson.triage_result,
          triage_result_english: englishResult
        });
      }

      return res.status(200).json({
        reply: resultJson.reply || "Thank you, please describe more details.",
        ready_for_triage: false,
        triage_result: null
      });
    }

    if (action === "generate_question") {
      const {
        step,
        symptoms,
        symptoms_english,
        medications_history,
        medications_history_english,
        user_language
      } = req.body;
      const userLang = user_language || "English";

      let prompt = "";
      if (step === 1) {
        prompt = `Based on the patient's described symptoms: "${symptoms_english}", ask a short, sweet, dynamic follow-up question in ${userLang} asking if they are currently taking any medications or have a medical history relevant to these symptoms. Keep it very brief, empathetic, conversational, and direct (exactly 1 sentence, maximum 15 words). Do not include any greeting, preamble, or markdown formatting.`;
      } else if (step === 2) {
        prompt = `Based on the patient's symptoms: "${symptoms_english}" and medications/history: "${medications_history_english}", ask a short, sweet, dynamic question in ${userLang} asking them to rate their pain level from 1 to 10. Keep it very brief and direct (exactly 1 sentence, maximum 15 words). Do not include any greeting, preamble, or markdown formatting.`;
      } else {
        return res.status(400).json({ error: "Invalid step for question generation" });
      }

      const generated = await chat(
        "You are Heali AI, an empathetic health intake assistant. Your goal is to generate short, sweet, dynamic questions in the user's language.",
        prompt,
        credentials,
        { temperature: 0.7, maxTokens: 80 }
      );

      return res.status(200).json({ question: generated.trim() });
    }

    if (action === "chat_followup") {
      const {
        chat_history,
        new_message,
        user_language,
        triage_result
      } = req.body;
      const userLang = user_language || "English";

      const systemPrompt = 
        `You are Heali AI, a helpful and empathetic health information assistant. ` +
        `The user has completed a health symptom assessment with these results:\n` +
        `Urgency Level: ${triage_result?.urgencyLevel || "low"}\n` +
        `Urgency Reason: ${triage_result?.urgencyReason || "None"}\n` +
        `Possible Conditions: ${JSON.stringify(triage_result?.possibleConditions || [])}\n` +
        `Home Remedies: ${JSON.stringify(triage_result?.homeRemedies || [])}\n` +
        `When to see doctor: ${triage_result?.whenToSeeADoctor || ""}\n\n` +
        `You are now chatting with them and answering follow-up questions about their symptoms and assessment results. ` +
        `Follow these rules strictly:\n` +
        `1. Answer the user's question directly, empathetically, and educationally.\n` +
        `2. Keep your response extremely brief, short, and sweet (maximum 2 sentences, under 30 words total).\n` +
        `3. Respond in the user's language: ${userLang}.\n` +
        `4. Never diagnose them with certainty. Maintain a general, educational tone. Advise them to seek professional medical advice if they ask for specific diagnoses, drug dosages, or prescriptions.\n` +
        `5. Do not include any HTML, markdown code blocks, or preamble.`;

      // Map chat history messages
      const formattedHistory = (chat_history || []).map(m => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.text
      }));

      // Keep context of last 12 messages to prevent overflow
      const contextMessages = formattedHistory.slice(-12);
      contextMessages.push({ role: "user", content: new_message });

      const answer = await chat(systemPrompt, contextMessages, credentials, { temperature: 0.5, maxTokens: 150 });
      return res.status(200).json({ answer: answer.trim() });
    }

    if (action === "detect_and_translate") {
      let detectedLang = user_language || "English";
      if (detectedLang === "Auto-detect") {
        detectedLang = await detectLanguage(text, credentials);
      }
      const englishText = await translateText(text, "English", credentials);
      return res.status(200).json({
        detected_language: detectedLang,
        english_text: englishText
      });
    }

    if (action === "triage") {
      let finalSymptoms = symptoms;
      let finalSymptomsEnglish = symptoms_english;
      let userLang = user_language || "English";

      // 1. Process clarification if provided
      if (clarification_text && clarification_text.trim()) {
        const clarificationEnglish = await translateText(clarification_text, "English", credentials);
        finalSymptoms = `${symptoms} (Clarificación: ${clarification_text.trim()})`;
        finalSymptomsEnglish = `${symptoms_english} (Clarification: ${clarificationEnglish.trim()})`;
      }

      // 2. Run Vague Symptom Check if clarification hasn't been asked yet
      if (!clarification_asked && (!clarification_text || !clarification_text.trim())) {
        const vagueCheck = await checkSymptomsVague(finalSymptomsEnglish, credentials);
        if (vagueCheck.is_vague) {
          const rawQuestion = vagueCheck.clarifying_question || "Could you provide more details about your symptoms?";
          const translatedQuestion = await translateText(rawQuestion, userLang, credentials);
          return res.status(200).json({
            is_vague: true,
            clarifying_question: translatedQuestion
          });
        }
      }

      // 3. Run Rule-Based Emergency Override Check (on both original and translated text)
      // Done BEFORE any model call as requested
      const safetyCheckOriginal = checkEmergencyOverride(finalSymptoms, userLang);
      const safetyCheckEnglish = checkEmergencyOverride(finalSymptomsEnglish, "English");

      const isEmergency = safetyCheckOriginal.isEmergency || safetyCheckEnglish.isEmergency;
      const matchedKeyword = safetyCheckOriginal.matchedKeyword || safetyCheckEnglish.matchedKeyword;

      // Extract guidelines using englishMessage
      const matched = getMatchedGuidelines(finalSymptomsEnglish);

      // 4. Send Structured Intake to Watsonx
      const userMessage = buildIntakePrompt(
        finalSymptomsEnglish,
        medications_history_english || "None",
        pain_score
      );

      let dynamicSystemPrompt = SYSTEM_PROMPT;
      if (matched.length > 0) {
        dynamicSystemPrompt += `\n\n[VERIFIED MEDICAL CONTEXT FROM TRUSTED SOURCES]:\n` +
          matched.map(g => `- Source: ${g.source}, URL: ${g.url}, Summary: ${g.summary}`).join("\n") +
          `\n\nGround your answers in the above context where applicable and do not contradict it. Under "sources", list which of the provided sources you actually used.`;
      }

      let resultJson;
      try {
        const rawResponse = await chat(dynamicSystemPrompt, userMessage, credentials, { maxTokens: 1500 });
        resultJson = parseModelJson(rawResponse);
      } catch (err) {
        console.error("watsonx model chat error, generating fallback JSON:", err);
        // Fallback result in case WatsonX model fails to return standard JSON structure
        resultJson = {
          languageDetected: userLang,
          possibleConditions: [],
          urgencyLevel: "low",
          urgencyReason: "Failed to query symptom model. Please consult a professional.",
          homeRemedies: ["Rest and monitor symptoms.", "Stay hydrated."],
          whenToSeeADoctor: "If symptoms persist or worsen.",
          disclaimer: "This is educational information, not a medical diagnosis. Please consult a qualified doctor for confirmation and not a substitute for professional medical advice.",
          sources: matched.map(m => ({ source: m.source, url: m.url }))
        };
      }

      // 5. Merge in safety rule result: force "emergency" if matching patterns
      if (isEmergency) {
        resultJson.urgencyLevel = "emergency";
        resultJson.urgencyReason = 
          "Certain words in your message match patterns that can indicate a medical emergency. " +
          "Please seek immediate emergency care.";
        resultJson.urgencySource = "safety_rule";
        resultJson.safetyRuleMatched = matchedKeyword;
      } else {
        resultJson.urgencySource = "model_assessment";
        // Ensure no safetyRuleMatched is returned
        delete resultJson.safetyRuleMatched;
      }

      // Populate sources if empty
      if (!resultJson.sources || resultJson.sources.length === 0) {
        resultJson.sources = matched.map(m => ({ source: m.source, url: m.url }));
      }

      // 6. Translate response values back to target language
      const resultTranslated = await translateJsonValues(resultJson, userLang, credentials);

      // Re-apply emergency override parameters in translated JSON if needed
      if (isEmergency) {
        resultTranslated.urgencyLevel = "emergency";
        resultTranslated.urgencySource = "safety_rule";
        resultTranslated.safetyRuleMatched = matchedKeyword;

        resultJson.urgencyLevel = "emergency";
        resultJson.urgencySource = "safety_rule";
        resultJson.safetyRuleMatched = matchedKeyword;
      } else {
        resultTranslated.urgencySource = "model_assessment";
        delete resultTranslated.safetyRuleMatched;

        resultJson.urgencySource = "model_assessment";
        delete resultJson.safetyRuleMatched;
      }

      return res.status(200).json({
        translated: resultTranslated,
        english: resultJson
      });
    }

    return res.status(400).json({ error: "Invalid action" });
  } catch (error) {
    console.error("API handler error:", error);
    return res.status(500).json({ error: error.message });
  }
}
