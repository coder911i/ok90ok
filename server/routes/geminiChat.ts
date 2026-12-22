import type { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

export async function handleGeminiChat(req: Request, res: Response) {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      res.status(400).json({ success: false, error: 'Messages array required.' });
      return;
    }

    const systemInstruction =
      'You are AstroBot, an expert Vedic astrology, Rudraksha, gemstone, and spiritual guide for Astro Logical™ Solutions. Provide helpful, kind, accurate guidance on Rudraksha beads (like 5 Mukhi, Nepali origin), Gemstones (Pukhraj, Neelam, Manik), Pooja gear, Vastu, and Numerology in a polite and uplifting tone.';

    const inputHistory = messages.map((m: { role: string; content: string }) => ({
      type: m.role === 'user' ? ('user_input' as const) : ('model_output' as const),
      content: [{ type: 'text' as const, text: m.content }],
    }));

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: inputHistory,
      system_instruction: systemInstruction,
      store: false,
    });

    const reply = interaction.output_text?.trim() || 'Namaste! How may I assist your spiritual journey today?';
    res.json({ success: true, reply });
  } catch (err: any) {
    console.error('Gemini chat error:', err);
    res.status(500).json({
      success: false,
      error: err?.message || 'Failed to communicate with AI spiritual guide.',
    });
  }
}
