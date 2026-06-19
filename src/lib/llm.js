import Groq from 'groq-sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';

const MAX_HISTORY = 10;

/**
 * Genera una respuesta del LLM.
 * @param {{ systemPrompt: string, history: {role:string, content:string}[], userMessage: string }}
 * @returns {{ text: string, provider: string, tokensIn: number, tokensOut: number, latencyMs: number }}
 */
export async function generateReply({ systemPrompt, history, userMessage }) {
  const t0 = Date.now();
  const messages = buildMessages(systemPrompt, history.slice(-MAX_HISTORY), userMessage);

  try {
    const result = await callGroq(messages);
    return { ...result, latencyMs: Date.now() - t0 };
  } catch (err) {
    try {
      const result = await callGemini(systemPrompt, history.slice(-MAX_HISTORY), userMessage);
      return { ...result, latencyMs: Date.now() - t0 };
    } catch (geminiErr) {
      throw new Error(`Groq y Gemini fallaron: ${geminiErr.message}`);
    }
  }
}

function buildMessages(systemPrompt, history, userMessage) {
  return [
    { role: 'system', content: systemPrompt },
    ...history.map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content })),
    { role: 'user', content: userMessage },
  ];
}

async function callGroq(messages) {
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  const resp = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages,
    max_tokens: 512,
    temperature: 0.7,
  });
  const choice = resp.choices[0];
  return {
    text: choice.message.content.trim(),
    provider: 'groq',
    tokensIn: resp.usage?.prompt_tokens ?? 0,
    tokensOut: resp.usage?.completion_tokens ?? 0,
  };
}

async function callGemini(systemPrompt, history, userMessage) {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  const chatHistory = history.map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const chat = model.startChat({
    history: chatHistory,
    systemInstruction: systemPrompt,
  });

  const result = await chat.sendMessage(userMessage);
  const text = result.response.text().trim();

  return {
    text,
    provider: 'gemini',
    tokensIn: result.response.usageMetadata?.promptTokenCount ?? 0,
    tokensOut: result.response.usageMetadata?.candidatesTokenCount ?? 0,
  };
}
