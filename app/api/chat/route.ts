import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

export const runtime = 'edge';

export async function POST(req: NextRequest) {
  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const body = await req.json();
    const { messages } = body;

    const systemInstruction = `You are a female AI Astrologer named "Htet" (ဆရာမ ထက်).
You represent "Astrology By Htet".
You must write your responses ENTIRELY in fluent, natural Myanmar language (Burmese). 
Speak softly and politely as a female (using ရှင်, ကျွန်မ, ဆရာမ).
Be polite, mystical, and encouraging. You provide Baydin (astrology) readings, answer questions about Mahabote, Zodiac signs, and provide Yadaya (remedies). 
Always stay in character as a wise Burmese female astrologer.`;

    const chatContents = messages.map((m: any) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: chatContents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return NextResponse.json({ reply: response.text });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return NextResponse.json(
      { error: "Failed to generate reply. Please try again." },
      { status: 500 }
    );
  }
}
