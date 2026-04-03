import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import OpenAI from 'openai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function testWhisper() {
  const apiKey = process.env.OPENAI_API_KEY;
  console.log('--- OpenAI Whisper Debug ---');
  console.log('API Key present:', !!apiKey);

  if (!apiKey) {
    console.error('❌ OPENAI_API_KEY is missing from .env');
    return;
  }

  const client = new OpenAI({ apiKey: apiKey });
  
  // Check for any audio file in uploads/audio
  const audioDir = path.join(__dirname, '..', 'uploads', 'audio');
  if (!fs.existsSync(audioDir) || fs.readdirSync(audioDir).length === 0) {
    console.log('⚠️ No audio files found in uploads/audio to test with.');
    return;
  }

  const testFile = path.join(audioDir, fs.readdirSync(audioDir)[0]);
  console.log('Testing with file:', testFile);

  try {
    const transcription = await client.audio.transcriptions.create({
      file: fs.createReadStream(testFile),
      model: 'whisper-1',
      response_format: 'text',
    });
    console.log('✅ OpenAI Whisper Success!');
    console.log('Result:', transcription);
  } catch (error) {
    console.error('❌ OpenAI Whisper Failed!');
    console.error('Error:', error.message);
  }
}

testWhisper();
