"use client";
import React, { useState, useEffect } from "react";
import { clsx } from "clsx";

type Session = {
  id: string;
  prompt: string;
  response: string;
  createdAt: string;
  model: string;
  systemMessage?: string;
};

export default function PracticePage() {
  const [prompt, setPrompt] = useState<string>("As a QA lead, explain why craft matters more than talent.");
  const [response, setResponse] = useState<string>("");
  const [model, setModel] = useState<string>(process.env.NEXT_PUBLIC_DEFAULT_MODEL || "");
  const [systemMessage, setSystemMessage] = useState<string>("You are a helpful, articulate prompt practice assistant. Be concise and insightful.");
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!model) setModel(process.env.NEXT_PUBLIC_DEFAULT_MODEL || "gpt-4o");
  }, [model]);

  const PRESETS: { title: string; prompt: string }[] = [
    { title: "Improve clarity", prompt: "Rewrite this prompt to be clearer and more specific: \n" },
    { title: "Make shorter", prompt: "Shorten the following text to under 60 words while preserving meaning: \n" },
    { title: "Explain like I'm 5", prompt: "Explain the following concept like I'm 5 years old: \n" },
    { title: "Critique prompt", prompt: "Provide constructive critique and improvement suggestions for this prompt: \n" }
  ];

  async function runPrompt() {
    if (!prompt.trim()) return;
    setLoading(true);
    setResponse("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, model, systemMessage })
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setResponse(data.text ?? "");
    } catch (e: unknown) {
      let msg = 'Unknown error';
      if (e instanceof Error) msg = e.message;
      setResponse(`Error: ${msg}`);
    } finally {
      setLoading(false);
    }
  }

  function saveSession() {
    const session: Session = {
      id: crypto.randomUUID(),
      prompt, response, model,
      systemMessage,
      createdAt: new Date().toISOString()
    };
    const existing = JSON.parse(localStorage.getItem("promptLabSessions") || "[]");
    existing.unshift(session);
    localStorage.setItem("promptLabSessions", JSON.stringify(existing));
    alert("Saved to history!");
  }

  async function copyResponse() {
    if (!response) return;
    try {
      await navigator.clipboard.writeText(response);
      alert("Response copied to clipboard");
    } catch (e) {
      console.error(e);
      alert("Unable to copy response");
    }
  }

  return (
    <section>
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Model</label>
        <input
          value={model}
          onChange={(e) => setModel(e.target.value)}
          className="w-full rounded border px-3 py-2"
          placeholder="gpt-4o"
        />
      </div>
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">System message (assistant persona)</label>
        <input
          value={systemMessage}
          onChange={(e) => setSystemMessage(e.target.value)}
          className="w-full rounded border px-3 py-2"
          placeholder="You are a helpful assistant..."
        />
      </div>
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Presets</label>
        <div className="flex gap-2 flex-wrap">
          {PRESETS.map(p => (
            <button key={p.title} onClick={() => setPrompt(p.prompt)} className="rounded bg-slate-200 px-3 py-1 text-sm">{p.title}</button>
          ))}
        </div>
      </div>
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Prompt</label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="w-full h-40 rounded border px-3 py-2"
          placeholder="Type your prompt..."
        />
      </div>
      <div className="flex gap-2 mb-6">
        <button
          onClick={runPrompt}
          disabled={loading}
          className={clsx("rounded bg-blue-600 px-4 py-2 text-white", loading && "opacity-60")}
        >
          {loading ? "Running..." : "Run Prompt"}
        </button>
        <button
          onClick={saveSession}
          disabled={!response}
          className={clsx("rounded bg-slate-800 px-4 py-2 text-white", !response && "opacity-60")}
        >
          Save Session
        </button>
        <button
          onClick={copyResponse}
          disabled={!response}
          className={clsx("rounded bg-green-600 px-4 py-2 text-white", !response && "opacity-60")}
        >
          Copy Response
        </button>
      </div>
      <div>
        <h3 className="text-xl font-semibold mb-2">Response</h3>
        <pre className="whitespace-pre-wrap bg-slate-50 border rounded p-4 min-h-[140px]">
          {response || "Result will appear here."}
        </pre>
      </div>
    </section>
  );
}
