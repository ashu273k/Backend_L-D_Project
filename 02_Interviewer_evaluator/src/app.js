/**
 * The Express app.
 *
 * createApp({ llm }) receives the model as an argument instead of importing it.
 * That keeps the route testable and makes startup independent of the model.
 */
import express from "express";
import { validateEvaluationRequest } from "./validate.js";
import { buildEvaluationMessages } from "./prompt.js";

function extractText(result) {
  if (typeof result?.content === "string") return result.content.trim();
  if (typeof result?.text === "string") return result.text.trim();
  if (typeof result?.text === "function") {
    const text = result.text();
    if (typeof text === "string") return text.trim();
  }

  if (Array.isArray(result?.content)) {
    const text = result.content
      .map((block) => {
        if (typeof block === "string") return block;
        if (typeof block?.text === "string") return block.text;
        return "";
      })
      .filter(Boolean)
      .join("");
    return text.trim();
  }

  return "";
}

export function createApp({ llm, timeoutMS = 30000 } = {}) {
  const app = express();
  app.use(express.json());

  app.post("/interview/evaluate", async (req, res) => {
    const { error, value } = validateEvaluationRequest(req.body);
    if (error) return res.status(400).json({ error });

    if (!llm || typeof llm.invoke !== "function") {
      return res.status(502).json({ error: "Unable to generate feedback right now. Please try again." });
    }

    try {
      let timeoutId;
      const timeout = new Promise((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error("Model request timed out")), timeoutMS);
      });

      const result = await Promise.race([
        llm.invoke(buildEvaluationMessages(value)),
        timeout,
      ]).finally(() => clearTimeout(timeoutId));
      const text = extractText(result);
      if (!text) throw new Error("Empty model response");
      return res.status(200).json({ response: text });
    } catch (err) {
      console.error("Gemini error:", err?.message || err);
      return res.status(502).json({ error: "Unable to generate feedback right now. Please try again." });
    }
  });

  app.use((err, req, res, next) => {
    if (err?.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Invalid JSON body." });
    }
    return next(err);
  });

  return app;
}