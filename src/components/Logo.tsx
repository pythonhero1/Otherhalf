/** Two halves that don't quite line up, yet. */
export function Mark({ size = 28, color = "currentColor" }: { size?: number; color?: string }) { return <svg width={size} height={size} viewBox="0 0 40 40" fill={color} aria-hidden><path d="M4 19a14 14 0 0 1 28 0Z" /><path d="M8 21a14 14 0 0 0 28 0Z" /></svg>; }
