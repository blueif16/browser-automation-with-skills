import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.join(__dirname, '../.env') });

export const CONFIG = {
  browserlessUrl: process.env.BROWSERLESS_URL || 'http://localhost:3000',
  browserlessToken: process.env.BROWSERLESS_TOKEN || 'your-secret-token',
  profilesPath: path.join(__dirname, '../profiles/profiles.json')
};
