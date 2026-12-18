export function Skeleton({ lines = 3, className = '' }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading content"
      className={`space-y-3 rounded-card border border-ink-200 bg-white p-6 shadow-soft ${className}`}
    >
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className={`h-4 rounded-pill bg-sand ${idx === 0 ? 'w-2/3' : idx === lines - 1 ? 'w-1/2' : 'w-full'}`}
        />
      ))}
    </div>
  );
}
