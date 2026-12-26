export default function PostcardArt({ art = 'heart', companion = 'sunshine', className = '' }) {
  const isPink = companion === 'moonlight' || companion === 'pink';
  const body = isPink ? '#E8B5C4' : '#9FC5EB';
  const flipper = isPink ? '#D999AD' : '#7DAEE0';
  const patch = isPink ? '#FFF9FB' : '#F7FBFF';
  const eyes = isPink ? '#38254B' : '#27325C';
  const cheeks = '#F0B2C6';

  const bgByArt = {
    heart: { sky: '#FBEFF3', ground: '#F4DEE6' },
    snowflake: { sky: '#ECF5FD', ground: '#DCEBFB' },
    scarf: { sky: '#F5EFFB', ground: '#E7DDF6' },
    asleep: { sky: '#243154', ground: '#32426E', dark: true },
    waving: { sky: '#FFF8E8', ground: '#F6E8C8' },
    pebble: { sky: '#EDF7F2', ground: '#D7EDE2' },
  }[art] || { sky: '#ECF5FD', ground: '#DCEBFB' };

  return (
    <svg
      viewBox="0 0 280 184"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Background scene */}
      <rect width="280" height="184" rx="14" fill={bgByArt.sky} />
      <path d="M0 142 Q140 128 280 142 L280 184 L0 184 Z" fill={bgByArt.ground} />

      {/* Art-specific backdrop props */}
      {art === 'asleep' && (
        <g>
          <circle cx="52" cy="36" r="14" fill="#FFE69A" />
          <circle cx="58" cy="33" r="12" fill={bgByArt.sky} />
          <circle cx="220" cy="34" r="2.2" fill="#FFF7D6" />
          <circle cx="242" cy="54" r="1.6" fill="#FFF7D6" />
          <circle cx="195" cy="24" r="1.5" fill="#FFF7D6" />
          <circle cx="96" cy="46" r="1.8" fill="#FFF7D6" />
        </g>
      )}
      {art === 'snowflake' && (
        <g stroke="#8FBBE5" strokeWidth="1.8" strokeLinecap="round" opacity="0.85">
          <path d="M56 32V48M49 36L63 44M63 36L49 44" />
          <path d="M222 44V60M215 48L229 56M229 48L215 56" />
          <circle cx="88" cy="70" r="2.5" fill="#ffffff" stroke="none" />
          <circle cx="198" cy="28" r="3" fill="#ffffff" stroke="none" />
          <circle cx="42" cy="86" r="2" fill="#ffffff" stroke="none" />
        </g>
      )}
      {art === 'waving' && (
        <g>
          <circle cx="228" cy="38" r="16" fill="#FFE082" opacity="0.85" />
          <circle cx="62" cy="40" r="12" fill="#ffffff" opacity="0.8" />
          <circle cx="76" cy="42" r="10" fill="#ffffff" opacity="0.8" />
        </g>
      )}

      {/* Penguin shadow */}
      <ellipse cx="140" cy="158" rx="42" ry="6" fill={bgByArt.dark ? '#17203A' : '#8BA1BA'} opacity="0.28" />

      {/* Penguin character */}
      <g transform="translate(80, 26) scale(0.6)">
        {/* Feet */}
        <ellipse cx="72" cy="215" rx="18" ry="8" fill="#EAB376" />
        <ellipse cx="128" cy="215" rx="18" ry="8" fill="#EAB376" />

        {/* Left flipper */}
        {art === 'waving' ? (
          <path d="M 48 134 C 12 104, 4 68, 22 60 C 35 55, 48 86, 56 118 Z" fill={flipper} />
        ) : (
          <path d="M 48 125 C 22 135, 14 166, 28 182 C 36 190, 52 178, 56 160 Z" fill={flipper} />
        )}

        {/* Right flipper */}
        {art === 'snowflake' ? (
          <path d="M 152 132 C 184 114, 196 86, 180 78 C 166 72, 154 96, 146 122 Z" fill={flipper} />
        ) : (
          <path d="M 152 125 C 178 135, 186 166, 172 182 C 164 190, 148 178, 144 160 Z" fill={flipper} />
        )}

        {/* Main Body */}
        <path
          d="M 100 24 C 42 24, 30 75, 30 135 C 30 195, 52 218, 100 218 C 148 218, 170 195, 170 135 C 170 75, 158 24, 100 24 Z"
          fill={body}
        />

        {/* Head Tuft */}
        <path d="M 97 25 C 93 12, 101 4, 103 4 C 105 4, 109 13, 105 25 Z" fill={flipper} />
        <path d="M 102 25 C 105 14, 114 8, 116 9 C 117 11, 115 18, 107 26 Z" fill={flipper} />

        {/* Belly */}
        <path
          d="M 100 85 C 64 85, 48 115, 48 152 C 48 189, 66 210, 100 210 C 134 210, 152 189, 152 152 C 152 115, 136 85, 100 85 Z"
          fill="#FFFFFF"
        />

        {/* Face Patch */}
        <ellipse cx="76" cy="88" rx="28" ry="30" fill={patch} />
        <ellipse cx="124" cy="88" rx="28" ry="30" fill={patch} />
        <ellipse cx="100" cy="100" rx="34" ry="24" fill={patch} />

        {/* Cheeks */}
        <ellipse cx="60" cy="108" rx="12" ry="7" fill={cheeks} opacity="0.52" />
        <ellipse cx="140" cy="108" rx="12" ry="7" fill={cheeks} opacity="0.52" />

        {/* Eyes */}
        {art === 'asleep' ? (
          <g stroke={eyes} strokeWidth="4.2" strokeLinecap="round" fill="none">
            <path d="M 65 86 Q 74 93 83 86" />
            <path d="M 117 86 Q 126 93 135 86" />
          </g>
        ) : (
          <g>
            <ellipse cx="74" cy="85" rx="8" ry="10.5" fill={eyes} />
            <circle cx="71.5" cy="80.5" r="3.4" fill="#FFFFFF" />
            <ellipse cx="126" cy="85" rx="8" ry="10.5" fill={eyes} />
            <circle cx="123.5" cy="80.5" r="3.4" fill="#FFFFFF" />
          </g>
        )}

        {/* Beak */}
        <ellipse cx="100" cy="98" rx="13" ry="8.5" fill="#EAB376" />
        <path d="M 89 98 Q 100 109 111 98 Z" fill="#DF9B52" />

        {/* Scene Props on Penguin */}
        {art === 'heart' && (
          <path
            d="M100 180 C100 180 68 160 68 139 C68 128 77 120 87 120 C93 120 98 124 100 129 C102 124 107 120 113 120 C123 120 132 128 132 139 C132 160 100 180 100 180Z"
            fill="#E36E93"
            stroke="#B6496C"
            strokeWidth="3"
          />
        )}

        {art === 'scarf' && (
          <g>
            <path d="M55 126 Q100 144 145 126 L142 145 Q100 164 58 145 Z" fill="#D57396" />
            <path d="M119 144 L139 144 L134 182 Q132 187 125 185 L117 181 Z" fill="#E287A7" />
            <path d="M62 135 Q100 150 138 135" fill="none" stroke="#FFF9FB" strokeWidth="4" strokeLinecap="round" />
            <path d="M122 165 H135" stroke="#FFF9FB" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}

        {art === 'pebble' && (
          <g transform="translate(65, 134)">
            <path d="M8 22 C7 10, 20 3, 36 4 C53 5, 63 13, 61 23 C59 33, 47 36, 34 36 C21 36, 9 31, 8 22Z" fill="#9DC4EA" stroke="#6B98C4" strokeWidth="2.5" />
            <ellipse cx="26" cy="12" rx="9" ry="3.5" transform="rotate(-14 26 12)" fill="#FFFFFF" opacity="0.68" />
          </g>
        )}

        {art === 'asleep' && (
          <g>
            <path d="M35 150 Q100 132 165 150 L172 214 Q100 226 28 214 Z" fill="#9BB6DE" opacity="0.92" />
            <path d="M35 150 Q100 132 165 150" fill="none" stroke="#FFF8EA" strokeWidth="5" strokeLinecap="round" />
          </g>
        )}

        {art === 'snowflake' && (
          <g transform="translate(174, 52)" stroke="#5A96D3" strokeWidth="3.5" strokeLinecap="round">
            <path d="M12 0V24M2 6L22 18M22 6L2 18" />
          </g>
        )}
      </g>
    </svg>
  );
}
