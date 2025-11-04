export default function HomePage() {
  return (
    <section className="prose prose-slate max-w-none">
      <h2>Welcome</h2>
      <p>
        This lab is wired to the OpenAI API. Head to <a href="/practice">Practice</a> to run prompts,
        then view them later in <a href="/history">History</a>.
      </p>
      <h3>Setup</h3>
      <ol>
        <li>Copy <code>.env.local.example</code> to <code>.env.local</code>.</li>
        <li>Set <code>OPENAI_API_KEY</code> and desired <code>OPENAI_MODEL</code>.</li>
        <li><code>npm install</code> and <code>npm run dev</code>.</li>
      </ol>
    </section>
  );
}
