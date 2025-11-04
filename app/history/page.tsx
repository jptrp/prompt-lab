"use client";
import { useEffect, useState } from "react";

type Session = {
  id: string;
  prompt: string;
  response: string;
  createdAt: string;
  model: string;
  systemMessage?: string;
};

export default function HistoryPage() {
  const [sessions, setSessions] = useState<Session[]>([]);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("promptLabSessions") || "[]");
    setSessions(data);
  }, []);

  function remove(id: string) {
    const next = sessions.filter(s => s.id !== id);
    setSessions(next);
    localStorage.setItem("promptLabSessions", JSON.stringify(next));
  }

  return (
    <section>
      <h2 className="text-2xl font-bold mb-4">History</h2>
      {sessions.length === 0 && <p>No saved sessions yet.</p>}
      <ul className="space-y-4">
        {sessions.map(s => (
          <li key={s.id} className="border rounded p-4 bg-white">
            <div className="text-sm text-slate-600 mb-2">
              {new Date(s.createdAt).toLocaleString()} • {s.model}
              {s.systemMessage && (
                <span className="ml-2">• <em className="text-xs">persona</em></span>
              )}
            </div>
            {s.systemMessage && (
              <details className="mb-2">
                <summary className="cursor-pointer font-semibold">System message (persona)</summary>
                <pre className="whitespace-pre-wrap bg-slate-50 border rounded p-3 mt-2">{s.systemMessage}</pre>
              </details>
            )}
            <details className="mb-2">
              <summary className="cursor-pointer font-semibold">Prompt</summary>
              <pre className="whitespace-pre-wrap bg-slate-50 border rounded p-3 mt-2">{s.prompt}</pre>
            </details>
            <details>
              <summary className="cursor-pointer font-semibold">Response</summary>
              <pre className="whitespace-pre-wrap bg-slate-50 border rounded p-3 mt-2">{s.response}</pre>
            </details>
            <div className="mt-3">
              <button onClick={() => remove(s.id)} className="rounded bg-red-600 text-white px-3 py-1">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
