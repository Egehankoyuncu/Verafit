import { GoogleGenAI } from "@google/genai";
import { GEMINI_MODEL } from "../constants";

/**
 * Simulates the "Backend Architecture" described in the prompt.
 * In a real deployment, this code would reside in a Firebase Cloud Function.
 * It strictly adheres to the Gemini API guidelines.
 */
export const generateTryOnImage = async (
  personBase64: string,
  garmentBase64: string
): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey });

  // Clean base64 strings if they contain data URI prefixes
  const cleanPerson = personBase64.replace(/^data:image\/(png|jpeg|webp);base64,/, "");
  const cleanGarment = garmentBase64.replace(/^data:image\/(png|jpeg|webp);base64,/, "");

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: {
        parts: [
          {
            text: `You are an expert fashion visualizer. 
            Input 1: An image of a person.
            Input 2: An image of a garment.
            
            Task: Generate a hyper-realistic image of the person from Input 1 wearing the garment from Input 2.
            
            Strict Constraints:
            1. DO NOT modify the person's face, hair, body shape, or skin tone. Identity preservation is critical.
            2. DO NOT change the background.
            3. The garment must be naturally fitted to the person's pose (apply virtual warping).
            4. Preserve the texture, logos, and material properties of the garment.
            5. Handle lighting matches between the garment and the original scene.
            6. Output high resolution.
            `
          },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanPerson
            }
          },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanGarment
            }
          }
        ]
      },
      config: {
        // Nano Banana series (gemini-2.5-flash-image) does not support responseMimeType or schemas
        // We rely on the model returning an image part.
      }
    });

    // Parse response for image
    // The response may contain multiple parts, we need to find the image part.
    const candidates = response.candidates;
    if (!candidates || candidates.length === 0) {
      throw new Error("No candidates returned from Gemini.");
    }

    const parts = candidates[0].content.parts;
    let imageBase64 = "";

    for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
            imageBase64 = part.inlineData.data;
            break;
        }
    }

    if (!imageBase64) {
        // Fallback: sometimes the model might refuse and return text explaining why
        const textPart = parts.find(p => p.text);
        if (textPart) {
            console.warn("Model returned text instead of image:", textPart.text);
            throw new Error(`Generation failed: ${textPart.text}`);
        }
        throw new Error("No image data found in response.");
    }

    return `data:image/jpeg;base64,${imageBase64}`;

  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    throw new Error(error.message || "Failed to generate try-on image.");
  }
};