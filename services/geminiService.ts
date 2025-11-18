
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
    console.warn("API_KEY environment variable not set. Using a mock function.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// Mock function for when API key is not available
const mockGenerateImage = async (): Promise<string> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const width = 1024;
            const height = 1024;
            // This is just a placeholder URL, won't actually fetch and convert.
            // In a real scenario, you'd fetch this and convert to base64 if needed.
            // For this project, we directly use a placeholder to avoid CORS issues and complexity.
            resolve(`https://picsum.photos/${width}/${height}`);
        }, 2000);
    });
}


export const generateImage = async (
    prompt: string,
    aspectRatio: "1:1" | "3:4" | "4:3" | "9:16" | "16:9" = "1:1",
    negativePrompt?: string,
    style?: string
): Promise<string> => {
    if (!API_KEY) {
        const mockUrl = await mockGenerateImage();
        // The mock returns a direct URL, not base64, so we handle it differently.
        return mockUrl;
    }

    try {
        const fullPrompt = `${prompt}${style ? `, in the style of ${style}` : ''}${negativePrompt ? `. Negative prompt: ${negativePrompt}` : ''}`;
        
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: fullPrompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/png',
                aspectRatio: aspectRatio,
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes = response.generatedImages[0].image.imageBytes;
            return `data:image/png;base64,${base64ImageBytes}`;
        } else {
            throw new Error("No image was generated.");
        }
    } catch (error) {
        console.error("Error generating image with Gemini API:", error);
        throw new Error("Failed to generate image. Please try again.");
    }
};
