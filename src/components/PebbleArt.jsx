import { getPebblePalette } from '../utils/letterLink';

export default function PebbleArt({ color = 'sky', word = '', size = 112, className = '' }) {
  const palette = getPebblePalette(color);
  const height = Math.round(size * 0.72);

  return (
    <div
      className={`pebble-art ${className}`}
      style={{ width: `${size}px`, height: `${height}px` }}
    >
      <svg
        viewBox="0 0 140 100"
        width={size}
        height={height}
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <ellipse cx="70" cy="89" rx="50" ry="7" fill={palette.edge} opacity="0.28" />
        <path
          d="M 14 55 C 12 28, 36 12, 72 13 C 109 14, 128 31, 125 56 C 122 81, 96 87, 68 87 C 39 87, 16 78, 14 55 Z"
          fill={palette.edge}
          transform="translate(0, 4)"
        />
        <path
          d="M 14 53 C 12 26, 36 10, 72 11 C 109 12, 128 29, 125 54 C 122 79, 96 85, 68 85 C 39 85, 16 76, 14 53 Z"
          fill={palette.fill}
        />
        <ellipse
          cx="49"
          cy="28"
          rx="18"
          ry="7"
          transform="rotate(-14 49 28)"
          fill={palette.highlight}
          opacity="0.72"
        />
      </svg>
      {word && (
        <span className="pebble-art-word" style={{ color: palette.ink }}>
          {word}
        </span>
      )}
    </div>
  );
}
