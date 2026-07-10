// src/App.jsx
// ----------------------------------------------------
// Main React component for the Heali AI Symptom Triage Checker.

import React, { useState, useEffect, useRef } from "react";
import { 
  HeartPulse, 
  Send, 
  RefreshCw, 
  FileDown, 
  AlertTriangle, 
  Activity, 
  ShieldAlert, 
  Info,
  Calendar,
  AlertCircle,
  Sun,
  Moon
} from "lucide-react";
import { generatePdfSummary } from "./utils/pdfExporter";

// UI Translations matching Streamlit prototype
const UI_TRANSLATIONS = {
  English: {
    greeting: "Hello! I am Heali AI. Please describe the symptoms or health concerns you are experiencing today.",
    analyzing: "Analyzing...",
    complete: "Assessment complete. I've generated your triage summary report below.",
    title: "Heali AI",
    caption: "Conversational health intake assistant. This tool provides general educational guidance only — it does not replace a medical diagnosis.",
    start_over: "Start Over",
    disclaimer_caption: "⚠️ If you are experiencing a medical emergency, call your local emergency number immediately. Do not rely solely on this tool.",
    download_pdf: "Download PDF Summary",
    conditions_title: "Possible Conditions",
    remedies_title: "General Self-Care Suggestions",
    doctor_title: "When to See a Doctor",
    disclaimer_title: "Disclaimer",
    submitting: "Submitting...",
    continue_btn: "Continue",
    detecting: "Detecting language..."
  },
  Spanish: {
    greeting: "¡Hola! Soy Heali AI. Describa los síntomas o inquietudes de salud que está experimentando hoy.",
    analyzing: "Analizando...",
    complete: "Evaluación completada. He generado su informe de triaje a continuación.",
    title: "Heali AI",
    caption: "Asistente de admisión de salud conversacional. Esta herramienta proporciona orientación educativa general únicamente y no reemplaza un diagnóstico médico.",
    start_over: "Comenzar de Nuevo",
    disclaimer_caption: "⚠️ Si está experimentando una emergencia médica, llame a su número de emergencia local de inmediato. No dependa únicamente de esta herramienta.",
    download_pdf: "Descargar Resumen en PDF",
    conditions_title: "Posibles Condiciones",
    remedies_title: "Sugerencias Generales de Cuidado Personal",
    doctor_title: "Cuándo Ver a un Médico",
    disclaimer_title: "Descargo de Responsabilidad",
    submitting: "Enviando...",
    continue_btn: "Continuar",
    detecting: "Detectando idioma..."
  },
  French: {
    greeting: "Bonjour ! Je suis Heali AI. Veuillez décrire les symptômes ou les problèmes de santé que vous rencontrez aujourd'hui.",
    analyzing: "Analyse...",
    complete: "Évaluation terminée. J'ai généré votre rapport de triage ci-dessous.",
    title: "Heali AI",
    caption: "Assistant d'admission de santé conversationnel. Cet outil fournit des conseils éducatifs généraux uniquement et ne remplace pas un diagnostic médical.",
    start_over: "Recommencer",
    disclaimer_caption: "⚠️ Si vous êtes confronté à une urgence médicale, appelez immédiatement votre numéro d'urgence local. Ne vous fiez pas uniquement à cet outil.",
    download_pdf: "Télécharger le Résumé en PDF",
    conditions_title: "Conditions Possibles",
    remedies_title: "Suggestions Générales d'Auto-Soins",
    doctor_title: "Quand Consulter un Médecin",
    disclaimer_title: "Clause de Non-Responsabilité",
    submitting: "Envoi...",
    continue_btn: "Continuer",
    detecting: "Détection de la langue..."
  },
  German: {
    greeting: "Hallo! Ich bin Heali AI. Bitte beschreiben Sie die Symptome oder gesundheitlichen Beschwerden, die Sie heute haben.",
    analyzing: "Analysieren...",
    complete: "Bewertung abgeschlossen. Ich habe Ihren Triage-Bericht unten erstellt.",
    title: "Heali AI",
    caption: "Gesprächiger Assistent zur Aufnahme. Dieses Tool dient nur zur allgemeinen Aufklärung und ersetzt keine medizinische Diagnose.",
    start_over: "Neu Starten",
    disclaimer_caption: "⚠️ Wenn Sie einen medizinischen Notfall haben, rufen Sie sofort Ihre örtliche Notrufnummer an. Verlassen Sie sich nicht ausschließlich auf dieses Tool.",
    download_pdf: "PDF-Zusammenfassung Herunterladen",
    conditions_title: "Mögliche Erkrankungen",
    remedies_title: "Allgemeine Vorschläge zur Selbstfürsorge",
    doctor_title: "Wann Sie einen Arzt aufsuchen sollten",
    disclaimer_title: "Haftungsausschluss",
    submitting: "Übermittlung...",
    continue_btn: "Weiter",
    detecting: "Sprache erkennen..."
  },
  Portuguese: {
    greeting: "Olá! Sou Heali AI. Descreva os sintomas ou preocupações de saúde que está a sentir hoje.",
    analyzing: "Analisando...",
    complete: "Avaliação concluída. Gere seu relatório de triagem abaixo.",
    title: "Heali AI",
    caption: "Assistente conversacional de triagem. Esta ferramenta fornece apenas orientação educacional geral e não substitui o diagnóstico médico.",
    start_over: "Recomeçar",
    disclaimer_caption: "⚠️ Se estiver a passar por uma emergência médica, ligue imediatamente para o número de emergência local. Não confie apenas nesta ferramenta.",
    download_pdf: "Baixar Resumo em PDF",
    conditions_title: "Possíveis Condições",
    remedies_title: "Sugestões Gerais de Cuidados Pessoais",
    doctor_title: "Quando Consultar um Médico",
    disclaimer_title: "Aviso Legal",
    submitting: "Enviando...",
    continue_btn: "Continuar",
    detecting: "Detetando idioma..."
  },
  Hindi: {
    greeting: "नमस्ते! मैं हीली एआई हूँ। कृपया आज आपको होने वाले लक्षणों या स्वास्थ्य चिंताओं के बारे में बताएं।",
    analyzing: "विश्लेषण किया जा रहा है...",
    complete: "मूल्यांकन पूरा हुआ। मैंने नीचे आपकी ट्राइएज रिपोर्ट तैयार कर दी है।",
    title: "Heali AI",
    caption: "संवादात्मक स्वास्थ्य इनटेक सहायक। यह उपकरण केवल सामान्य शैक्षिक मार्गदर्शन प्रदान करता है - यह एक वास्तविक चिकित्सा निदान को प्रतिस्थापित नहीं करता है।",
    start_over: "फिर से शुरू करें",
    disclaimer_caption: "⚠️ यदि आप किसी चिकित्सीय आपात स्थिति का सामना कर रहे हैं, तो तुरंत अपने स्थानीय आपातकालीन नंबर पर कॉल करें। केवल इस उपकरण पर निर्भर न रहें।",
    download_pdf: "पीडीएफ सारांश डाउनलोड करें",
    conditions_title: "संभावित स्थितियां",
    remedies_title: "सामान्य स्व-देखभाल सुझाव",
    doctor_title: "डॉक्टर को कब दिखाना है",
    disclaimer_title: "अस्वीकरण",
    submitting: "जमा किया जा रहा है...",
    continue_btn: "आगे बढ़ें",
    detecting: "भाषा पहचानी जा रही है..."
  },
  Tamil: {
    greeting: "வணக்கம்! நான் ஹீலி AI. இன்று நீங்கள் அனுபவிக்கும் அறிகுறிகள் அல்லது சுகாதார கவலைகளைப் பற்றி விவரிக்கவும்.",
    analyzing: "பகுப்பாய்வு செய்கிறது...",
    complete: "மதிப்பீடு முடிந்தது. உங்கள் வகைப்படுத்தல் அறிக்கை கீழே உருவாக்கப்பட்டுள்ளது.",
    title: "ஹீலி AI",
    caption: "வழிகாட்டப்பட்ட சுகாதார உட்கொள்ளல் உரையாடல் மற்றும் கட்டமைக்கப்பட்ட, பாதுகாப்பு-சரிபார்க்கப்பட்ட மதிப்பீடு. இந்த கருவி பொதுவான கல்வி வழிகாட்டலை மட்டுமே வழங்குகிறது - இது ஒரு மருத்துவ நோயறிதலை மாற்றாது.",
    start_over: "மீண்டும் தொடங்கவும்",
    disclaimer_caption: "⚠️ நீங்கள் மருத்துவ அவசரநிலையை எதிர்கொண்டால், உடனடியாக உங்கள் உள்ளூர் அவசர எண்ணை அழைக்கவும். இந்த கருவியை மட்டும் நம்ப வேண்டாம்.",
    download_pdf: "PDF சுருக்கத்தைப் பதிவிறக்குக",
    conditions_title: "சாத்தியமான நிலைகள்",
    remedies_title: "பொதுவான சுய-கவனிப்பு பரிந்துரைகள்",
    doctor_title: "ஒரு மருத்துவரை எப்போது பார்க்க வேண்டும்",
    disclaimer_title: "பொறுப்புத் துறப்பு",
    submitting: "சமர்ப்பிக்கிறது...",
    continue_btn: "தொடரவும்",
    detecting: "மொழியைக் கண்டறிகிறது...",
    answering: "பதிலளிக்கிறது..."
  },
  Chinese: {
    greeting: "您好！我是 Heali AI。请描述您今天所遇到的症状或健康问题。",
    analyzing: "正在分析...",
    complete: "评估完成。已在下方生成您的分诊报告。",
    title: "Heali AI",
    caption: "对话式健康问诊分诊助手。本工具仅提供一般的健康科普指导，不能替代医生的实际诊断。",
    start_over: "重新开始",
    disclaimer_caption: "⚠️ 如果您正在经历医疗紧急情况，请立即拨打当地的急救电话。请勿完全依赖本工具。",
    download_pdf: "下载 PDF 报告",
    conditions_title: "可能患有的疾病",
    remedies_title: "一般自我护理建议",
    doctor_title: "何时就医",
    disclaimer_title: "免责声明",
    submitting: "提交中...",
    continue_btn: "继续",
    detecting: "正在识别语言..."
  },
  Arabic: {
    greeting: "مرحباً! أنا Heali AI. يرجى وصف الأعراض أو المشاكل الصحية التي تواجهها اليوم.",
    analyzing: "جاري التحليل...",
    complete: "اكتمل التقييم. تم إنشاء تقرير التقييم الخاص بك أدناه.",
    title: "Heali AI",
    caption: "مساعد محادثة صحي تفاعلي. تقدم هذه الأداة إرشادات تعليمية عامة فقط ولا تغني عن تشخيص الطبيب الفعلي.",
    start_over: "البدء من جديد",
    disclaimer_caption: "⚠️ إذا كنت تواجه حالة طوارئ طبية, فاتصل برقم الطوارئ المحلي فوراً. لا تعتمد كلياً على هذه الأداة.",
    download_pdf: "تحميل ملخص PDF",
    conditions_title: "الحالات المحتملة",
    remedies_title: "نصائح عامة للرعاية الذاتية",
    doctor_title: "متى يجب مراجعة الطبيب",
    disclaimer_title: "إخلاء المسؤولية",
    submitting: "جاري الإرسال...",
    continue_btn: "متابعة",
    detecting: "جاري تحديد اللغة..."
  },
  Japanese: {
    greeting: "こんにちは！Heali AIです。今日感じている症状や健康に関するお悩みについて教えてください。",
    analyzing: "分析中...",
    complete: "問診評価が完了しました。以下に診断レポートを生成しました。",
    title: "Heali AI",
    caption: "対話型健康問診アシスタント。このツールは一般的な情報提供のみを目的としており、医師の診断に代わるものではありません。",
    start_over: "最初からやり直す",
    disclaimer_caption: "⚠️ 医療上の緊急事態が発生している場合は、すぐに最寄りの救急番号に電話してください。このツールだけに頼らないでください。",
    download_pdf: "PDF要約をダウンロード",
    conditions_title: "可能性のある病状",
    remedies_title: "一般的なセルフケアのアドバイス",
    doctor_title: "受診の目安",
    disclaimer_title: "免責事項",
    submitting: "送信中...",
    continue_btn: "続行",
    detecting: "言語を検出中..."
  }
};

