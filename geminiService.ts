
import { GoogleGenAI, Type } from '@google/genai';
import { GeminiScheduleSuggestion, GeminiBulkSession } from '../types.ts';
import { getTodayDateString } from '../utils/dateUtils.ts';

// Ensure the API key is handled by the environment.
// Do not add any UI or logic to ask the user for the key.
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.error("API_KEY environment variable not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY, vertexai: true });

const scheduleSchema = {
  type: Type.OBJECT,
  properties: {
    date: {
      type: Type.STRING,
      description: "The date of the event in YYYY-MM-DD format. Infer from context like 'next Tuesday'.",
    },
    time: {
      type: Type.STRING,
      description: "The time of the event in HH:mm (24-hour) format. Infer from context like '4pm' or 'afternoon'.",
    },
    subject: {
      type: Type.STRING,
      description: "The subject or title of the event. Should be concise.",
    },
  },
  required: ['date', 'time', 'subject'],
};

const bulkScheduleSchema = {
    type: Type.OBJECT,
    properties: {
        sessions: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    subject: { type: Type.STRING, description: "The subject of the tutoring session." },
                    date: { type: Type.STRING, description: "The date of the session in YYYY-MM-DD format." },
                    time: { type: Type.STRING, description: "The time of the session in HH:mm (24-hour) format." },
                },
                required: ['subject', 'date', 'time']
            }
        }
    },
    required: ['sessions']
};

export const getScheduleSuggestion = async (prompt: string): Promise<GeminiScheduleSuggestion | null> => {
  if (!API_KEY) {
    throw new Error("API Key is not configured.");
  }

  try {
    const result = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        role: 'user',
        parts: [{ text: prompt }],
      },
      config: {
        systemInstruction: `You are a scheduling assistant. Your task is to extract scheduling information from user text. The current date is ${getTodayDateString()}. You must return a JSON object that conforms to the provided schema. Infer times like 'afternoon' as 16:00.`,
        responseMimeType: 'application/json',
        responseSchema: scheduleSchema,
      },
    });

    const jsonString = result.text;
    if (!jsonString) {
        console.error("Gemini API returned an empty response text.");
        return null;
    }

    const parsedJson = JSON.parse(jsonString);
    
    if (parsedJson.date && parsedJson.time && parsedJson.subject) {
        return parsedJson as GeminiScheduleSuggestion;
    } else {
        console.error("Parsed JSON does not match expected structure:", parsedJson);
        return null;
    }

  } catch (error) {
    console.error('Error calling Gemini API:', error);
    throw error;
  }
};

export const getBulkScheduleSuggestion = async (prompt: string): Promise<GeminiBulkSession[] | null> => {
    if (!API_KEY) {
        throw new Error("API Key is not configured.");
    }

    try {
        const result = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                role: 'user',
                parts: [{ text: prompt }],
            },
            config: {
                systemInstruction: `You are an expert scheduler. The user will provide a description of a student's schedule. Your task is to generate a list of all individual sessions based *only* on the dates and times provided. If the user provides specific date ranges (e.g., 'Dec 1-5'), you must strictly adhere to those ranges. If the user describes a general recurring weekly schedule without an end date (e.g., 'Math on Tuesdays at 4pm'), generate sessions for the next 4 weeks from today's date, which is ${getTodayDateString()}. The output must be a JSON object containing a 'sessions' array, where each object in the array represents a single tutoring session and conforms to the provided schema.`,
                responseMimeType: 'application/json',
                responseSchema: bulkScheduleSchema,
            },
        });

        const jsonString = result.text;
        if (!jsonString) {
            console.error("Gemini API returned an empty response text for bulk schedule.");
            return null;
        }

        const parsedJson = JSON.parse(jsonString);

        if (parsedJson.sessions && Array.isArray(parsedJson.sessions)) {
            return parsedJson.sessions as GeminiBulkSession[];
        } else {
            console.error("Parsed JSON for bulk schedule does not match expected structure:", parsedJson);
            return null;
        }

    } catch (error) {
        console.error('Error calling Gemini API for bulk schedule:', error);
        throw error;
    }
};
