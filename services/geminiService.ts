import { GoogleGenAI, LiveServerMessage, Modality, Type } from "@google/genai";
import type { CallFeedback, Personality } from '../types';
import { multilingualPreamble } from '../constants';

// NOTE: This will be populated by the environment
const API_KEY = process.env.API_KEY || "";

// --- Audio Utility Functions ---
export function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

function encode(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function createPcmBlob(data: Float32Array): { data: string, mimeType: string } {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}

// --- Gemini API Service ---

export const generatePersonalityFromIdea = async (idea: string): Promise<Omit<Personality, 'id'> | null> => {
    if (!API_KEY) {
        console.error("API_KEY is not set.");
        // Return mock data for development without an API key
        await new Promise(res => setTimeout(res, 1500)); // simulate network delay
        return {
            name: "Mocked: " + idea,
            description: "This is a mocked description for your idea. Provide an API key for real generation.",
            systemPrompt: multilingualPreamble + " This is a mocked system prompt. The AI will act based on your idea: " + idea,
        };
    }
    const ai = new GoogleGenAI({ apiKey: API_KEY });

    const prompt = `
        Based on the user's core idea, generate a complete AI persona for a voice conversation practice app.
        The user's idea is: "${idea}"

        Generate a JSON object with the following fields:
        - "name": A short, catchy, and descriptive name for the persona (e.g., "Angry Client", "Tough Boss").
        - "description": A concise, one-sentence description of the practice scenario for the user to see in a list. (e.g., "Practice handling difficult customer complaints and de-escalating tension.").
        - "systemPrompt": A detailed set of instructions for the AI voice model. This is the most critical part. It must be comprehensive and guide the AI to sound perfectly human. It MUST start with the following critical instruction block, exactly as written: "${multilingualPreamble}". After that, create a detailed persona based on the user's idea. Include specifics on tone of voice, speaking style (e.g., pauses, fillers like 'uhm', 'you know'), emotional state, and the goal of the conversation. Give the AI a clear role and objective.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        name: { type: Type.STRING },
                        description: { type: Type.STRING },
                        systemPrompt: { type: Type.STRING },
                    },
                    required: ['name', 'description', 'systemPrompt'],
                },
            },
        });

        const parsed = JSON.parse(response.text);
        
        if (parsed.name && parsed.description && parsed.systemPrompt) {
            return parsed;
        } else {
            console.error("Generated personality is missing required fields:", parsed);
            return null;
        }

    } catch (error) {
        console.error("Error generating personality:", error instanceof Error ? error.message : String(error));
        return null;
    }
};


export const getAiCallFeedback = async (transcript: string): Promise<CallFeedback | null> => {
  if (!API_KEY) {
    console.error("API_KEY is not set.");
    // Return mock data if API key is not available
    return {
      confidence: Math.floor(Math.random() * 3) + 5, // Scores are now harder
      clarity: Math.floor(Math.random() * 3) + 5,
      emotionalStability: Math.floor(Math.random() * 2) + 5,
      summary: "This is a sample analysis. You stayed calm under pressure, but your tone rose slightly when challenged. Try to pause more between thoughts. With a valid API key, this would be a real AI-generated summary.",
      strengths: ["Good pacing", "Calm demeanor", "Clear questions"],
    };
  }
  const ai = new GoogleGenAI({ apiKey: API_KEY });

  const prompt = `
    You are a world-class, critical, but fair communication coach. Analyze the following conversation transcript.
    Your scoring must be rigorous. Do not be overly generous.
    - A score of 10/10 is reserved for flawless, world-class performances that are exceptionally persuasive, clear, and emotionally intelligent. This is incredibly rare.
    - A score of 8-9 represents a very strong, professional-level performance with only minor flaws. This should be difficult to achieve.
    - A score of 5-7 represents an average to good performance with clear areas for improvement. Most users will fall in this range.
    - A score below 5 indicates significant issues that need to be addressed.
    
    Transcript:
    ---
    ${transcript}
    ---
    
    Based on the user's parts of the conversation, provide the following metrics in the specified JSON format. Be strict.
    - confidence: Score from 0-10. Did they sound hesitant, use filler words, or speak with conviction?
    - clarity: Score from 0-10. Were their points logical, concise, and easy to understand? Did they ramble?
    - emotionalStability: Score from 0-10. How well did they manage their tone and emotions, especially under pressure? Did they get defensive or flustered?
    - summary: A short, constructive paragraph (2-3 sentences) summarizing their performance and giving one key, actionable suggestion for improvement based on the STRICT scoring.
    - strengths: An array of 2-3 short strings (2-4 words each) highlighting the user's top strengths in the call.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            confidence: { type: Type.NUMBER },
            clarity: { type: Type.NUMBER },
            emotionalStability: { type: Type.NUMBER },
            summary: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
        },
      },
    });

    const parsed = JSON.parse(response.text);

    // Validate the parsed object to ensure it conforms to the CallFeedback interface
    const feedback: CallFeedback = {
      confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0,
      clarity: typeof parsed.clarity === 'number' ? parsed.clarity : 0,
      emotionalStability: typeof parsed.emotionalStability === 'number' ? parsed.emotionalStability : 0,
      summary: typeof parsed.summary === 'string' ? parsed.summary : "Analysis summary was not provided.",
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths.filter(s => typeof s === 'string') : [],
    };
    
    return feedback;
  } catch (error) {
    console.error("Error getting call feedback:", error instanceof Error ? error.message : String(error));
    return null;
  }
};