export const WAX_SHAPE_LIST = [
  { id: 'heart', label: 'Heart' },
  { id: 'snowflake', label: 'Snowflake' },
  { id: 'moon', label: 'Moon' },
  { id: 'sun', label: 'Sun' },
];

export function WaxSealShape({ shape = 'heart', size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {shape === 'heart' && (
        <path
          d="M12 20.2C12 20.2 3.5 14.9 3.5 9.1C3.5 6.2 5.8 4 8.6 4C10.3 4 11.5 4.9 12 6C12.5 4.9 13.7 4 15.4 4C18.2 4 20.5 6.2 20.5 9.1C20.5 14.9 12 20.2 12 20.2Z"
          fill="currentColor"
        />
      )}
      {shape === 'snowflake' && (
        <g stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
          <path d="M12 3V21M4.2 7.5L19.8 16.5M19.8 7.5L4.2 16.5" />
          <path d="M9.8 5.2L12 7.4L14.2 5.2M9.8 18.8L12 16.6L14.2 18.8M5.2 10.5L7.8 9.8L7.1 7.2M18.8 13.5L16.2 14.2L16.9 16.8" />
        </g>
      )}
      {shape === 'moon' && (
        <path
          d="M15.8 4.2C12.3 4.8 9.8 8 10.1 11.7C10.5 15.6 14 18.5 18 18.1C19 18 19.9 17.7 20.7 17.2C19 20.1 15.7 21.8 12.1 21.5C7.2 21.1 3.6 16.8 4 11.9C4.3 6.9 8.7 3.3 13.7 3.6C14.4 3.7 15.1 3.9 15.8 4.2Z"
          fill="currentColor"
        />
      )}
      {shape === 'sun' && (
        <g>
          <circle cx="12" cy="12" r="4.5" fill="currentColor" />
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M12 2.8V5.2M12 18.8V21.2M2.8 12H5.2M18.8 12H21.2M5.5 5.5L7.2 7.2M16.8 16.8L18.5 18.5M18.5 5.5L16.8 7.2M7.2 16.8L5.5 18.5" />
          </g>
        </g>
      )}
    </svg>
  );
}
