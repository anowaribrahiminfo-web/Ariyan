
import { GoogleGenAI, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const identifyObject = async (base64Image: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image,
            },
          },
          {
            text: `You are a friendly and joyful AI tutor for a kid named Ariyan. 
            Identify the main object in this image.
            
            Strict Guidelines:
            1. Tell the name of the object in a fun way in Bengali (e.g., 'Wow Ariyan, eta ekta Lal Apple!').
            2. Keep the description very short (maximum 1-2 sentences) so it's easy for a kid to understand.
            3. Use emojis in your text responses.
            4. Tone: encouraging, warm, and simple.`
          },
        ],
      },
    });

    return response.text || "Oops Ariyan, ami eta chinte parchi na. Arekbar dekhao! 🍎";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Ariyan, amar ektu somossya hochche. Tumi ki arekbar chesta korbe? 🌟";
  }
};

export const getSpeech = async (text: string): Promise<string | undefined> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Say cheerfully in Bengali: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, // 'Kore' sounds warm/friendly
          },
        },
      },
    });

    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  } catch (error) {
    console.error("TTS Error:", error);
    return undefined;
  }
};
