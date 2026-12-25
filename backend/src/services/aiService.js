
import fs from "fs/promises";
import path from "path";

const AI_SERVICE_URL = "http://127.0.0.1:8000";

export const parseResumeWithAI = async (filePath) => {
    try {
        const fileBuffer = await fs.readFile(filePath);

        const formData = new FormData();

        formData.append(
            "file",
            new Blob([fileBuffer], {
                type: "application/pdf"
            }),
            path.basename(filePath)
        );

        const response = await fetch(
            `${AI_SERVICE_URL}/api/resume/parse`,
            {
                method: "POST",
                body: formData
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.detail || "AI resume parsing failed"
            );
        }

        return result.parsed_resume;

    } catch (error) {
        console.error("AI Service Error:", error.message);
        throw error;
    }
};
