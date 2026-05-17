import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(backendRoot, '.env') });

export function getGoogleApiKey() {
  const key = process.env.GOOGLE_API_KEY?.trim();
  if (!key || key === 'your_google_api_key_here') return null;
  return key;
}

export function getGeminiModel() {
  return (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();
}
