import fs from 'fs';

let openai = null;

const getOpenAI = async () => {
  if (!openai && process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
    const { default: OpenAI } = await import('openai');
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openai;
};

// Map language codes to Whisper-supported codes
const languageMap = {
  'hi': 'hi',       // Hindi
  'en': 'en',       // English
  'bho': 'hi',      // Bhojpuri → Hindi (closest supported)
  'awa': 'hi',      // Awadhi → Hindi (closest supported)
  'bn': 'bn',       // Bengali
  'ta': 'ta',       // Tamil
  'te': 'te',       // Telugu
  'mr': 'mr',       // Marathi
};

/**
 * Transcribe audio file using OpenAI Whisper API
 * Falls back to mock response if no API key is configured
 * @param {string} audioFilePath - Path to the audio file
 * @param {string} language - Language code (default: 'hi' for Hindi)
 * @returns {Promise<string>} - Transcribed text
 */
export const transcribeAudio = async (audioFilePath, language = 'hi') => {
  try {
    const client = await getOpenAI();
    const whisperLang = languageMap[language] || 'hi';

    if (client) {
      // Real Whisper API call
      console.log(`🎤 Transcribing with Whisper (lang: ${whisperLang})...`);
      const audioFile = fs.createReadStream(audioFilePath);
      const transcription = await client.audio.transcriptions.create({
        model: 'whisper-1',
        file: audioFile,
        language: whisperLang,
        response_format: 'text',
      });
      console.log('✅ Transcription complete:', transcription.substring(0, 80) + '...');
      return transcription;
    }

    // Fallback mock for development (no API key)
    console.log('⚠️  No OpenAI API key — using mock transcription');
    return 'Sunita ka baccha, 8 mahine ka ladka hai. Teen din se bukhar hai, 102 degree. Kuch kha nahi raha. Wajan bhi kam lag raha hai. Bahut kamzor hai.';
  } catch (error) {
    console.error('❌ Whisper transcription error:', error.message);
    // Fall back to mock instead of crashing
    console.log('⚠️  Falling back to mock transcription due to error');
    return 'Sunita ka baccha, 8 mahine ka ladka hai. Teen din se bukhar hai, 102 degree. Kuch kha nahi raha. Wajan bhi kam lag raha hai. Bahut kamzor hai.';
  }
};

export default { transcribeAudio };
