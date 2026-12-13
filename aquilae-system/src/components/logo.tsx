export function Logo({ tone = "light" }: { tone?: "light" | "dark" }) {
  const text = tone === "light" ? "text-paper" : "text-ink";
  return (
    <span className={`inline-flex items-center gap-2.5 ${text}`}>
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
        <path d="M13 2 24 23H17.6L13 13.6 8.4 23H2L13 2Z" stroke="#B58B43" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="13" cy="19" r="1.7" fill="#EACB89" />
      </svg>
      <span className="font-display text-2xl leading-none tracking-wide">Aquilae</span>
    </span>
  );
}
