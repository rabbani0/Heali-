// pdfExporter.js
// ----------------------------------------------------
// PDF Generator using jsPDF and jsPDF-AutoTable.
// Generates professional reports of symptom checker results.

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export const PDF_TRANSLATIONS = {
  English: {
    title: "Patient Symptom Checker Summary",
    generated_on: "Generated on",
    intake_lang: "Intake Language",
    intake_info: "Patient Intake Information",
    symptoms: "Symptom Description",
    symptoms_en: "Symptoms (English)",
    meds: "Medications & History",
    pain: "Pain Score",
    triage: "Triage Assessment",
    urgency: "Urgency Level",
    reason: "Reason",
    conditions: "Possible Conditions",
    likelihood: "Likelihood",
    why: "Explanation",
    no_conditions: "No specific symptoms were detected in your message.",
    self_care_title: "General self-care suggestions",
    no_remedies: "No self-care suggestions provided.",
    when_doctor: "When to see a doctor",
    disclaimer: "Disclaimer",
    self_care: "Self-care",
    see_doctor_soon: "See a doctor soon",
    seek_care_today: "Seek care today",
    emergency: "EMERGENCY — seek help now",
    low: "Low",
    medium: "Medium",
    high: "High",
    possible: "Possible",
    likely: "Likely",
    strong_match: "Strong Match",
    "n/a": "n/a"
  },
  Spanish: {
    title: "Resumen del Evaluador de Síntomas",
    generated_on: "Generado el",
    intake_lang: "Idioma de entrada",
    intake_info: "Información de Entrada del Paciente",
    symptoms: "Descripción de los Síntomas",
    symptoms_en: "Síntomas (Inglés)",
    meds: "Medicamentos e Historial",
    pain: "Nivel de Dolor",
    triage: "Evaluación de Triaje",
    urgency: "Nivel de Urgencia",
    reason: "Razón",
    conditions: "Posibles Condiciones",
    likelihood: "Probabilidad",
    why: "Explicación",
    no_conditions: "No se detectaron síntomas específicos en su mensaje.",
    self_care_title: "Sugerencias generales de cuidado personal",
    no_remedies: "No se proporcionaron sugerencias de cuidado personal.",
    when_doctor: "Cuándo ver a un médico",
    disclaimer: "Descargo de responsabilidad",
    self_care: "Cuidado personal",
    see_doctor_soon: "Ver a un médico pronto",
    seek_care_today: "Buscar atención hoy",
    emergency: "EMERGENCIA - Busque ayuda de inmediato",
    low: "Baja",
    medium: "Media",
    high: "Alta",
    possible: "Posible",
    likely: "Probable",
    strong_match: "Coincidencia Fuerte",
    "n/a": "n/a"
  },
  French: {
    title: "Résumé de l'Évaluation des Symptômes",
    generated_on: "Généré le",
    intake_lang: "Langue de saisie",
    intake_info: "Informations de Saisie du Patient",
    symptoms: "Description des Symptômes",
    symptoms_en: "Symptômes (Anglais)",
    meds: "Médicaments & Antécédents",
    pain: "Échelle de Douleur",
    triage: "Évaluation du Triage",
    urgency: "Niveau d'Urgence",
    reason: "Raison",
    conditions: "Conditions Possibles",
    likelihood: "Probabilité",
    why: "Explication",
    no_conditions: "Aucun symptôme spécifique n'a été détecté dans votre message.",
    self_care_title: "Suggestions générales d'auto-soins",
    no_remedies: "Aucune suggestion d'auto-soins fournie.",
    when_doctor: "Quand consulter un médecin",
    disclaimer: "Clause de non-responsabilité",
    self_care: "Auto-soins",
    see_doctor_soon: "Consulter un médecin bientôt",
    seek_care_today: "Consulter un médecin aujourd'hui",
    emergency: "URGENCE — consulter immédiatement",
    low: "Faible",
    medium: "Moyenne",
    high: "Élevée",
    possible: "Possible",
    likely: "Probable",
    strong_match: "Forte Correspondance",
    "n/a": "n/a"
  },
  German: {
    title: "Zusammenfassung der Symptombewertung",
    generated_on: "Generiert am",
    intake_lang: "Eingabesprache",
    intake_info: "Patientenangaben zur Aufnahme",
    symptoms: "Symptombeschreibung",
    symptoms_en: "Symptome (Englisch)",
    meds: "Medikamente & Krankengeschichte",
    pain: "Schmerzskala",
    triage: "Triage-Bewertung",
    urgency: "Dringlichkeitsstufe",
    reason: "Grund",
    conditions: "Mögliche Erkrankungen",
    likelihood: "Wahrscheinlichkeit",
    why: "Erklärung",
    no_conditions: "In Ihrer Nachricht wurden keine spezifischen Symptome erkannt.",
    self_care_title: "Allgemeine Vorschläge zur Selbstfürsorge",
    no_remedies: "Keine Selbstfürsorgevorschläge bereitgestellt.",
    when_doctor: "Wann Sie einen Arzt aufsuchen sollten",
    disclaimer: "Haftungsausschluss",
    self_care: "Selbstfürsorge",
    see_doctor_soon: "Demnächst einen Arzt aufsuchen",
    seek_care_today: "Heute einen Arzt aufsuchen",
    emergency: "NOTFALL — sofort Hilfe holen",
    low: "Niedrig",
    medium: "Mittel",
    high: "Hoch",
    possible: "Möglich",
    likely: "Wahrscheinlich",
    strong_match: "Starke Übereinstimmung",
    "n/a": "n/a"
  },
  Portuguese: {
    title: "Resumo do Avaliador de Sintomas",
    generated_on: "Gerado em",
    intake_lang: "Idioma de entrada",
    intake_info: "Informações de Entrada do Paciente",
    symptoms: "Descrição dos Sintomas",
    symptoms_en: "Sintomas (Inglês)",
    meds: "Medicamentos & Histórico",
    pain: "Escala de Dor",
    triage: "Avaliação de Triagem",
    urgency: "Nível de Urgência",
    reason: "Razão",
    conditions: "Possíveis Condições",
    likelihood: "Probabilidade",
    why: "Explicação",
    no_conditions: "Nenhum sintoma específico foi detectado na sua mensagem.",
    self_care_title: "Sugestões gerais de cuidados pessoais",
    no_remedies: "Nenhuma sugestão de cuidado pessoal fornecida.",
    when_doctor: "Quando consultar um médico",
    disclaimer: "Aviso legal",
    self_care: "Cuidados pessoais",
    see_doctor_soon: "Consultar um médico em breve",
    seek_care_today: "Consultar um médico hoje",
    emergency: "EMERGÊNCIA — procure ajuda imediatamente",
    low: "Baixa",
    medium: "Média",
    high: "Alta",
    possible: "Possível",
    likely: "Provável",
    strong_match: "Correspondência Forte",
    "n/a": "n/a"
  },
  Hindi: {
    title: "लक्षण जांच सारांश",
    generated_on: "उत्पन्न तिथि",
    intake_lang: "इनटेक भाषा",
    intake_info: "मरीज इनटेक जानकारी",
    symptoms: "लक्षणों का विवरण",
    symptoms_en: "लक्षण (अंग्रेजी)",
    meds: "दवाएं और इतिहास",
    pain: "दर्द का स्तर",
    triage: "ट्राइएज मूल्यांकन",
    urgency: "आपातकालीन स्तर",
    reason: "कारण",
    conditions: "संभावित स्थितियां",
    likelihood: "संभावना",
    why: "स्पष्टीकरण",
    no_conditions: "आपके संदेश में कोई विशिष्ट लक्षण नहीं पाए गए।",
    self_care_title: "सामान्य स्व-देखभाल सुझाव",
    no_remedies: "कोई स्व-देखभाल सुझाव नहीं दिए गए।",
    when_doctor: "डॉक्टर को कब दिखाना है",
    disclaimer: "अस्वीकरण",
    self_care: "स्व-देखभाल",
    see_doctor_soon: "जल्द ही डॉक्टर को दिखाएं",
    seek_care_today: "आज ही डॉक्टर को दिखाएं",
    emergency: "आपातकाल — तुरंत सहायता लें",
    low: "कम",
    medium: "मध्यम",
    high: "उच्च",
    possible: "संभावित",
    likely: "संभावित",
    strong_match: "मजबूत मिलान",
    "n/a": "n/a"
  },
  Tamil: {
    title: "நோயாளி அறிகுறி சரிபார்ப்பு சுருக்கம்",
    generated_on: "உருவாக்கப்பட்ட தேதி",
    intake_lang: "உட்கொள்ளும் மொழி",
    intake_info: "நோயாளி உட்கொள்ளல் தகவல்",
    symptoms: "அறிகுறி விளக்கம்",
    symptoms_en: "அறிகுறிகள் (ஆங்கிலம்)",
    meds: "மருந்துகள் மற்றும் வரலாறு",
    pain: "வலி மதிப்பெண்",
    triage: "வகைப்படுத்தல் மதிப்பீடு",
    urgency: "அவசர நிலை",
    reason: "காரணம்",
    conditions: "சாத்தியமான நிலைகள்",
    likelihood: "சாத்தியக்கூறு",
    why: "விளக்கம்",
    no_conditions: "உங்கள் செய்தியில் குறிப்பிட்ட அறிகுறிகள் எதுவும் கண்டறியப்படவில்லை.",
    self_care_title: "பொதுவான சுய-கவனிப்பு பரிந்துரைகள்",
    no_remedies: "சுய-கவனிப்பு பரிந்துரைகள் எதுவும் வழங்கப்படவில்லை.",
    when_doctor: "ஒரு மருத்துவரை எப்போது பார்க்க வேண்டும்",
    disclaimer: "பொறுப்புத் துறப்பு",
    self_care: "சுய-கவனிப்பு",
    see_doctor_soon: "விரைவில் மருத்துவரை அணுகவும்",
    seek_care_today: "இன்றே மருத்துவ உதவியை நாடவும்",
    emergency: "அவசரம் — உடனடியாக உதவி பெறவும்",
    low: "குறைந்த",
    medium: "நடுத்தர",
    high: "அதிக",
    possible: "சாத்தியம்",
    likely: "வாய்ப்பு உள்ளது",
    strong_match: "வலுவான பொருத்தம்",
    "n/a": "n/a"
  },
  Chinese: {
    title: "症状评估报告",
    generated_on: "生成时间",
    intake_lang: "输入语言",
    intake_info: "患者基本信息",
    symptoms: "症状描述",
    symptoms_en: "症状 (英文)",
    meds: "服用药物及病史",
    pain: "疼痛评分",
    triage: "分诊评估",
    urgency: "紧急程度",
    reason: "原因",
    conditions: "可能患有的疾病",
    likelihood: "可能性",
    why: "解释说明",
    no_conditions: "在您的信息中未检测到特定症状。",
    self_care_title: "一般自我护理建议",
    no_remedies: "未提供自我护理建议。",
    when_doctor: "何时就医",
    disclaimer: "免责声明",
    self_care: "自我护理",
    see_doctor_soon: "尽快就医",
    seek_care_today: "今日就医",
    emergency: "紧急情况 — 立即寻求帮助",
    low: "低",
    medium: "中",
    high: "高",
    possible: "可能",
    likely: "很可能",
    strong_match: "强匹配",
    "n/a": "n/a"
  },
  Arabic: {
    title: "ملخص تقييم الأعراض المرضية",
    generated_on: "تم الإنشاء في",
    intake_lang: "لغة الإدخال",
    intake_info: "معلومات المريض الأساسية",
    symptoms: "وصف الأعراض",
    symptoms_en: "الأعراض (بالإنجليزي)",
    meds: "الأدوية والتاريخ الطبي",
    pain: "مقياس الألم",
    triage: "تقييم الحالة (الترياج)",
    urgency: "مستوى الخطورة",
    reason: "السبب",
    conditions: "الحالات المحتملة",
    likelihood: "الاحتمالية",
    why: "التفسير",
    no_conditions: "لم يتم الكشف عن أعراض محددة في رسالتك.",
    self_care_title: "نصائح عامة للرعاية الذاتية",
    no_remedies: "لم يتم تقديم اقتراحات للرعاية الذاتية.",
    when_doctor: "متى يجب مراجعة الطبيب",
    disclaimer: "إخلاء المسؤولية",
    self_care: "رعاية ذاتية",
    see_doctor_soon: "استشارة طبيب قريباً",
    seek_care_today: "استشارة طبيب اليوم",
    emergency: "حالة طارئة — اطلب المساعدة فوراً",
    low: "منخفض",
    medium: "متوسط",
    high: "مرتفع",
    possible: "محتمل",
    likely: "مرجح",
    strong_match: "تطابق قوي",
    "n/a": "n/a"
  },
  Japanese: {
    title: "症状チェック結果要約",
    generated_on: "作成日時",
    intake_lang: "入力言語",
    intake_info: "問診情報",
    symptoms: "症状の説明",
    symptoms_en: "症状 (英語)",
    meds: "服用薬・既往歴",
    pain: "痛みレベル",
    triage: "緊急度評価",
    urgency: "緊急レベル",
    reason: "理由",
    conditions: "可能性のある病状",
    likelihood: "可能性",
    why: "理由",
    no_conditions: "メッセージから特定の症状は検出されませんでした。",
    self_care_title: "一般的なセルフケアのアドバイス",
    no_remedies: "セルフケアのアドバイスはありません。",
    when_doctor: "受診の目安",
    disclaimer: "免責事項",
    self_care: "セルフケア",
    see_doctor_soon: "近いうちに医師に相談",
    seek_care_today: "今日中に医師に相談",
    emergency: "救急 — すぐに救急医療機関を受診してください",
    low: "低",
    medium: "中",
    high: "高",
    possible: "可能性あり",
    likely: "可能性大",
    strong_match: "強く一致",
    "n/a": "n/a"
  }
};