const URGENCY_STYLE = {
  self_care: { emoji: "🟢", label: "Self-care", colorClass: "self_care" },
  see_doctor_soon: { emoji: "🟡", label: "See a doctor soon", colorClass: "see_doctor_soon" },
  seek_care_today: { emoji: "🟠", label: "Seek care today", colorClass: "seek_care_today" },
  emergency: { emoji: "🔴", label: "EMERGENCY — seek help now", colorClass: "emergency" },
  low: { emoji: "🟢", label: "Self-care", colorClass: "self_care" },
  moderate: { emoji: "🟡", label: "See a doctor soon", colorClass: "see_doctor_soon" },
  urgent: { emoji: "🟠", label: "Seek care today", colorClass: "seek_care_today" }
};

export default function App() {
  // Dual theme state
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("heali_theme") || "light";
  });

  useEffect(() => {
    document.documentElement.className = theme === "dark" ? "dark-theme" : "";
  }, [theme]);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem("heali_theme", nextTheme);
  };

  // Application Language state
  const [selectedLanguage, setSelectedLanguage] = useState("Auto-detect");
  const [userLanguage, setUserLanguage] = useState("English"); // actual resolved language

  // Conversation/Intake flow states
  const [intakeStep, setIntakeStep] = useState(0); // 0: Dynamic Chatting, 3: Completed Assessment
  const [intake, setIntake] = useState({
    symptoms: "",
    symptoms_english: "",
    medications_history: "",
    medications_history_english: "",
    pain_score: 5
  });

  const [history, setHistory] = useState([]);
  const [inputText, setInputText] = useState("");
  const [painScoreInput, setPainScoreInput] = useState(5);
  
  // Result JSON output
  const [resultJson, setResultJson] = useState(null);
  const [resultEnglishJson, setResultEnglishJson] = useState(null);

  // loading indicators
  const [loading, setLoading] = useState(false);
  const [loadingStatusText, setLoadingStatusText] = useState("");

  // Chat History states
  const [pastAssessments, setPastAssessments] = useState([]);
  const [activeAssessmentId, setActiveAssessmentId] = useState(null);

  const chatEndRef = useRef(null);

  // Get localized string
  const getUiText = (key) => {
    const langDict = UI_TRANSLATIONS[userLanguage] || UI_TRANSLATIONS["English"];
    const activeKey = key === "when_doctor" ? "doctor_title" : key;
    return langDict[activeKey] || UI_TRANSLATIONS["English"][activeKey] || "";
  };

  // Helper to scroll to bottom of chat
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [history, loading]);

  // Load past assessments on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("heali_assessments");
      if (stored) {
        setPastAssessments(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load assessments from localStorage:", e);
    }
  }, []);

  const saveAssessments = (updatedList) => {
    setPastAssessments(updatedList);
    try {
      localStorage.setItem("heali_assessments", JSON.stringify(updatedList));
    } catch (e) {
      console.error("Failed to save assessments to localStorage:", e);
    }
  };

  // Handle language change
  const handleLanguageSelect = (e) => {
    const val = e.target.value;
    setSelectedLanguage(val);
    if (val !== "Auto-detect") {
      setUserLanguage(val);
    }
  };

  // Start/Reset flow
  const resetFlow = () => {
    setIntakeStep(0);
    setIntake({
      symptoms: "",
      symptoms_english: "",
      medications_history: "",
      medications_history_english: "",
      pain_score: 5
    });
    setResultJson(null);
    setResultEnglishJson(null);
    setLoading(false);
    setPainScoreInput(5);
    setInputText("");
    setActiveAssessmentId(null);
    sessionStorage.setItem("heali_session_requests", "0");

    // Initialize greeting
    const resolvedLang = selectedLanguage === "Auto-detect" ? "English" : selectedLanguage;
    setUserLanguage(resolvedLang);

    const greeting = UI_TRANSLATIONS[resolvedLang].greeting;

    setHistory([
      { id: 1, role: "assistant", text: greeting }
    ]);
  };

  // Run reset flow once on load
  useEffect(() => {
    resetFlow();
  }, [selectedLanguage]);

  // API Calls helper
  const apiCall = async (body) => {
    let currentRequests = parseInt(sessionStorage.getItem("heali_session_requests") || "0", 10);
    if (currentRequests >= 20) {
      throw new Error("Session request limit reached (maximum 20 requests per session to prevent runaway usage).");
    }
    sessionStorage.setItem("heali_session_requests", (currentRequests + 1).toString());

    const response = await fetch("/api/watsonx", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! Status: ${response.status}`);
    }
    return response.json();
  };

  // Load a past assessment from history
  const handleLoadAssessment = (assessment) => {
    setActiveAssessmentId(assessment.id);
    setIntakeStep(3);
    setIntake(assessment.intake);
    setHistory(assessment.chatMessages);
    setResultJson(assessment.resultJson);
    setResultEnglishJson(assessment.resultEnglishJson || assessment.resultJson);
    setUserLanguage(assessment.language);
    setPainScoreInput(assessment.intake.pain_score || 5);
  };

  // Delete a past assessment
  const handleDeleteAssessment = (id, e) => {
    e.stopPropagation();
    const updated = pastAssessments.filter(item => item.id !== id);
    saveAssessments(updated);
    if (activeAssessmentId === id) {
      resetFlow();
    }
  };

  // Clear all assessment history
  const handleClearAllHistory = () => {
    if (window.confirm("Are you sure you want to clear all assessment history?")) {
      saveAssessments([]);
      resetFlow();
    }
  };

  // Submit Text Input Handler (Dynamic Chat intake, then continuous follow-up chat)
  const handleSendText = async (e) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || loading) return;

    const userMsg = inputText.trim();
    setInputText("");

    // Add user message to UI history
    setHistory(prev => [...prev, { id: Date.now(), role: "user", text: userMsg }]);
    setLoading(true);

    try {
      // PHASE 2: CONTINUOUS FOLLOW-UP CHAT (Triage completed)
      if (intakeStep === 3) {
        setLoadingStatusText(
          userLanguage === "Tamil" ? "பதிலளிக்கிறது..." : 
          userLanguage === "Hindi" ? "उत्तर दिया जा रहा है..." : 
          "Thinking..."
        );

        const response = await apiCall({
          action: "chat_followup",
          chat_history: [...history, { id: Date.now(), role: "user", text: userMsg }],
          new_message: userMsg,
          user_language: userLanguage,
          triage_result: resultJson
        });

        const answerText = response.answer || "Sorry, I could not generate a response. Please try again.";
        
        setHistory(prev => {
          const nextHist = [...prev, { id: Date.now(), role: "assistant", text: answerText }];
          
          // Save updated history in pastAssessments history
          if (activeAssessmentId) {
            const updatedAssessments = pastAssessments.map(item => {
              if (item.id === activeAssessmentId) {
                return { ...item, chatMessages: nextHist };
              }
              return item;
            });
            saveAssessments(updatedAssessments);
          }
          return nextHist;
        });

        setLoading(false);
        return;
      }

      // PHASE 1: DYNAMIC INTAKE CHAT
      setLoadingStatusText(
        userLanguage === "Tamil" ? "பகுப்பாய்வு செய்கிறது..." : 
        userLanguage === "Hindi" ? "विश्लेषण किया जा रहा है..." : 
        "Analyzing..."
      );

      const response = await apiCall({
        action: "chat_intake",
        chat_history: [...history, { id: Date.now(), role: "user", text: userMsg }],
        new_message: userMsg,
        user_language: userLanguage
      });

      const replyText = response.reply || "Thank you for the details.";

      if (response.ready_for_triage && response.triage_result) {
        // Triage report is compiled
        setResultJson(response.triage_result);
        setResultEnglishJson(response.triage_result_english);
        setIntakeStep(3);

        setHistory(prev => {
          const nextHist = [...prev, { id: Date.now(), role: "assistant", text: replyText, type: "complete" }];
          
          // Extract general summary for history title
          const firstUserMsg = nextHist.find(m => m.role === "user")?.text || "Symptom Triage";

          // Save this new assessment to history list
          const newAssessment = {
            id: Date.now(),
            timestamp: new Date().toLocaleString(),
            language: userLanguage,
            intake: {
              symptoms: firstUserMsg,
              symptoms_english: firstUserMsg,
              medications_history: "Discussed in conversation",
              medications_history_english: "Discussed in conversation",
              pain_score: (response.triage_result.urgencyLevel === "emergency" || response.triage_result.urgency_level === "emergency") ? 10 : 5
            },
            chatMessages: nextHist,
            resultJson: response.triage_result,
            resultEnglishJson: response.triage_result_english
          };
          const newHistoryList = [newAssessment, ...pastAssessments];
          saveAssessments(newHistoryList);
          setActiveAssessmentId(newAssessment.id);
          return nextHist;
        });
      } else {
        // Continue chatting
        setHistory(prev => [...prev, { id: Date.now(), role: "assistant", text: replyText }]);
      }

    } catch (err) {
      console.error(err);
      setHistory(prev => [
        ...prev, 
        { 
          id: Date.now(), 
          role: "assistant", 
          text: `⚠️ Error: ${err.message || "Something went wrong. Please try again."}` 
        }
      ]);
    } finally {
      setLoading(false);
      setLoadingStatusText("");
    }
  };

  // PDF Download handler
  const handleDownloadPdf = async () => {
    if (!resultJson) return;
    try {
      const pdfLang = userLanguage;
      const pdfResult = resultJson;
      
      // Pull patient details summary dynamically from backend dynamic intake summaries
      const pdfIntake = {
        symptoms: resultJson.patientSymptoms || resultJson.patient_symptoms || intake.symptoms || "Discussed in conversation",
        symptoms_english: (resultEnglishJson || resultJson).patientSymptoms || intake.symptoms_english || "Discussed in conversation",
        medications_history: resultJson.patientMedications || resultJson.patient_medications || intake.medications_history || "Discussed in conversation",
        medications_history_english: (resultEnglishJson || resultJson).patientMedications || intake.medications_history_english || "Discussed in conversation",
        pain_score: resultJson.patientPainScale || resultJson.patient_pain_scale || intake.pain_score || "5"
      };

      setLoading(true);
      setLoadingStatusText(
        userLanguage === "Tamil" ? "PDF அறிக்கை உருவாக்கப்படுகிறது..." :
        userLanguage === "Hindi" ? "पीडीएफ रिपोर्ट तैयार की जा रही है..." :
        "Generating PDF report..."
      );

      const pdfBlob = await generatePdfSummary(pdfIntake, pdfResult, pdfLang);
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `heali_ai_triage_report_${pdfLang.toLowerCase()}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      alert(`Could not export PDF: ${e.message}`);
    } finally {
      setLoading(false);
      setLoadingStatusText("");
    }
  };

  // Determine standard label styles
  const rawUrgency = resultJson?.urgencyLevel || resultJson?.urgency_level || "low";
  let currentUrgency = rawUrgency.toLowerCase();
  if (currentUrgency === "self_care") currentUrgency = "low";
  if (currentUrgency === "see_doctor_soon") currentUrgency = "moderate";
  if (currentUrgency === "seek_care_today") currentUrgency = "urgent";

  const urgencyTheme = URGENCY_STYLE[currentUrgency] || URGENCY_STYLE["low"];

  // Check if it's emergency via safety override
  const isEmergencyOverride = resultJson && 
                              (resultJson.urgencyLevel === "emergency" || resultJson.urgency_level === "emergency") && 
                              (resultJson.urgencySource === "safety_rule" || resultJson.urgency_source === "safety_rule");

  return (
    <div className="app-container">
      {/* Sidebar - Settings and Language Select */}
      <aside className="sidebar">
        <div className="brand-section" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <HeartPulse size={28} className="brand-icon" style={{ color: "var(--color-accent-blue)" }} />
            <h1 className="brand-logo" style={{ margin: 0 }}>Heali AI</h1>
          </div>
          <button 
            onClick={toggleTheme}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--color-text-secondary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '6px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-bg-base)',
              transition: 'var(--transition-smooth)',
              width: '32px',
              height: '32px'
            }}
            title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
          >
            {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>

        <div className="sidebar-section">
          <h3>Language Preference</h3>
          <select 
            className="custom-select" 
            value={selectedLanguage} 
            onChange={handleLanguageSelect}
            disabled={intakeStep > 0}
          >
            <option value="Auto-detect">🌐 Auto-detect</option>
            <option value="English">English</option>
            <option value="Hindi">हिन्दी (Hindi)</option>
            <option value="Tamil">தமிழ் (Tamil)</option>
            <option value="Spanish">Español (Spanish)</option>
            <option value="French">Français (French)</option>
            <option value="German">Deutsch (German)</option>
            <option value="Portuguese">Português (Portuguese)</option>
            <option value="Chinese">中文 (Chinese)</option>
            <option value="Arabic">العربية (Arabic)</option>
            <option value="Japanese">日本語 (Japanese)</option>
          </select>
        </div>

        <div className="sidebar-section" style={{ flexGrow: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <h3>Saved Assessments</h3>
          <div className="history-list">
            {pastAssessments.length === 0 ? (
              <div className="history-empty">No saved assessments</div>
            ) : (
              pastAssessments.map((item) => (
                <div 
                  key={item.id} 
                  className={`history-item ${activeAssessmentId === item.id ? "active" : ""}`}
                  onClick={() => handleLoadAssessment(item)}
                >
                  <div className="history-item-details">
                    <span className="history-item-title">{item.intake.symptoms}</span>
                    <span className="history-item-subtitle">{item.timestamp} • {item.language}</span>
                  </div>
                  <button 
                    className="btn-delete-history"
                    onClick={(e) => handleDeleteAssessment(item.id, e)}
                    title="Delete check-in"
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>
          {pastAssessments.length > 0 && (
            <button 
              className="btn-link" 
              style={{ fontSize: "11px", color: "var(--color-text-secondary)", marginTop: "8px", background: "none", border: "none", cursor: "pointer", textDecoration: "underline", alignSelf: "flex-start" }}
              onClick={handleClearAllHistory}
            >
              Clear All History
            </button>
          )}
        </div>

        <div className="sidebar-section" style={{ marginTop: "auto" }}>
          <button className="btn-secondary" onClick={resetFlow}>
            <RefreshCw size={14} style={{ marginRight: 8 }} />
            {getUiText("start_over")}
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="main-content">
        <header>
          <h2 style={{ fontSize: "28px", fontWeight: 800, letterSpacing: "-0.5px", marginBottom: "8px" }}>
            {getUiText("title")}
          </h2>
          <p className="header-caption">
            {getUiText("caption")}
          </p>
        </header>

        {/* Guided Conversation Chat Box */}
        <div className="chat-container">
          {history.map((msg) => (
            <div key={msg.id} className={`message ${msg.role}`}>
              <div className="message-content">
                {msg.text}
              </div>
            </div>
          ))}

          {/* Loader indicator in Chat Window */}
          {loading && (
            <div className="analyzing-indicator">
              <span className="loading-spinner"></span>
              {loadingStatusText}
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Dynamic User Input Forms based on Step */}
        <div className="input-panel">
          {/* CHAT INPUT BAR - ALWAYS VISIBLE OR VISIBLE FOR FOLLOW-UP CHAT */}
          {!loading && (
            <div className="input-container">
              <form onSubmit={handleSendText} className="chat-input-form">
                <input 
                  type="text" 
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={
                    intakeStep === 3
                      ? (userLanguage === "Tamil" ? "மேலும் ஏதேனும் கேள்விகளைக் கேளுங்கள்..." : userLanguage === "Hindi" ? "आगे कोई प्रश्न पूछें..." : "Ask follow-up questions about your triage...")
                      : (userLanguage === "Tamil" ? "உங்கள் அறிகுறிகளை இங்கே விவரிக்கவும்..." : userLanguage === "Hindi" ? "अपने लक्षणों का वर्णन करें..." : "Describe your symptoms or answer Heali AI...")
                  }
                  className="chat-input"
                  disabled={loading}
                  required
                  autoFocus
                />
                <button type="submit" className="btn-send" disabled={!inputText.trim() || loading}>
                  <Send size={16} />
                </button>
              </form>
            </div>
          )}

          {/* STEP 3 - SHOW COMPLETED ACTION */}
          {intakeStep === 3 && !loading && (
            <div className="button-group" style={{ justifyContent: "center", padding: "10px 0" }}>
              <button className="btn-primary" onClick={resetFlow}>
                <RefreshCw size={14} style={{ marginRight: 8 }} />
                Perform New Check-in
              </button>
            </div>
          )}
        </div>

        {/* RESULTS PANEL */}
        {resultJson && (
          <div className="results-card">
            {/* Persistent Disclaimer Strip */}
            <div style={{
              padding: '10px 14px',
              backgroundColor: '#e0f2fe',
              color: '#0369a1',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              fontSize: '12px',
              marginBottom: '16px',
              borderLeft: '4px solid #0284c7',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
            }}>
              <Info size={14} style={{ marginRight: 8, flexShrink: 0 }} />
              <span><strong>Educational Notice:</strong> {resultJson.disclaimer || "This is educational information, not a medical diagnosis. Please consult a qualified doctor for confirmation."}</span>
            </div>

            {/* Prominent Urgency / Referral Callout */}
            {(currentUrgency === "urgent" || currentUrgency === "emergency") && (
              <div style={{
                padding: '16px',
                backgroundColor: currentUrgency === "emergency" ? '#fef2f2' : '#fff7ed',
                color: currentUrgency === "emergency" ? '#991b1b' : '#c2410c',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'flex-start',
                border: `1px solid ${currentUrgency === "emergency" ? '#fecaca' : '#ffedd5'}`,
                borderLeft: `5px solid ${currentUrgency === "emergency" ? '#dc2626' : '#f97316'}`,
                marginBottom: '16px',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
              }}>
                <AlertCircle size={20} style={{ marginRight: 12, marginTop: 2, flexShrink: 0 }} />
                <div>
                  <h4 style={{ margin: '0 0 6px 0', fontSize: '14px', fontWeight: 'bold', textTransform: 'uppercase' }}>
                    {currentUrgency === "emergency" 
                      ? "⚠️ Immediate Emergency Action Required" 
                      : "⚠️ Urgent Care Recommended"}
                  </h4>
                  <p style={{ margin: 0, fontSize: '13px', lineHeight: '1.4' }}>
                    {currentUrgency === "emergency" 
                      ? "Your reported symptoms indicate a potential medical emergency. Please call emergency services (like 911) or visit the nearest emergency room immediately."
                      : "Please seek medical attention today. Visit an urgent care clinic or contact a primary healthcare provider as soon as possible."}
                  </p>
                </div>
              </div>
            )}

            {/* 1. Rule-Based Emergency Banner - Loud, High-Contrast Red, Rendered First without Delay */}
            {isEmergencyOverride && (
              <div className="emergency-banner-top">
                <h2>⚠️ Medical Emergency Detected</h2>
                <p>
                  Urgency escalated by hard safety rule due to keywords indicating a potential life-threatening condition (matched keyword: "{resultJson.safetyRuleMatched || resultJson.safety_rule_matched}").
                </p>
                <p style={{ marginTop: "10px", fontSize: "14px", fontStyle: "italic" }}>
                  Please seek immediate professional emergency medical services (e.g. call 911 or visit the nearest emergency room).
                </p>
              </div>
            )}

            {/* 2. Urgency Badge & Reason */}
            <div className={`triage-banner ${urgencyTheme.colorClass}`}>
              <div className="triage-badge">
                <span>{urgencyTheme.emoji}</span>
                <span>
                  {userLanguage === "English" 
                    ? urgencyTheme.label 
                    : (resultJson.urgencyLevel || resultJson.urgency_level) === "emergency" && isEmergencyOverride
                      ? UI_TRANSLATIONS[userLanguage]?.emergency || urgencyTheme.label
                      : UI_TRANSLATIONS[userLanguage]?.[resultJson.urgencyLevel || resultJson.urgency_level] || urgencyTheme.label
                  }
                </span>
              </div>
              <div className="triage-reason">
                {resultJson.urgencyReason || resultJson.urgency_reason}
              </div>
            </div>

            {/* 3. Transparency Feature Line - sits under badge, same weight regardless of path */}
            <div className={`transparency-subtext ${isEmergencyOverride ? "escalated" : ""}`}>
              {isEmergencyOverride ? (
                <span>
                  ⚠️ Urgency escalated by safety rule (matched: {resultJson.safetyRuleMatched || resultJson.safety_rule_matched}) — this overrides the model's own assessment.
                </span>
              ) : (
                <span>
                  Urgency based on the model's assessment of your reported symptoms.
                </span>
              )}
            </div>

            {/* 4. Possible Conditions */}
            <div className="results-section">
              <h3>{getUiText("conditions_title")}</h3>
              {(resultJson.possibleConditions || resultJson.possible_conditions) && (resultJson.possibleConditions || resultJson.possible_conditions).length > 0 ? (
                <div className="condition-list">
                  {(resultJson.possibleConditions || resultJson.possible_conditions).map((cond, idx) => (
                    <div key={idx} className="condition-item">
                      <div className="condition-header">
                        <span className="condition-name">{cond.name}</span>
                        <span className={`condition-likelihood ${cond.likelihood}`}>
                          {cond.likelihood}
                        </span>
                      </div>
                      <div className="condition-why">
                        {cond.why}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="disclaimer-text" style={{ color: "var(--color-text-secondary)" }}>
                  No specific medical conditions were matching your symptoms.
                </div>
              )}
            </div>

            {/* 5. Home Remedies */}
            <div className="results-section">
              <h3>{getUiText("remedies_title")}</h3>
              {(resultJson.homeRemedies || resultJson.home_remedies) && (resultJson.homeRemedies || resultJson.home_remedies).length > 0 ? (
                <ul className="remedies-list">
                  {(resultJson.homeRemedies || resultJson.home_remedies).map((remedy, idx) => (
                    <li key={idx} className="remedy-item">
                      {remedy}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="disclaimer-text" style={{ color: "var(--color-text-secondary)" }}>
                  No home remedies recommended for these symptoms.
                </div>
              )}
            </div>

            {/* 6. When to see doctor */}
            {(resultJson.whenToSeeADoctor || resultJson.when_to_see_a_doctor) && (
              <div className="results-section">
                <h3>{getUiText("when_doctor")}</h3>
                <div className="disclaimer-text">
                  {resultJson.whenToSeeADoctor || resultJson.when_to_see_a_doctor}
                </div>
              </div>
            )}

            {/* Sources Chip Section */}
            {resultJson.sources && resultJson.sources.length > 0 && (
              <div className="results-section" style={{ marginTop: '16px' }}>
                <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '8px' }}>
                  Verified Medical Sources Consulted
                </h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {resultJson.sources.map((src, idx) => (
                    <a 
                      key={idx}
                      href={src.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      style={{ 
                        display: 'inline-flex', 
                        alignItems: 'center', 
                        padding: '4px 10px', 
                        backgroundColor: '#f1f5f9', 
                        color: '#475569', 
                        borderRadius: '16px', 
                        fontSize: '11px', 
                        textDecoration: 'none',
                        border: '1px solid #e2e8f0',
                        fontWeight: '500'
                      }}
                    >
                      <Info size={10} style={{ marginRight: 4 }} />
                      {src.source}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* 7. Disclaimer */}
            <div className="results-section">
              <h3>{getUiText("disclaimer_title")}</h3>
              <div className="disclaimer-text" style={{ fontSize: "11px", fontStyle: "italic" }}>
                {resultJson.disclaimer}
              </div>
            </div>

            {/* 8. Actions Footer - Download PDF */}
            <div className="action-footer">
              <div className="brand-section" style={{ opacity: 0.5 }}>
                <HeartPulse size={16} />
                <span style={{ fontSize: "12px", fontWeight: "bold" }}>Heali AI Summary Report</span>
              </div>
              <button className="btn-primary" onClick={handleDownloadPdf}>
                <FileDown size={14} style={{ marginRight: 8 }} />
                {getUiText("download_pdf")}
              </button>
            </div>
          </div>
        )}

        <footer className="app-disclaimer-caption">
          {getUiText("disclaimer_caption")}
        </footer>
      </main>
    </div>
  );
}
