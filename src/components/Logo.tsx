/** "duy" in one weight of line. The tail of the y is the site's path, and it ends at the blue dot. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 182 126" fill="none" stroke="currentColor" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M52 58A21 21 0 1 0 52 60M52 12V81M72 39V61A19 19 0 0 0 110 61V39V81M130 39V61A19 19 0 0 0 168 61" />
      <path className="logo-line" pathLength={1} d="M168 39V92A21 21 0 0 1 147 113H34" />
      <circle className="logo-dot" cx="14" cy="113" r="8.5" fill="#0A66FF" stroke="none" />
    </svg>
  );
}