const COLOR_MAP = {
  self_care: "#2e7d32",
  see_doctor_soon: "#f9a825",
  seek_care_today: "#ef6c00",
  emergency: "#c62828",
  low: "#2e7d32",
  moderate: "#f9a825",
  urgent: "#ef6c00"
};

const FONT_URLS = {
  Hindi: "https://fonts.gstatic.com/s/notosansdevanagari/v27/4UaHrEJQxVuEBcb_4S3LfM1B5h0Sg-Q.ttf",
  Tamil: "https://fonts.gstatic.com/s/notosanstamil/v29/ea8q1qH0zP3p_G4qS227_W4Zeg.ttf",
  Chinese: "https://fonts.gstatic.com/s/notosanssc/v35/k3kCo-Q5m-Tv57GPie1Dg012ee1k.ttf",
  Japanese: "https://fonts.gstatic.com/s/notosansjp/v52/-Ky277SGZZds7c3E5B1yaxCg.ttf",
  Arabic: "https://fonts.gstatic.com/s/notoarabic/v20/n71v-GA126bR-S16.ttf"
};

async function fetchFontAsBase64(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64data = reader.result.split(',')[1];
      resolve(base64data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function generatePdfSummary(intake, result, userLanguage = "English") {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "letter"
  });

  const langKey = userLanguage.trim().charAt(0).toUpperCase() + userLanguage.trim().slice(1).toLowerCase();
  const rawLabels = PDF_TRANSLATIONS[langKey] || PDF_TRANSLATIONS["English"];
  const labels = { ...rawLabels };

  // Dynamically map old translations to new keys if not defined
  if (!labels.low) labels.low = labels.self_care || "Low";
  if (!labels.moderate) labels.moderate = labels.see_doctor_soon || "Moderate";
  if (!labels.urgent) labels.urgent = labels.seek_care_today || "Urgent";
  if (!labels.sources_title) {
    const sourcesTitleMap = {
      English: "Sources Consulted",
      Spanish: "Fuentes Consultadas",
      French: "Sources Consultées",
      German: "Konsultierte Quellen",
      Portuguese: "Fontes Consultadas",
      Hindi: "परामर्शित स्रोत",
      Tamil: "ஆலோசிக்கப்பட்ட ஆதாரங்கள்",
      Chinese: "参考来源",
      Arabic: "المصادر المستند إليها",
      Japanese: "参照元の情報源"
    };
    labels.sources_title = sourcesTitleMap[langKey] || "Sources Consulted";
  }

  // Load custom font dynamically if non-Latin language is used
  let useFont = "Helvetica";
  if (FONT_URLS[langKey]) {
    try {
      const base64Font = await fetchFontAsBase64(FONT_URLS[langKey]);
      doc.addFileToVFS("CustomFont.ttf", base64Font);
      doc.addFont("CustomFont.ttf", "CustomFont", "normal");
      doc.setFont("CustomFont");
      useFont = "CustomFont";
    } catch (e) {
      console.error("Failed to load custom font, falling back to Helvetica:", e);
    }
  }

  const setDocFont = (style = "normal") => {
    if (useFont === "Helvetica") {
      doc.setFont("Helvetica", style === "oblique" ? "italic" : style);
    } else {
      doc.setFont("CustomFont", "normal");
    }
  };

  // Normalize result keys for backward compatibility
  const normalizedResult = {
    urgencyLevel: result.urgencyLevel || result.urgency_level || "low",
    urgencyReason: result.urgencyReason || result.urgency_reason || "",
    possibleConditions: result.possibleConditions || result.possible_conditions || [],
    homeRemedies: result.homeRemedies || result.home_remedies || [],
    whenToSeeADoctor: result.whenToSeeADoctor || result.when_to_see_a_doctor || "",
    disclaimer: result.disclaimer || "",
    sources: result.sources || []
  };

  // Extract patient details summary (prioritizing backend conversational summary)
  const normalizedIntake = {
    symptoms: result.patientSymptoms || result.patient_symptoms || intake.symptoms || "Discussed in conversation",
    symptoms_english: result.patientSymptomsEnglish || result.patient_symptoms_english || intake.symptoms_english || result.patientSymptoms || intake.symptoms || "Discussed in conversation",
    medications_history: result.patientMedications || result.patient_medications || intake.medications_history || "Discussed in conversation",
    pain_score: result.patientPainScale || result.patient_pain_scale || intake.pain_score || "5"
  };

  let urgency = normalizedResult.urgencyLevel.toLowerCase();
  if (urgency === "self_care") urgency = "low";
  if (urgency === "see_doctor_soon") urgency = "moderate";
  if (urgency === "seek_care_today") urgency = "urgent";

  const bannerColor = COLOR_MAP[urgency] || COLOR_MAP["low"];
  
  // Set fonts and margins
  const leftMargin = 54;
  let currentY = 54;
  const contentWidth = 504; // 612 (letter width) - 108 (margins)

  // 1. Title
  setDocFont("bold");
  doc.setFontSize(18);
  doc.setTextColor(30, 61, 89); // #1e3d59
  doc.text(labels.title, leftMargin, currentY);
  currentY += 24;

  // 2. Metadata (date & language)
  setDocFont("normal");
  doc.setFontSize(9);
  doc.setTextColor(51, 51, 51); // #333333

  const dateStr = new Date().toISOString().replace("T", " ").substring(0, 19);
  doc.text(`${labels.generated_on}: ${dateStr}`, leftMargin, currentY);
  currentY += 13;
  doc.text(`${labels.intake_lang}: ${userLanguage}`, leftMargin, currentY);
  currentY += 20;

  // 3. Section 1: Patient Intake Information
  setDocFont("bold");
  doc.setFontSize(12);
  doc.setTextColor(23, 185, 120); // #17b978
  doc.text(labels.intake_info, leftMargin, currentY);
  currentY += 10;

  // Prepare table data for Intake Information
  const intakeRows = [
    [labels.symptoms, normalizedIntake.symptoms || ""]
  ];

  if (normalizedIntake.symptoms_english && normalizedIntake.symptoms_english !== normalizedIntake.symptoms) {
    intakeRows.push([labels.symptoms_en, normalizedIntake.symptoms_english]);
  }

  intakeRows.push([labels.meds, normalizedIntake.medications_history || ""]);
  intakeRows.push([labels.pain, `${normalizedIntake.pain_score || "n/a"} / 10`]);

  autoTable(doc, {
    startY: currentY,
    head: [],
    body: intakeRows,
    theme: "plain",
    styles: {
      font: useFont,
      fontSize: 9,
      cellPadding: 5,
      textColor: [51, 51, 51]
    },
    columnStyles: {
      0: { width: 130, fontStyle: useFont === "Helvetica" ? "bold" : "normal" },
      1: { width: 374 }
    },
    didParseCell: function(data) {
      data.cell.styles.lineColor = [226, 232, 240]; // #e2e8f0
      data.cell.styles.lineWidth = { bottom: 0.5 };
    }
  });

  currentY = doc.lastAutoTable.finalY + 18;

  // 4. Section 2: Triage Assessment Banner
  setDocFont("bold");
  doc.setFontSize(12);
  doc.setTextColor(23, 185, 120); // #17b978
  doc.text(labels.triage, leftMargin, currentY);
  currentY += 10;

  const urgencyLabel = labels[urgency] || urgency.replace(/_/g, " ").toUpperCase();
  const reasonText = normalizedResult.urgencyReason || "";
  const bannerText = `${labels.urgency}: ${urgencyLabel}\n${labels.reason}: ${reasonText}`;

  // Draw background colored rect for banner
  const isDarkText = urgency === "low" || urgency === "moderate";
  
  autoTable(doc, {
    startY: currentY,
    head: [],
    body: [[bannerText]],
    theme: "plain",
    styles: {
      font: useFont,
      fontSize: 9.5,
      cellPadding: 8,
      fontStyle: useFont === "Helvetica" ? "bold" : "normal",
      textColor: isDarkText ? [29, 29, 31] : [255, 255, 255],
      fillColor: bannerColor
    },
    columnStyles: {
      0: { width: contentWidth }
    }
  });

  currentY = doc.lastAutoTable.finalY + 18;

  // 5. Section 3: Possible Conditions
  setDocFont("bold");
  doc.setFontSize(12);
  doc.setTextColor(23, 185, 120); // #17b978
  doc.text(labels.conditions, leftMargin, currentY);
  currentY += 10;

  const conditions = normalizedResult.possibleConditions || [];
  if (conditions.length > 0) {
    const conditionRows = conditions.map(c => {
      const likelihoodRaw = c.likelihood || "n/a";
      const likelihoodText = labels[likelihoodRaw] || likelihoodRaw;
      return [
        `• ${c.name || "Unknown"} (${labels.likelihood}: ${likelihoodText})`,
        `${labels.why}: ${c.why || ""}`
      ];
    });

    autoTable(doc, {
      startY: currentY,
      head: [],
      body: conditionRows,
      theme: "plain",
      styles: {
        font: useFont,
        fontSize: 9,
        cellPadding: 3,
        textColor: [51, 51, 51]
      },
      columnStyles: {
        0: { fontStyle: useFont === "Helvetica" ? "bold" : "normal", width: 220 },
        1: { width: 284 }
      }
    });
    currentY = doc.lastAutoTable.finalY + 18;
  } else {
    setDocFont("normal");
    doc.setFontSize(9);
    doc.setTextColor(102, 102, 102);
    doc.text(labels.no_conditions, leftMargin, currentY);
    currentY += 20;
  }

  // 6. Section 4: Self-Care Suggestions
  setDocFont("bold");
  doc.setFontSize(12);
  doc.setTextColor(23, 185, 120); // #17b978
  doc.text(labels.self_care_title, leftMargin, currentY);
  currentY += 10;

  const remedies = normalizedResult.homeRemedies || [];
  if (remedies.length > 0) {
    const remediesRows = remedies.map(r => [`• ${r}`]);
    autoTable(doc, {
      startY: currentY,
      head: [],
      body: remediesRows,
      theme: "plain",
      styles: {
        font: useFont,
        fontSize: 9,
        cellPadding: 3,
        textColor: [51, 51, 51]
      },
      columnStyles: {
        0: { width: contentWidth }
      }
    });
    currentY = doc.lastAutoTable.finalY + 18;
  } else {
    setDocFont("normal");
    doc.setFontSize(9);
    doc.setTextColor(102, 102, 102);
    doc.text(labels.no_remedies, leftMargin, currentY);
    currentY += 20;
  }

  // 7. Section 5: When to see a doctor
  if (normalizedResult.whenToSeeADoctor) {
    setDocFont("bold");
    doc.setFontSize(12);
    doc.setTextColor(23, 185, 120); // #17b978
    doc.text(labels.when_doctor, leftMargin, currentY);
    currentY += 10;

    autoTable(doc, {
      startY: currentY,
      head: [],
      body: [[normalizedResult.whenToSeeADoctor]],
      theme: "plain",
      styles: {
        font: useFont,
        fontSize: 9,
        cellPadding: 3,
        textColor: [51, 51, 51]
      },
      columnStyles: {
        0: { width: contentWidth }
      }
    });
    currentY = doc.lastAutoTable.finalY + 18;
  }

  // 7.5 Section: Sources Consulted
  const sources = normalizedResult.sources || [];
  if (sources.length > 0) {
    setDocFont("bold");
    doc.setFontSize(12);
    doc.setTextColor(23, 185, 120); // #17b978
    doc.text(labels.sources_title || "Sources Consulted", leftMargin, currentY);
    currentY += 10;

    const sourcesRows = sources.map(s => [`• ${s.source}: ${s.url}`]);
    autoTable(doc, {
      startY: currentY,
      head: [],
      body: sourcesRows,
      theme: "plain",
      styles: {
        font: useFont,
        fontSize: 9,
        cellPadding: 3,
        textColor: [51, 51, 51]
      },
      columnStyles: {
        0: { width: contentWidth }
      }
    });
    currentY = doc.lastAutoTable.finalY + 18;
  }

  // 8. Disclaimer
  const disclaimerText = `${labels.disclaimer}: ${normalizedResult.disclaimer || ""}`;
  setDocFont("oblique");
  doc.setFontSize(7.5);
  doc.setTextColor(102, 102, 102);
  
  // Wrap disclaimer text automatically
  const splitDisclaimer = doc.splitTextToSize(disclaimerText, contentWidth);
  doc.text(splitDisclaimer, leftMargin, currentY);

  // Return the PDF document as blob url or trigger download
  return doc.output("blob");
}
