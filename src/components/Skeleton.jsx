export function Skeleton({ lines = 3 }) {
  return (
    <div className="skeleton-stack" aria-label="Loading">
      {Array.from({ length: lines }).map((_, index) => (
        <span key={index} className="skeleton-line" style={{ width: `${92 - index * 14}%` }} />
      ))}
    </div>
  )
}
