import "dotenv/config";
import express from 'express';
import { ai, MODEL } from "./geminiClient.js";
import { validateSupportRequest } from "./validate.js";
import { buildPrompt } from "./prompt";


const app = express();
app.use(express.json());

app.post("/support/reply", async (req, res) => {
    // 1. Validate BEFORE any paid model call
    const { error, value } = validateSupportRequest(req.body);
    if (error) return res.status(400).json({ error })
    
    try {
        // 2. Call Gemini
        const result = await ai.models.generateContent({
            model: MODEL,
            contents: buildPrompt(value),
            config: { temperature: 0.4 }
        });

        // 3. Extract and check the text
        const text = result.text?.trim();
        if (!text) throw new Error("Empty model response");

        // 4. Return only the final text
        return res.status(200).json({ response: text });
    } catch (err) {
        console.error("Gemini error:", err.message); // log details server-side only
        return res.status(502).json({ error: "Unable to generate a reply right now. Please try again."})
    }
});

// Malformed JSON bodies (express.json() throws) -> 400 as JSON
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON body." });
  }
  next(err);
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server running on port ${port}`));