import { ai, MODEL } from "./src/geminiClient.js";

const r = await ai.models.generateContent({ model: MODEL, contents: "Say hello in one sentence."});
console.log(r.text);