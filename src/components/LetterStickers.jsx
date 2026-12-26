export const STICKER_CATALOG = [
  { id: 'ht', label: 'Heart' },
  { id: 'sf', label: 'Snowflake' },
  { id: 'sc', label: 'Tiny scarf' },
  { id: 'mn', label: 'Moon' },
  { id: 'su', label: 'Sun' },
  { id: 'pb', label: 'Pebble' },
  { id: 'st', label: 'Star' },
  { id: 'pw', label: 'Paw print' },
];

export const STICKER_SPOTS_META = [
  { id: 'tl', label: 'Top left' },
  { id: 'tc', label: 'Top edge' },
  { id: 'tr', label: 'Top right' },
  { id: 'bl', label: 'Bottom left' },
  { id: 'bc', label: 'Bottom edge' },
  { id: 'br', label: 'Bottom right' },
];

export function StickerGraphic({ id, size = 34, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle sticker white die-cut backing */}
      <circle cx="20" cy="20" r="18.5" fill="#ffffff" fillOpacity="0.92" stroke="#e4d9cf" strokeWidth="1" />
      {id === 'ht' && (
        <path
          d="M20 30.5C20 30.5 9.5 23.8 9.5 16.5C9.5 12.9 12.4 10.2 15.7 10.2C17.8 10.2 19.3 11.4 20 12.8C20.7 11.4 22.2 10.2 24.3 10.2C27.6 10.2 30.5 12.9 30.5 16.5C30.5 23.8 20 30.5 20 30.5Z"
          fill="#e27b9b"
          stroke="#b84d6f"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      )}
      {id === 'sf' && (
        <g stroke="#5b96d4" strokeWidth="2" strokeLinecap="round">
          <path d="M20 8V32M9.6 14L30.4 26M30.4 14L9.6 26" />
          <path d="M17.5 10.5L20 13L22.5 10.5M17.5 29.5L20 27L22.5 29.5M10.8 17.2L13.8 16.4L13 13.4M29.2 22.8L26.2 23.6L27 26.6M27 13.4L26.2 16.4L29.2 17.2M13 26.6L13.8 23.6L10.8 22.8" />
          <circle cx="20" cy="20" r="2.2" fill="#cde5fb" stroke="#5b96d4" strokeWidth="1.5" />
        </g>
      )}
      {id === 'sc' && (
        <g>
          <path
            d="M10 14C10 11.8 14.5 10.5 20 10.5C25.5 10.5 30 11.8 30 14V18.5C30 20.5 25.5 21.8 20 21.8C14.5 21.8 10 20.5 10 18.5V14Z"
            fill="#d97595"
            stroke="#a34866"
            strokeWidth="1.3"
          />
          <path
            d="M21 19H27.5L26 30.5C25.8 31.4 24.7 31.9 23.8 31.6L21.5 30.8C20.7 30.5 20.2 29.7 20.3 28.9L21 19Z"
            fill="#e58da8"
            stroke="#a34866"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path d="M13 16Q20 18.2 27 16" stroke="#fff6f8" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M21.8 25.2H26.4" stroke="#fff6f8" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}
      {id === 'mn' && (
        <g>
          <path
            d="M24.8 10.5C20.8 11.1 17.9 14.7 18.2 18.8C18.6 23.4 22.7 26.8 27.3 26.4C28.6 26.3 29.8 25.8 30.9 25.2C28.9 29 24.8 31.5 20.1 31.1C14.4 30.6 10 25.7 10.3 19.9C10.7 14 15.8 9.6 21.7 9.9C22.8 10 23.8 10.2 24.8 10.5Z"
            fill="#f7cf73"
            stroke="#c79532"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <circle cx="26.5" cy="15.5" r="1.4" fill="#c79532" />
        </g>
      )}
      {id === 'su' && (
        <g>
          <circle cx="20" cy="20" r="6.8" fill="#ffd269" stroke="#d49328" strokeWidth="1.4" />
          <g stroke="#d49328" strokeWidth="1.9" strokeLinecap="round">
            <path d="M20 7.5V10.5M20 29.5V32.5M7.5 20H10.5M29.5 20H32.5M11.2 11.2L13.3 13.3M26.7 26.7L28.8 28.8M28.8 11.2L26.7 13.3M13.3 26.7L11.2 28.8" />
          </g>
        </g>
      )}
      {id === 'pb' && (
        <g>
          <path
            d="M9 22.5C8.5 16.2 13.2 11.5 20.2 11.5C27.2 11.5 31.6 15.8 31 22C30.4 27.5 25.5 29.8 19.5 29.6C13.5 29.4 9.5 27.2 9 22.5Z"
            fill="#c7def5"
            stroke="#83a8cc"
            strokeWidth="1.4"
          />
          <ellipse cx="16.2" cy="16.5" rx="4.2" ry="1.8" transform="rotate(-18 16.2 16.5)" fill="#ffffff" fillOpacity="0.7" />
        </g>
      )}
      {id === 'st' && (
        <path
          d="M20 8.5L23.2 15.4L30.8 16.3L25.1 21.5L26.7 29L20 25.2L13.3 29L14.9 21.5L9.2 16.3L16.8 15.4L20 8.5Z"
          fill="#ffe074"
          stroke="#c9952a"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      )}
      {id === 'pw' && (
        <g fill="#a37a6f" stroke="#755249" strokeWidth="1.1">
          <path d="M13.5 24.5C13.5 21 16.4 18.6 20 18.6C23.6 18.6 26.5 21 26.5 24.5C26.5 27.2 24.1 29.2 20 29.2C15.9 29.2 13.5 27.2 13.5 24.5Z" />
          <ellipse cx="11.5" cy="17.2" rx="2.3" ry="3" transform="rotate(-18 11.5 17.2)" />
          <ellipse cx="16.8" cy="13.5" rx="2.3" ry="3.1" transform="rotate(-6 16.8 13.5)" />
          <ellipse cx="23.2" cy="13.5" rx="2.3" ry="3.1" transform="rotate(6 23.2 13.5)" />
          <ellipse cx="28.5" cy="17.2" rx="2.3" ry="3" transform="rotate(18 28.5 17.2)" />
        </g>
      )}
    </svg>
  );
}

export function PaperStickers({ stickers = [] }) {
  if (!stickers || stickers.length === 0) return null;
  return (
    <div className="paper-stickers-layer" aria-hidden="true">
      {stickers.map(([id, spot]) => (
        <span key={`${id}-${spot}`} className={`paper-sticker spot-${spot}`}>
          <StickerGraphic id={id} size={36} />
        </span>
      ))}
    </div>
  );
}
