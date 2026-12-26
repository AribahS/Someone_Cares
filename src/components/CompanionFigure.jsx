import { useState } from 'react';
import { useOutfits } from '../context/OutfitContext';

/**
 * Refined Baby Penguin Brand Companion:
 * - Sunshine (soft powder-blue) & Moonlight (muted blush-pink)
 * - Subtle idle breathing and occasional blinking.
 */
export default function CompanionFigure({
  companion = 'sunshine',
  size = 64,
  mood = 'normal', // 'normal', 'hug'
  className = '',
  interactive = false,
  onPet = null,
  breathPhase = null,
  breathDuration = 4,
}) {
  const [isHugged, setIsHugged] = useState(false);
  const { outfit } = useOutfits();

  const compId = typeof companion === 'string' ? companion : companion?.id || 'sunshine';
  const isPink = compId === 'moonlight' || compId === 'pink';

  const handleTap = (e) => {
    if (!interactive) return;
    e.stopPropagation();
    setIsHugged(true);
    setTimeout(() => setIsHugged(false), 1000);
    if (onPet) onPet();
  };

  const containerWidth = size;
  const containerHeight = Math.round(size * 1.15);
  const isHug = mood === 'hug' || isHugged;

  const colors = isPink
    ? {
        main: '#E8B5C4',
        tuftAndFlippers: '#D999AD',
        facePatch: '#FFF9FB',
        belly: '#FFFFFF',
        feet: '#EAB376',
        beak: '#EAB376',
        beakLower: '#DF9B52',
        eyes: '#38254B',
        pupil: '#52366E',
        cheeks: '#E89EB5',
        shadow: '#C9B8C0',
      }
    : {
        main: '#9FC5EB',
        tuftAndFlippers: '#7DAEE0',
        facePatch: '#F7FBFF',
        belly: '#FFFFFF',
        feet: '#EAB376',
        beak: '#EAB376',
        beakLower: '#DF9B52',
        eyes: '#27325C',
        pupil: '#3B4B8C',
        cheeks: '#F0B6C8',
        shadow: '#B8C4D4',
      };

  return (
    <div
      style={{
        width: `${containerWidth}px`,
        height: `${containerHeight}px`,
        maxWidth: `${containerWidth}px`,
        maxHeight: `${containerHeight}px`,
        '--belly-duration': `${breathDuration}s`,
      }}
      onClick={handleTap}
      onKeyDown={(e) => {
        if (interactive && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleTap(e);
        }
      }}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? `${isPink ? 'Moonlight' : 'Sunshine'} companion` : undefined}
      className={`relative inline-flex items-center justify-center flex-shrink-0 select-none rounded-full ${
        interactive ? 'cursor-pointer' : ''
      } ${className}`}
    >
      <svg
        viewBox="0 0 200 230"
        preserveAspectRatio="xMidYMid meet"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible pointer-events-none"
        aria-hidden="true"
      >
        <ellipse cx="100" cy="222" rx="64" ry="7" fill={colors.shadow} opacity="0.22" />

        <g
          className={isHug ? 'peng-hug' : 'peng-breathe'}
          style={{ transformOrigin: '100px 216px', transformBox: 'view-box' }}
        >
          {/* Feet */}
          <ellipse cx="72" cy="216" rx="19" ry="8.5" fill={colors.feet} transform="rotate(-8 72 216)" />
          <ellipse cx="128" cy="216" rx="19" ry="8.5" fill={colors.feet} transform="rotate(8 128 216)" />

          {/* Flippers */}
          <path
            d="M 48 125 C 22 135, 12 165, 26 182 C 34 191, 52 178, 56 160 Z"
            fill={colors.tuftAndFlippers}
          />
          <path
            d="M 152 125 C 178 135, 188 165, 174 182 C 166 191, 148 178, 144 160 Z"
            fill={colors.tuftAndFlippers}
          />

          {/* Main Body */}
          <path
            d="M 100 24 C 42 24, 30 75, 30 135 C 30 195, 52 218, 100 218 C 148 218, 170 195, 170 135 C 170 75, 158 24, 100 24 Z"
            fill={colors.main}
          />

          {/* Head Tuft */}
          <path d="M 97 25 C 93 12, 101 4, 103 4 C 105 4, 109 13, 105 25 Z" fill={colors.tuftAndFlippers} />
          <path d="M 102 25 C 105 14, 114 8, 116 9 C 117 11, 115 18, 107 26 Z" fill={colors.tuftAndFlippers} />

          {/* Belly */}
          <g className={`peng-belly ${breathPhase ? `belly-${breathPhase.toLowerCase()}` : ''}`}>
            <path
              d="M 100 85 C 64 85, 48 115, 48 152 C 48 189, 66 210, 100 210 C 134 210, 152 189, 152 152 C 152 115, 136 85, 100 85 Z"
              fill={colors.belly}
            />
          </g>

          {/* Face Patch */}
          <ellipse cx="76" cy="88" rx="28" ry="30" fill={colors.facePatch} />
          <ellipse cx="124" cy="88" rx="28" ry="30" fill={colors.facePatch} />
          <ellipse cx="100" cy="100" rx="34" ry="24" fill={colors.facePatch} />

          {/* Cheeks */}
          <ellipse cx="60" cy="108" rx="12" ry="7" fill={colors.cheeks} opacity="0.48" />
          <ellipse cx="140" cy="108" rx="12" ry="7" fill={colors.cheeks} opacity="0.48" />

          {/* Eyes */}
          <g className="peng-blink">
            <ellipse cx="74" cy="85" rx="8" ry="10.5" fill={colors.eyes} />
            <ellipse cx="74" cy="87" rx="5.5" ry="7.5" fill={colors.pupil} />
            <circle cx="71.5" cy="80.5" r="3.4" fill="#FFFFFF" />

            <ellipse cx="126" cy="85" rx="8" ry="10.5" fill={colors.eyes} />
            <ellipse cx="126" cy="87" rx="5.5" ry="7.5" fill={colors.pupil} />
            <circle cx="123.5" cy="80.5" r="3.4" fill="#FFFFFF" />
          </g>

          {/* Beak */}
          <ellipse cx="100" cy="98" rx="13" ry="8.5" fill={colors.beak} />
          <path d="M 89 98 Q 100 109 111 98 Z" fill={colors.beakLower} />
        </g>
      </svg>
      {(outfit.birthdayHat || outfit.beanie || outfit.scarf || outfit.snowflakePin) && <svg
        viewBox="0 0 200 230" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg"
        className="peng-accessories" aria-hidden="true"
      >
        {outfit.scarf && <g className="peng-scarf">
          <path d="M57 128 Q100 143 143 128 L140 143 Q100 160 60 143 Z" fill={isPink?'#c85c82':'#5a9bd5'}/>
          <path d="M119 143 L137 143 L133 171 Q132 176 125 174 L117 171 Z" fill={isPink?'#c85c82':'#5a9bd5'}/>
          <path d="M64 135 Q100 148 137 135" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="3"/>
        </g>}
        {outfit.birthdayHat && <g className="peng-birthday-hat">
          <path d="M65 38 L100 0 L135 38 Q100 31 65 38Z" fill="#ffcf70" stroke="#a96f39" strokeWidth="3" strokeLinejoin="round"/>
          <path d="M72 31 Q100 26 128 31" fill="none" stroke="#ed8a99" strokeWidth="6"/>
          <circle cx="100" cy="2" r="7" fill="#fff2b3"/>
        </g>}
        {!outfit.birthdayHat && outfit.beanie && <g className="peng-beanie">
          <path d="M57 43 Q59 8 100 8 Q141 8 143 43 Q100 32 57 43Z" fill={isPink?'#c85c82':'#5a9bd5'} stroke="#fff" strokeOpacity=".75" strokeWidth="3"/>
          <path d="M57 39 Q100 31 143 39 L143 49 Q100 41 57 49Z" fill={isPink?'#e8a5bb':'#a5d0f0'}/>
          <circle cx="100" cy="7" r="7" fill="#fff2b3"/>
        </g>}
        {outfit.snowflakePin && <g className="peng-snowflake-pin" stroke="#fff" strokeWidth="3" strokeLinecap="round">
          <path d="M145 147v24 M134 153l22 13 M156 153l-22 13"/>
          <path d="M145 147l-3 4 M145 147l3 4 M145 171l-3-4 M145 171l3-4 M134 153l5 1 M134 153l1 5 M156 153l-5 1 M156 153l-1 5 M134 166l1-5 M134 166l5-1 M156 166l-5-1 M156 166l-1-5"/>
        </g>}
      </svg>}
      {breathPhase && <span className={`breath-rings breath-rings-${breathPhase.toLowerCase()}`} aria-hidden="true"/>}
    </div>
  );
}
