/**
 * Entry point: wires the real Gemini model into the app and starts listening.
 * Run with npm start.
 */

import { llm, model } from "./llm.js";
import { createApp } from "./app.js";

const PORT = Number(process.env.PORT) || 8084;
const timeoutValue = process.env.MODEL_TIMEOUT_MS || process.env.MODEL_TIMOUT_MS;
const timeoutMS = Number(timeoutValue) || 30000;

createApp({ llm, timeoutMS }).listen(PORT, () => {
  console.log(`Interview evaluator listening on port ${PORT} (model: ${model})`);
});