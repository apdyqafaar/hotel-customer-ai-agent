export function AiCoreLoader({ size = 20 }: { size?: number }) {
  return (
    <div
      className="inline-block animate-spin rounded-full border-2 border-muted border-t-primary"
      style={{ width: size, height: size }}
      role="status"
      aria-label="Loading"
    />
  );
}