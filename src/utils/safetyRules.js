// safetyRules.js
// ----------------------------------------------------
// Rule-based, deterministic emergency override keywords
// for various languages.

export const EMERGENCY_OVERRIDE_KEYWORDS = [
  "chest pain", "can't breathe", "cannot breathe", "difficulty breathing",
  "severe bleeding", "unconscious", "unresponsive", "stroke", "slurred speech",
  "face drooping", "suicidal", "want to die", "kill myself", "overdose",
  "severe allergic reaction", "anaphylaxis", "seizure", "not breathing",
  "blue lips", "coughing blood", "vomiting blood",
];

export const MULTILINGUAL_EMERGENCY_KEYWORDS = {
  English: EMERGENCY_OVERRIDE_KEYWORDS,
  Spanish: [
    "dolor de pecho", "dolor en el pecho", "no puedo respirar", "dificultad para respirar",
    "cuesta respirar", "falta de aire", "sangrado abundante", "sangrado grave", "hemorragia",
    "inconsciente", "perdió el conocimiento", "desmayado", "no responde", "sin respuesta",
    "derrame cerebral", "accidente cerebrovascular", "apoplejía", "ictus", "dificultad para hablar",
    "habla arrastrada", "hablar mal", "balbuceo", "cara caída", "parálisis facial", "suicida",
    "ganas de morir", "quitarme la vida", "quiero morir", "matarme", "suicidarme", "sobredosis",
    "reacción alérgica grave", "anafilaxia", "convulsión", "convulsiones", "no respira",
    "labios azules", "labios morados", "toser sangre", "tosiendo sangre", "vomitar sangre",
    "vomitando sangre",
  ],
  French: [
    "douleur thoracique", "douleur au thorax", "douleur à la poitrine", "mal à la poitrine",
    "ne peux pas respirer", "ne peux pas respirer", "difficulté à respirer", "difficultés respiratoires",
    "respiration difficile", "essoufflement sévère", "saignement abondant", "hémorragie",
    "inconscient", "perte de connaissance", "évanoui", "ne réagit pas", "sans réaction",
    "avc", "accident vasculaire cérébral", "attaque cérébrale", "parole confuse", "difficulté à parler",
    "élocution trouble", "visage affaissé", "visage déformé", "suicidaire", "envie de mourir",
    "me donner la mort", "me tuer", "me suicider", "overdose", "surdose",
    "réaction allergique grave", "anaphylaxie", "choc anaphylactique", "crise d'épilepsie", "convulsion",
    "convulsions", "ne respire pas", "lèvres bleues", "cracher du sang", "tousser du sang",
    "vomir du sang", "vomissements de sang",
  ],
  German: [
    "brustschmerz", "brustschmerzen", "schmerzen in der brust", "atmennot", "keine luft bekommen",
    "schwer zu atmen", "atembeschwerden", "schwere blutung", "blutungen", "bewusstlos",
    "ohnmächtig", "reagiert nicht", "keine reaktion", "schlaganfall", "lispeln", "lallende aussprache",
    "schwierigkeiten beim sprechen", "hängendes gesicht", "gesichtslähmung", "suizid", "suizidgefährdet",
    "will sterben", "mich töten", "selbstmord", "überdosis", "schwere allergische reaktion",
    "anaphylaktischer schock", "anaphylaxie", "krampfanfall", "anfall", "keine atmung",
    "blaue lippen", "bluthusten", "blut spucken", "bluterbrechen",
  ],
  Portuguese: [
    "dor no peito", "dor torácica", "não consigo respirar", "dificuldade para respirar",
    "falta de ar", "sangramento grave", "sangramento abundante", "hemorragia", "inconsciente",
    "desmaiado", "perda de consciência", "não responde", "sem resposta", "avc",
    "acidente vascular cerebral", "derrame", "dificuldade para falar", "fala arrastada",
    "rosto caído", "paralisia facial", "suicida", "vontade de morrer", "me matar", "suicidar",
    "overdose", "reação alérgica grave", "anafilaxia", "convulsão", "convulsões", "não respira",
    "lábios azuis", "lábios roxos", "tossindo sangue", "vomitando sangue",
  ],
  Hindi: [
    "छाती में दर्द", "सीने में दर्द", "सांस नहीं आ रही", "सांस लेने में तकलीफ",
    "भारी रक्तस्राv", "बेहोश", "बेसुध", "कोई जवाब नहीं", "स्ट्रोक", "लकवा",
    "बोलने में कठिनाई", "लड़खड़ाती आवाज", "चेहरा लटकना", "आत्महत्या", "मरने की इच्छा",
    "जान देना", "खुदकुशी", "ओवरडोज", "गंभीर एलर्जी", "दौरा", "सांस न लेना",
    "नीले होंठ", "खून की उल्टी", "खांसी में खून"
  ],
  Chinese: [
    "胸痛", "胸口痛", "呼吸困难", "无法呼吸", "喘不过气", "严重 bleeding", "大出血",
    "无意识", "昏迷", "没有反应", "中风", "脑卒中", "说话不清", "字句不清",
    "面部瘫痪", "歪嘴", "自杀", "想死", "自残", "药物过量", "严重过敏",
    "过敏性休克", "抽搐", "癫痫", "没有呼吸", "嘴唇发紫", "咳血", "吐血"
  ],
  Arabic: [
    "ألم في الصدر", "وجع صدر", "ضيق في التنفس", "لا أستطيع التنفس", "صعوبة في التنفس",
    "نزيف حاد", "فقدان الوعي", "مغمى عليه", "لا يستجيب", "سكتة دماغية", "جلطة",
    "ثقل في الكلام", "صعوبة في التحدث", "ارتخاء الوجه", "انتحار", "أريد الموت",
    "قتل نفسي", "جرعة زائدة", "حساسية مفرطة", "صدمة تحسسية", "تشنج", "تشنجات",
    "لا يتنفس", "شفتين زرقاء", "سعال مصحوب بالدم", "تقيؤ الدم"
  ],
  Japanese: [
    "胸の痛み", "胸痛", "息ができない", "呼吸困難", "息苦しい", "大出血", "意識不明",
    "意識がない", "反応がない", "脳卒中", "脳梗塞", "呂律が回らない", "ろれつ",
    "顔のゆがみ", "顔面麻痺", "自殺", "死にたい", "命を絶つ", "オーバードーズ",
    "重篤なアレルギー", "アナフィラキシー", "痙攣", "けいれん", "息をしていない",
    "唇が青い", "血を吐く", "吐血", "喀血"
  ]
};

export function checkEmergencyOverride(symptomText, userLanguage = "English") {
  if (!symptomText) {
    return { isEmergency: false, matchedKeyword: null };
  }

  const lowered = symptomText.toLowerCase();

  // 1. Check English keywords first (universal check)
  for (const keyword of EMERGENCY_OVERRIDE_KEYWORDS) {
    if (lowered.includes(keyword)) {
      return { isEmergency: true, matchedKeyword: keyword };
    }
  }

  // 2. Check language-specific keywords if available
  const langKey = userLanguage.trim().charAt(0).toUpperCase() + userLanguage.trim().slice(1).toLowerCase();
  if (langKey !== "English" && MULTILINGUAL_EMERGENCY_KEYWORDS[langKey]) {
    const langKeywords = MULTILINGUAL_EMERGENCY_KEYWORDS[langKey];
    for (const keyword of langKeywords) {
      if (lowered.includes(keyword)) {
        return { isEmergency: true, matchedKeyword: keyword };
      }
    }
  }

  return { isEmergency: false, matchedKeyword: null };
}
