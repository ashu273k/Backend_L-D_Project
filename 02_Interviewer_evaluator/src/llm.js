/**
 * This is reusable chat model.
 * 
 * This file is imported once, so the ChatGoogle object is created ONE time when
 * the server starts and then shared by every request. Re-creating it inside the
 * route would rebuild the client on every call for no benefit.
 */

import dotenv from "dotenv";// loads .env into process.env
import { ChatGoogle } from "@langchain/google";

dotenv.config();

// Fail fast at startup instead of failing on the first user request.
// (We only check that the key exists; we never print it. For the security purposes!! :)
if (!process.env.GEMINI_API_KEY) {
    throw new Error("Missing GEMINI_API_KEY. Copy .env.example to .env and set it.");
}

export const model = process.env.GEMINI_MODEL || process.env.GEMINI_MODEL_NAME || "gemini-2.0-flash";

export const llm = new ChatGoogle({
    model,
    apiKey: process.env.GEMINI_API_KEY,

    // Lower temperature = less random sampling, so grading varies less between
    // runs. It does NOT make the grading more correct, and it never gurantees
    // identical output.
    temperature: 0.2,

    // The class demo used 200, which is far too small here: our answer has siz
    // labelled sections and would be cut off mid-sentence. On some Gemini models
    // internal "thinking" tokens also count against this limit, so leave headroom.
    maxOutputTokens: 2048,
});
