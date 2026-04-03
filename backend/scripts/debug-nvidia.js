import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import OpenAI from 'openai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function testNvidiaASR() {
  const apiKey = process.env.NVIDIA_API_KEY;
  const baseUrl = process.env.NVIDIA_ASR_BASE_URL || 'https://integrate.api.nvidia.com/v1';

  console.log('--- NVIDIA ASR Debug ---');
  console.log('API Key present:', !!apiKey);
  console.log('Base URL:', baseUrl);

  if (!apiKey) {
    console.error('❌ NVIDIA_API_KEY is missing from .env');
    return;
  }

  const client = new OpenAI({
    apiKey: apiKey,
    baseURL: baseUrl,
  });

  // Check if we have an audio file to test with
  const audioDir = path.join(__dirname, '..', 'uploads', 'audio');
  if (!fs.existsSync(audioDir)) {
    fs.mkdirSync(audioDir, { recursive: true });
  }
  
  const files = fs.readdirSync(audioDir);
  if (files.length === 0) {
    console.log('⚠️ No audio files found in uploads/audio to test with.');
    console.log('Please record something in the app first or provide a sample file.');
    return;
  }

  const testFile = path.join(audioDir, files[0]);
  console.log('Testing with file:', testFile);

  try {
    const transcription = await client.audio.transcriptions.create({
      model: 'nvidia/parakeet-ctc-0.6b-asr',
      file: fs.createReadStream(testFile),
      language: 'en',
      response_format: 'text',
    });
    console.log('✅ Transcription Success!');
    console.log('Result:', transcription);
  } catch (error) {
    console.error('❌ Transcription Failed!');
    console.error('Error Status:', error.status);
    console.error('Error Message:', error.message);
    if (error.response) {
      console.error('Response Data:', error.response.data);
    }
  }
}

try {
  await testNvidiaASR();
} catch (err) {
  console.error('🔥 Top-level error:', err.message);
  process.exit(1);
}
