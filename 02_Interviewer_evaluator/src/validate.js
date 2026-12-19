/**
 * Input validation.
 * 
 * This runs BEFORE any model call, so bad requests never cost money or time.
 * It returns { value } on success or { error } on failure, which keeps the
 * route handler short and makes this file easy to unit test.
 */

const REQUIRED_FIELDS = ["topic", "difficulty", "question", "candidateAnswer"];

// Upper bounds protect your API bill and keep prompts a sensible size.
const MAX_LENGTH = {
    topic: 100,
    difficulty: 50,
    question: 1000,
    candidateAnswer: 5000,
    referenceAnswer: 5000,
};

function checkString(field, raw) {
    // typeof check first: a number, array or object must not reach .trim().
    if (typeof raw !== "string") return { error: `${field} must be a string`};

    // trim() so that "  " (whitespace only) counts as empty.
    const text = raw.trim();
    if (!text) return { error: `${field} must not be empty` };
    if (text.length > MAX_LENGTH[field]) {
        return { error: `${field} must be at most ${MAX_LENGTH[field]} characters` };
    }

    return { text };
}

export function validateEvaluationRequest(body) {
    // express.json() leaves req.body undefined when no JSON body was sent.
    if (body === null || typeof body !== "object" || Array.isArray(body)) {
        return { error: "Request body must be a JSON object" };
    }

    const value = {};

    for (const field of REQUIRED_FIELDS) {
        const checked = checkString(field, body[field]);
        if (checked.error) return { error: checked.error };
        value[field] = checked.text;
    }

    // BONUS: referenceAnswer is optional. Absent (or null) means "not provided";
    // anything else must be a proper non-empty string.
    if (body.referenceAnswer !== undefined && body.referenceAnswer !== null) {
        const checked = checkString("referenceAnswer", body.referenceAnswer);
        if (checked.error) return { error: checked.error };
        value.referenceAnswer = checked.text;
    }

    return { value };
}