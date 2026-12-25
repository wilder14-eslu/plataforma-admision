/** Un círculo de la cartilla de respuestas, marcado con las dos cumbres del Huascarán. */
export function Mark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs><clipPath id="mk"><circle cx="24" cy="24" r="22" /></clipPath></defs>
      <circle cx="24" cy="24" r="22" fill="#ffc629" />
      <g clipPath="url(#mk)"><path d="M-2 48 15 19l6 8.5L31 10l19 32v8H-2z" fill="#0b4555" /><path d="m15 19 6 8.5L31 10l8.6 14.5-4.4-1.2-3.6 4.2-4.2-4-4.6 7.2-3.4-3.4-3.8 2.4-3.4-3.2z" fill="#fff" /></g>
      <circle cx="24" cy="24" r="22" fill="none" stroke="#fff" strokeWidth="2.5" />
    </svg>
  );
}
