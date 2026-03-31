import fs from 'fs';
import path from 'path';

// NVIDIA NIM ASR model (cloud-hosted, OpenAI-compatible API)
const NVIDIA_ASR_MODEL = 'nvidia/parakeet-ctc-0.6b-asr';

let nvidiaClient = null;

const getNvidiaClient = async () => {
  if (!nvidiaClient && process.env.NVIDIA_API_KEY) {
    const { default: OpenAI } = await import('openai');
    nvidiaClient = new OpenAI({
      apiKey: process.env.NVIDIA_API_KEY,
      baseURL: process.env.NVIDIA_ASR_BASE_URL || 'https://integrate.api.nvidia.com/v1',
    });
  }
  return nvidiaClient;
};

// NVIDIA Parakeet supports English primarily; map Hindi/regional → English hint
// The model is multilingual-capable (trained on diverse data) but best on English.
// For Hindi/Hinglish the model still transcribes reasonably well.
const languageMap = {
  hi: 'hi',    // Hindi
  en: 'en',    // English
  bho: 'hi',   // Bhojpuri → closest Hindi
  awa: 'hi',   // Awadhi → closest Hindi
  bn: 'bn',    // Bengali
  ta: 'ta',    // Tamil
  te: 'te',    // Telugu
  mr: 'mr',    // Marathi
};

/**
 * Transcribe audio using NVIDIA NIM Parakeet ASR
 * Falls back to a realistic mock if the API key is missing or the call fails.
 *
 * @param {string} audioFilePath - Absolute path to the saved audio file
 * @param {string} language      - Language code (default 'hi')
 * @returns {Promise<string>}    - Transcribed text
 */
export const transcribeAudio = async (audioFilePath, language = 'hi') => {
  try {
    const client = await getNvidiaClient();
    const lang = languageMap[language] || 'hi';

    if (client) {
      console.log(`🎤 [NVIDIA ASR] Transcribing with Parakeet (lang: ${lang})…`);

      // Verify file exists before streaming
      if (!fs.existsSync(audioFilePath)) {
        throw new Error(`Audio file not found at path: ${audioFilePath}`);
      }

      const audioStream = fs.createReadStream(audioFilePath);
      const fileName   = path.basename(audioFilePath);

      // NVIDIA NIM exposes an OpenAI-compatible /audio/transcriptions endpoint
      const transcription = await client.audio.transcriptions.create({
        model: NVIDIA_ASR_MODEL,
        file: audioStream,           // ReadStream is accepted by openai SDK
        language: lang,
        response_format: 'text',
      });

      const result = typeof transcription === 'string'
        ? transcription
        : (transcription.text ?? JSON.stringify(transcription));

      console.log(`✅ [NVIDIA ASR] Transcription complete (${result.length} chars): "${result.substring(0, 80)}…"`);
      return result;
    }

    // ── No API key → fall back to mock ──────────────────────────────────────
    console.warn('⚠️  [NVIDIA ASR] No NVIDIA_API_KEY set — using mock transcription');
    return getMockTranscription();
  } catch (error) {
    console.error('❌ [NVIDIA ASR] Transcription error:', error.message);
    console.warn('⚠️  [NVIDIA ASR] Falling back to mock transcription');
    return getMockTranscription();
  }
};

/**
 * Development mock — realistic Hindi clinical speech for testing
 */
const getMockTranscription = () =>
  'Sunita ka baccha, 8 mahine ka ladka hai. Teen din se bukhar hai, 102 degree. ' +
  'Kuch kha nahi raha. Wajan bhi kam lag raha hai. Bahut kamzor hai.';

export default { transcribeAudio };
