import { GoogleGenAI, Type } from "@google/genai";
import { Task, Note } from '../types';

// Initialize Gemini client only when needed to ensure API key availability
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables.");
  }
  return new GoogleGenAI({ apiKey });
};

export const suggestTasksFromNotes = async (notes: Note[]): Promise<string[]> => {
  try {
    const ai = getAiClient();
    const notesText = notes
      .filter(n => !n.isDeleted)
      .map(n => `- ${n.title}: ${n.content}`)
      .join('\n');

    const prompt = `Based on the following notes, suggest 3-5 actionable tasks. Return only the task descriptions as a JSON array of strings.
    
    Notes:
    ${notesText}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text) as string[];
  } catch (error) {
    console.error("Gemini Task Suggestion Error:", error);
    return [];
  }
};

export const summarizeDay = async (tasks: Task[], notes: Note[]): Promise<string> => {
  try {
    const ai = getAiClient();
    const completedTasks = tasks.filter(t => t.isCompleted && !t.isDeleted).map(t => t.content).join(', ');
    const pendingTasks = tasks.filter(t => !t.isCompleted && !t.isDeleted).map(t => t.content).join(', ');
    const recentNotes = notes.filter(n => !n.isDeleted).slice(0, 5).map(n => n.title).join(', ');

    const prompt = `Provide a concise, motivating daily briefing (max 2 sentences).
    Completed: ${completedTasks || 'None'}.
    Pending: ${pendingTasks || 'None'}.
    Recent thoughts: ${recentNotes || 'None'}.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Ready to conquer the day?";
  } catch (error) {
    console.error("Gemini Summary Error:", error);
    return "Your daily briefing is currently unavailable.";
  }
};