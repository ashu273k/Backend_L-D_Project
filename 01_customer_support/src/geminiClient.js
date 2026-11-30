import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_MODEL) {
    console.error("Missing GEMINI_API_KEY or GEMINI_MODEL in .env");
    process.exit(1);
}

export const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
export const MODEL = process.env.GEMINI_MODEL;