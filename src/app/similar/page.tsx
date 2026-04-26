"use client";

import { useState } from "react";

type Match = {
  github_number: number;
  title: string;
  url: string;
  state: string;
  category: string | null;
  priority: string | null;
  complexity: string | null;
  distance: number;
};

type SearchResponse =
  | { ok: true; model: string; matches: Match[] }
  | { ok: false; message: string };

const MAX_CHARS = 8000;

export default function SimilarSearchPage() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [model, setModel] = useState<string | null>(null);
  const [matches, setMatches] = useState<Match[] | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || loading) return;
    setLoading(true);
    setError(null);
    setMatches(null);
    setModel(null);
    try {
      const res = await fetch("/api/similar/search", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = (await res.json()) as SearchResponse;
      if (!data.ok) {
        setError(data.message);
        return;
      }
      setMatches(data.matches);
      setModel(data.model);
    } catch (err) {
      setError(err instanceof Error ? err.message : "request failed");
    } finally {
      setLoading(false);
    }
  }

  const overLimit = text.length > MAX_CHARS;

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-3xl font-bold">Find similar issues</h1>
        <p className="text-accentMuted mt-2">
          Paste a support ticket or crash snippet. We embed it and rank the 5 closest existing
          issues by cosine distance. The text is not stored.
        </p>
      </section>

      <form onSubmit={onSubmit} className="panel space-y-3" data-testid="similar-search-form">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste an error, ticket, or description…"
          rows={8}
          className="w-full bg-surface border border-border rounded p-3 text-sm font-mono"
          data-testid="similar-search-input"
        />
        <div className="flex items-center justify-between gap-3">
          <span className={`text-xs ${overLimit ? "text-red-500" : "text-accentMuted"}`}>
            {text.length.toLocaleString()} / {MAX_CHARS.toLocaleString()} chars
            {overLimit && " — will be truncated"}
          </span>
          <button
            type="submit"
            disabled={loading || !text.trim()}
            className="btn"
            data-testid="similar-search-submit"
          >
            {loading ? "Searching…" : "Search"}
          </button>
        </div>
      </form>

      {error && (
        <div className="panel border-red-500/40 text-red-500 text-sm" data-testid="similar-search-error">
          {error}
        </div>
      )}

      {matches && (
        <section className="space-y-3" data-testid="similar-search-results">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Top {matches.length} matches</h2>
            {model && <span className="text-xs text-accentMuted">embedded with {model}</span>}
          </div>
          {matches.length === 0 ? (
            <p className="panel text-accentMuted text-sm">
              No issues with embeddings yet. Run sync + classify first.
            </p>
          ) : (
            <ul className="space-y-2">
              {matches.map((m) => (
                <li key={m.github_number} className="panel">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-accentMuted text-sm">#{m.github_number}</span>
                    <a
                      href={m.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 no-underline text-foreground hover:text-accent font-medium"
                    >
                      {m.title}
                    </a>
                    {m.category && <span className={`chip chip-${m.category}`}>{m.category}</span>}
                    {m.priority && <span className={`chip chip-${m.priority}`}>{m.priority}</span>}
                    {m.complexity && <span className="chip">{m.complexity}</span>}
                    <span className="chip" title="cosine distance (lower = more similar)">
                      d={m.distance.toFixed(4)}
                    </span>
                    <span className="text-xs text-accentMuted">{m.state}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
