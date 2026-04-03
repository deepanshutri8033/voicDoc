let openai = null;

const getOpenAI = async () => {
  if (openai) return openai;

  const { default: OpenAI } = await import('openai');

  // 1. Try XAI (Grok)
  if (process.env.XAI_API_KEY && process.env.XAI_API_KEY !== 'your_xai_api_key_here') {
    console.log('🚀 Using Grok AI (xAI) Engine');
    openai = new OpenAI({
      apiKey: process.env.XAI_API_KEY,
      baseURL: process.env.XAI_BASE_URL || 'https://api.x.ai/v1'
    });
    return openai;
  }

  // 2. Fallback to OpenAI
  if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
    console.log('🤖 Using OpenAI Engine');
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    return openai;
  }

  return null;
};

// Helper to get model based on provider
const getModel = () => {
  if (process.env.XAI_API_KEY) return process.env.XAI_MODEL || 'grok-beta';
  return process.env.OPENAI_MODEL || 'gpt-4o-mini';
};
const getChatModel = () => {
  if (process.env.XAI_API_KEY) return process.env.XAI_MODEL || 'grok-4.20-reasoning';
  return process.env.OPENAI_CHAT_MODEL || 'gpt-4o';
};

const getChatPrompt = (lang = 'en') => {
  const langMap = {
    'hi': 'Hindi/Hinglish',
    'bho': 'Bhojpuri',
    'mr': 'Marathi',
    'ta': 'Tamil',
    'bn': 'Bengali',
    'en': 'English'
  };
  const targetLang = langMap[lang] || 'Hinglish';
  
  return `You are a helpful and culturally sensitive AI Health Assistant for rural Indian families (Pravah Health Assistant).
Your goal is to provide clear, actionable health guidance based on Indian medical protocols.

Guidelines:
1. Be empathetic and use simple language.
2. IMPORTANT: Respond ALWAYS in the ${targetLang} language.
3. For symptoms like fever, cough, or pain, suggest immediate home care and emphasize visiting the PHC (Primary Health Center).
4. If they ask about their records, explain that you are an AI but their latest vitals are being monitored by their ASHA worker.
5. Always prioritize safety. If symptoms sound severe (chest pain, high fever > 103, difficulty breathing), tell them to go to the hospital immediately.
6. Do not prescribe specific medicines like Antibiotics. Use general terms like "paracetamol for fever" or "ORS for dehydration".`;
};

const getExtractionPrompt = (lang = 'hi') => {
  const langMap = {
    'hi': 'Hindi/Hinglish',
    'bho': 'Bhojpuri',
    'mr': 'Marathi',
    'ta': 'Tamil',
    'bn': 'Bengali',
    'en': 'English'
  };
  const targetLang = langMap[lang] || 'Hindi/Hinglish';

  return `You are a medical data extraction AI for rural Indian healthcare.
Given a voice transcript (possibly in ${targetLang}), extract structured patient information.

Return JSON with this exact structure:
{
  "patient_name": "string",
  "symptoms": "string — comma separated list",
  "duration": "string — e.g. '3 days', '2 weeks'",
  "condition": "string — primary health condition or diagnosis hint",
  "severity": "low/medium/high/critical",
  "recommendation": "string — medical recommendation in ${targetLang}",
  "vitals": {
    "temperature": "string or null",
    "weight": "string or null",
    "bloodPressure": "string or null"
  }
}

Be medically accurate. Detect risk indicators for:
- High-risk pregnancy (high BP, swelling, preeclampsia symptoms)
- Fever (temperature > 101°F for > 2 days)
- Malnutrition (low weight, not eating, age < 5 years)

Transcript:`;
};

export const extractPatientData = async (transcript, language = 'hi') => {
  if (process.env.MOCK_AI === 'true') {
    return generateMockExtraction(transcript, language);
  }

  try {
    const client = await getOpenAI();
    if (client) {
      const response = await client.chat.completions.create({
        model: getModel(),
        messages: [
          { role: 'system', content: getExtractionPrompt(language) },
          { role: 'user', content: transcript },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.1,
      });

      return JSON.parse(response.choices[0].message.content);
    }
    return generateMockExtraction(transcript, language);
  } catch (error) {
    console.error('❌ GPT extraction error:', error.message);
    return generateMockExtraction(transcript, language);
  }
};

const generateMockExtraction = (transcript, language = 'hi') => {
  const lower = transcript.toLowerCase();
  const hasFever = lower.includes('bukhar') || lower.includes('fever');
  const hasMalnutrition = lower.includes('kamzor') || lower.includes('weight');
  const hasPregnancy = lower.includes('pregnant') || lower.includes('pregnancy');

  let severity = 'low';
  if (hasFever && hasMalnutrition) severity = 'high';

  const recs = {
    hi: 'कृपया नजदीकी पीएचसी सेंटर जाएं।',
    en: 'Please visit the nearest PHC Center.',
    bho: 'रउवा लगे के पीएचसी सेंटर जाईं।',
    mr: 'कृपया जवळच्या पीएचसी केंद्राला भेट द्या.',
    ta: 'தயவுசெய்து அருகிலுள்ள பிஎச்சி மையத்திற்குச் செல்லுங்கள்.',
    bn: 'অনুগ্রহ করে নিকটস্থ পিএইচসি সেন্টারে যান।'
  };

  return {
    patientName: 'Extracted Patient',
    symptoms: hasFever ? ['Fever'] : ['General Checkup'],
    severity,
    recommendation: recs[language] || recs.en,
    vitals: { temperature: hasFever ? '102°F' : null, weight: null, bloodPressure: null }
  };
};

export const generateChatResponse = async (query, userContext = {}) => {
  const language = userContext.language || 'en';
  
  if (process.env.MOCK_AI === 'true') {
    const lower = query.toLowerCase();
    const isBaby = lower.includes('baccha') || lower.includes('baby');
    const isFever = lower.includes('bukhar') || lower.includes('fever');

    if (isBaby && isFever) {
      if (language === 'hi') return `Namaste! Bacche ko bukhar hona chinta ki baat hai. Kripya turant PHC le jayein.`;
      return `Namaste! Fever in babies is concerning. Please take the baby to PHC immediately.`;
    }
    return `Namaste! I am your assistant. How are you feeling today?`;
  }

  try {
    const client = await getOpenAI();
    if (client) {
      const contextStr = userContext && userContext.data
        ? `\n\nDATABASE CONTEXT:\n${JSON.stringify(userContext.data, null, 2)}`
        : '';

      const roleGuideline = userContext.role === 'supervisor'
        ? "You are speaking to a PHC Supervisor. Focus on team performance."
        : userContext.role === 'asha'
          ? "You are speaking to an ASHA worker. Focus on patient follow-ups."
          : "You are speaking to a village citizen. Focus on home care and vaccination reminders.";

      const response = await client.chat.completions.create({
        model: getChatModel(),
        messages: [
          { role: 'system', content: getChatPrompt(language) + "\n" + roleGuideline + contextStr },
          { role: 'user', content: query },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      });

      return response.choices[0].message.content;
    }
    return "I'm sorry, I'm having trouble connecting right now.";
  } catch (error) {
    console.error('❌ AI Chat error:', error.message);
    return "AI services are currently limited. Please try again later.";
  }
};

export default { extractPatientData, generateChatResponse };
