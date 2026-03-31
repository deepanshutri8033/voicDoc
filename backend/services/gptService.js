let openai = null;

const getOpenAI = async () => {
  if (!openai && process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
    const { default: OpenAI } = await import('openai');
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openai;
};

const EXTRACTION_PROMPT = `You are a medical data extraction AI for rural Indian healthcare.
Given a voice transcript (possibly in Hindi/Hinglish), extract structured patient information.

Return JSON with this exact structure:
{
  "patient_name": "string",
  "symptoms": "string — comma separated list",
  "duration": "string — e.g. '3 days', '2 weeks'",
  "condition": "string — primary health condition or diagnosis hint",
  "severity": "low/medium/high/critical",
  "recommendation": "string — medical recommendation",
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

/**
 * Extract structured patient data from transcript using GPT
 * Falls back to mock response if no API key is configured
 * @param {string} transcript - Voice transcript text
 * @returns {Promise<Object>} - Structured patient data
 */
export const extractPatientData = async (transcript) => {
  try {
    const client = await getOpenAI();

    if (client) {
      const response = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: EXTRACTION_PROMPT },
          { role: 'user', content: transcript },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.1,
      });

      return JSON.parse(response.choices[0].message.content);
    }

    // Fallback mock for development
    console.log('⚠️  No OpenAI API key — using mock GPT extraction');
    return generateMockExtraction(transcript);
  } catch (error) {
    console.error('❌ GPT extraction error:', error.message);
    console.log('⚠️  Falling back to mock extraction due to error');
    return generateMockExtraction(transcript);
  }
};

/**
 * Generate mock extraction for development without API key
 */
const generateMockExtraction = (transcript) => {
  const lower = transcript.toLowerCase();

  // Simple keyword-based mock extraction
  const hasFever = lower.includes('bukhar') || lower.includes('fever') || lower.includes('temperature');
  const hasPregnancy = lower.includes('pregnant') || lower.includes('pregnancy') || lower.includes('garbhvati');
  const hasMalnutrition = lower.includes('kamzor') || lower.includes('malnutrition') || lower.includes('wajan') || lower.includes('weight');
  const hasBP = lower.includes('bp') || lower.includes('blood pressure') || lower.includes('chakkar');

  let severity = 'low';
  let severityScore = 25;
  if (hasFever && hasMalnutrition) { severity = 'high'; severityScore = 75; }
  else if (hasFever || hasBP) { severity = 'medium'; severityScore = 55; }
  else if (hasPregnancy && hasBP) { severity = 'high'; severityScore = 80; }

  const symptoms = [];
  if (hasFever) symptoms.push({ label: 'Fever', icon: '🌡️' });
  if (hasMalnutrition) symptoms.push({ label: 'Low weight / Not eating', icon: '⚖️' });
  if (hasPregnancy) symptoms.push({ label: 'Pregnancy-related', icon: '🤰' });
  if (hasBP) symptoms.push({ label: 'High Blood Pressure', icon: '💓' });
  if (symptoms.length === 0) symptoms.push({ label: 'General checkup', icon: '🩺' });

  return {
    patientName: 'Extracted Patient',
    age: 'Unknown',
    gender: 'other',
    symptoms,
    severity,
    severityScore,
    recommendation: severity === 'high'
      ? 'Refer to PHC immediately for detailed examination'
      : 'Schedule follow-up visit within a week',
    vitals: {
      temperature: hasFever ? '102°F' : null,
      weight: hasMalnutrition ? 'Below normal' : null,
      bloodPressure: hasBP ? 'Elevated' : null,
      heartRate: null,
    },
  };
};

export default { extractPatientData };
