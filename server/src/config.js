import dotenv from "dotenv";
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// server/src -> project root
const envPath = path.resolve(__dirname, '../../.env');

dotenv.config({ path: envPath });

const required = ["COGNODB_URI", "COGNODB_USER", "COGNODB_PASSWORD"];

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

export const config = {
  uri: process.env.COGNODB_URI,
  user: process.env.COGNODB_USER,
  password: process.env.COGNODB_PASSWORD,
  port: Number(process.env.PORT || 5000),
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173"
};
