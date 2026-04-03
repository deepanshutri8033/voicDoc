import fs from 'fs';
import path from 'path';

// NVIDIA Build REST API for Parakeet
const NVIDIA_ASR_URL = 'https://ai.api.nvidia.com/v1/audio/nvidia/parakeet-ctc-0.6b';

const languageMap = {
  hi: 'hi',
  en: 'en',
  bho: 'hi',
  awa: 'hi',
  bn: 'bn',
  ta: 'ta',
  te: 'te',
  mr: 'mr',
};

/**
 * Transcribe audio using direct NVIDIA Build REST API
 */
export const transcribeAudio = async (audioFilePath, language = 'hi') => {
  try {
    const apiKey = process.env.NVIDIA_API_KEY;
    if (!apiKey) {
      throw new Error('NVIDIA_API_KEY is missing from .env');
    }

    console.log(`🎤 [NVIDIA ASR] Sending REST request to NVIDIA Build...`);

    if (!fs.existsSync(audioFilePath)) {
      throw new Error(`Audio file not found at: ${audioFilePath}`);
    }

    const audioData = fs.readFileSync(audioFilePath);
    const lang = languageMap[language] || 'hi';

    // NVIDIA Build ASR expects binary audio with specific headers or a proprietary format
    // For simplicity and alignment with their common REST patterns:
    const response = await fetch(NVIDIA_ASR_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Accept': 'application/json',
        'Content-Type': 'audio/wav', // Adjust if needed, Parakeet handles multiple
      },
      body: audioData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`NVIDIA API Error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    const result = data.text || JSON.stringify(data);

    console.log(`✅ [NVIDIA ASR] Transcription complete (${result.length} chars)`);
    return result;
  } catch (error) {
    console.error('❌ [NVIDIA ASR] API Error:', error.message);
    throw error;
  }
};

export default { transcribeAudio };
