
import { GoogleGenAI, Type } from "@google/genai";
import { ShoppingItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const parseRawTextToList = async (text: string): Promise<Partial<ShoppingItem>[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `حول النص التالي إلى قائمة مشتريات منظمة بصيغة JSON. النص هو: "${text}"`,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are a shopping assistant. Parse the user's unstructured Arabic text into a list of items. Each item should have a 'name' (string), a 'price' (number, default 0 if not mentioned), and an 'emoji' (string) representing the item visually. Return an array of objects.",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "اسم المنتج" },
              price: { type: Type.NUMBER, description: "سعر المنتج التقريبي إن وجد" },
              emoji: { type: Type.STRING, description: "رمز تعبيري (emoji) مناسب للمنتج" }
            },
            required: ["name", "emoji"]
          }
        }
      }
    });

    const jsonStr = response.text;
    if (!jsonStr) return [];
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Gemini Error:", error);
    return [];
  }
};

export const suggestEmoji = async (itemName: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `ما هو الرمز التعبيري (emoji) الأنسب لهذا المنتج: "${itemName}"؟ رد بالرمز التعبيري فقط.`,
      config: {
        systemInstruction: "Return only a single emoji character. No text.",
      }
    });
    return response.text?.trim() || "🛒";
  } catch (error) {
    return "🛒";
  }
};
