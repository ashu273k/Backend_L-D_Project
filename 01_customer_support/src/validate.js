export const ALLOWED_TONES = ["professional", "friendly", "applogetic"];

const isNonBlankString = (v) => typeof v === "string" && v.trim().length > 0;

export function validateSupportRequest(body) {
    if (!body || typeof body !== "object") return { error: "Request body must be a JSON object."};

    const { customerName, complaint, tone } = body;

    if (!isNonBlankString(customerName)) return { error: "Customer Name must be a non-empty string."};
    if (!isNonBlankString(complaint)) return { error: "Complaint must be a non-empty string."};
    if (!isNonBlankString(tone)) return {error: "tone must be a non-empty string."};

    if (customerName.trim().length > 100) return { error: "customer Name is too long."};
    if (complaint.trim().length > 2000) return { error: "complaint is too long (max 2000 characters)."};

    const normalizedTone = tone.trim().toLowerCase();
    if (!ALLOWED_TONES.includes(normalizedTone)) {
        return { error: `tone must be one of: ${ALLOWED_TONES.join(", ")}.`};
    }

    return {
        value: {
            customerName: customerName.trim(),
            complaint: complaint.trim(),
            tone: normalizedTone
        }
    };
}

