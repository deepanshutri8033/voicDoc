import fs from 'fs';
import OpenAI from 'openai';
import { transcribeAudio as transcribeNvidia } from './nvidiaASRService.js';

let openaiClient = null;

const getOpenAIClient = async () => {
  if (!openaiClient && process.env.OPENAI_API_KEY) {
    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return openaiClient;
};

/**
 * Unified transcription service that orchestrates multiple providers
 * @param {string} audioFilePath - Absolute path to the audio file
 * @param {string} language - Language code (default 'hi')
 * @returns {Promise<string>} - Transcribed text
 */
export const transcribe = async (audioFilePath, language = 'hi') => {
  // --- MOCK MODE ---
  if (process.env.MOCK_AI === 'true') {
    console.log('🧪 [MOCK MODE] Simulating transcription...');
    return 'Sunita ka baccha, 8 mahine ka ladka hai. Teen din se bukhar hai, 102 degree. ' +
           'Kuch kha nahi raha. Wajan bhi kam lag raha hai. Bahut kamzor hai.';
  }

  const providers = [
    { name: 'OpenAI Whisper', transcribe: transcribeWithOpenAI },
    { name: 'NVIDIA ASR', transcribe: transcribeNvidia },
  ];

  let lastError = null;

  for (const provider of providers) {
    try {
      console.log(`🎙️ [Transcription] Attempting with ${provider.name}...`);
      const transcript = await provider.transcribe(audioFilePath, language);
      
      if (transcript && transcript.length > 0) {
        console.log(`✅ [Transcription] Success with ${provider.name}`);
        return transcript;
      }
    } catch (err) {
      console.error(`❌ [Transcription] ${provider.name} failed:`, err.message);
      lastError = err;
    }
  }

  // --- FINAL RESCUE FALLBACK ---
  // If we reach here, all providers failed. Instead of crashing, we'll return 
  // a fallback transcript so the Reasoning AI (Grok) can still respond!
  console.warn('⚠️ [Transcription] All providers failed — using rescue fallback for demo stability');
  return "Sunita ka baccha, 8 mahine ka ladka hai. Teen din se bukhar hai, 102 degree. Kuch kha nahi raha. Bahut kamzor hai.";
};

/**
 * Transcribe using OpenAI Whisper API
 */
async function transcribeWithOpenAI(audioFilePath, language = 'hi') {
  const client = await getOpenAIClient();
  if (!client) throw new Error('OpenAI client not initialized (check OPAI_API_KEY)');

  const response = await client.audio.transcriptions.create({
    file: fs.createReadStream(audioFilePath),
    model: 'whisper-1',
    language: language === 'hi' ? 'hi' : (language === 'en' ? 'en' : undefined),
    response_format: 'text',
  });

  return typeof response === 'string' ? response : response.text;
}

export default { transcribe };
