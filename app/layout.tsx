import "../styles/globals.css";
import type { ReactNode } from "react";
import Link from 'next/link';

export const metadata = {
  title: "Prompt Lab",
  description: "A Next.js playground to practice prompt engineering",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <div className="container py-10">
          <header className="mb-8">
            <h1 className="text-3xl font-bold">🧪 Prompt Lab</h1>
            <p className="text-sm text-slate-600">Practice, iterate, and log your prompts.</p>
            <nav className="mt-4 flex gap-4 text-blue-600">
              <Link href="/" className="hover:underline">Home</Link>
              <Link href="/practice" className="hover:underline">Practice</Link>
              <Link href="/history" className="hover:underline">History</Link>
            </nav>
          </header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
