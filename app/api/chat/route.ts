import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";

export const runtime = "nodejs";

const bodySchema = z.object({
  prompt: z.string().min(1),
  model: z.string().optional()
});

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const { prompt, model } = bodySchema.parse(json);

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Missing OPENAI_API_KEY" }, { status: 500 });
    }

    const client = new OpenAI({ apiKey });
    const modelName = model || process.env.OPENAI_MODEL || "gpt-4o";

    const completion = await client.chat.completions.create({
      model: modelName,
      messages: [
        { role: "system", content: "You are a helpful, articulate prompt practice assistant. Be concise and insightful." },
        { role: "user", content: prompt }
      ],
      temperature: 0.7
    });

    const text = completion.choices?.[0]?.message?.content ?? "";
    return NextResponse.json({ text }, { status: 200 });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err.message || "Unknown error" }, { status: 400 });
  }
}
