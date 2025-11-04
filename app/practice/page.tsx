"use client";
import { useState, useEffect } from "react";
import { clsx } from "clsx";

type Session = {
  id: string;
  prompt: string;
  response: string;
  createdAt: string;
  model: string;
};

export default function PracticePage() {
  const [prompt, setPrompt] = useState<string>("As a QA lead, explain why craft matters more than talent.");
  const [response, setResponse] = useState<string>("");
  const [model, setModel] = useState<string>(process.env.NEXT_PUBLIC_DEFAULT_MODEL || "");
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!model) setModel(process.env.NEXT_PUBLIC_DEFAULT_MODEL || "gpt-4o");
  }, [model]);

  async function runPrompt() {
    if (!prompt.trim()) return;
    setLoading(true);
    setResponse("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, model })
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setResponse(data.text ?? "");
    } catch (e: any) {
      setResponse(`Error: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }

  function saveSession() {
    const session: Session = {
      id: crypto.randomUUID(),
      prompt, response, model,
      createdAt: new Date().toISOString()
    };
    const existing = JSON.parse(localStorage.getItem("promptLabSessions") || "[]");
    existing.unshift(session);
    localStorage.setItem("promptLabSessions", JSON.stringify(existing));
    alert("Saved to history!");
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
