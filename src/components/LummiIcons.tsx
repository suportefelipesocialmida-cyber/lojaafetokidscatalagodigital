import React from 'react';

const AFETO_LOGO_LETTERS: {
  char: string;
  x: number;
  y: number;
  rotate: number;
  fill: string;
}[] = [
  { char: 'A', x: 34, y: 66, rotate: -5, fill: '#79CFE0' },
  { char: 'f', x: 76, y: 64, rotate: 4, fill: '#97C93D' },
  { char: 'e', x: 112, y: 66, rotate: -3, fill: '#E51F28' },
  { char: 't', x: 151, y: 65, rotate: 3, fill: '#F7C600' },
  { char: 'o', x: 187, y: 66, rotate: -4, fill: '#5F0E5A' },
  { char: 'K', x: 251, y: 65, rotate: -3, fill: '#0C4A7E' },
  { char: 'i', x: 289, y: 65, rotate: 4, fill: '#661169' },
  { char: 'd', x: 320, y: 66, rotate: -3, fill: '#EC1474' },
  { char: 's', x: 363, y: 65, rotate: 5, fill: '#F78A88' },
];

export function AfetoKidsStickerLogo({
  className = 'w-[270px] sm:w-[340px] h-auto',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 404 92"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} select-none overflow-visible drop-shadow-[0_3px_8px_rgba(0,0,0,0.35)]`}
      aria-hidden="true"
    >
      {/* Subtle outer sticker halo for separation on light and dark backgrounds */}
      <g
        style={{
          fontFamily: "'Fredoka', 'Montserrat', sans-serif",
          fontWeight: 700,
          fontSize: '64px',
        }}
        textAnchor="middle"
      >
        {AFETO_LOGO_LETTERS.map((letter, idx) => (
          <text
            key={`halo-${idx}`}
            x={letter.x}
            y={letter.y}
            transform={`rotate(${letter.rotate} ${letter.x} ${letter.y - 18})`}
            fill="#FFFFFF"
            stroke="#FFFFFF"
            strokeWidth="15"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            {letter.char}
          </text>
        ))}
        {AFETO_LOGO_LETTERS.map((letter, idx) => (
          <text
            key={`fill-${idx}`}
            x={letter.x}
            y={letter.y}
            transform={`rotate(${letter.rotate} ${letter.x} ${letter.y - 18})`}
            fill={letter.fill}
            stroke="#FFFFFF"
            strokeWidth="2.5"
            style={{ paintOrder: 'stroke fill' }}
          >
            {letter.char}
          </text>
        ))}
      </g>
    </svg>
  );
}

export function LummiLogo({
  className = 'h-8 w-auto',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <span
      className={`inline-flex items-center justify-center leading-none select-none whitespace-nowrap shrink-0 ${className}`}
      aria-label="Afeto Kids"
    >
      <AfetoKidsStickerLogo className="h-full w-auto drop-shadow-[0_1px_3px_rgba(0,0,0,0.28)]" />
    </span>
  );
}

export function LummiWaveEmblem({ className = 'w-14 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 34"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 14C24 26 56 26 72 14C56 21 24 21 8 14Z"
        fill="white"
      />
      <circle cx="40" cy="10" r="3" fill="white" fillOpacity="0.92" />
    </svg>
  );
}

export function GlobeShippingIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="15" cy="14" r="9.5" stroke="#8C8C8C" strokeWidth="1.2" />
      <ellipse cx="15" cy="14" rx="4.2" ry="9.5" stroke="#8C8C8C" strokeWidth="1.2" />
      <path d="M5.8 14H24.2" stroke="#8C8C8C" strokeWidth="1.2" />
      <path d="M7.5 9.5H22.5" stroke="#8C8C8C" strokeWidth="1.1" />
      {/* Mini delivery truck overlapping bottom right */}
      <rect x="14" y="19" width="12" height="8" rx="1" fill="white" stroke="#8C8C8C" strokeWidth="1.2" />
      <path d="M26 21H30.5L32.5 23.8V27H26V21Z" fill="white" stroke="#8C8C8C" strokeWidth="1.2" strokeLinejoin="round" />
      <circle cx="18" cy="27.5" r="2.1" fill="white" stroke="#8C8C8C" strokeWidth="1.2" />
      <circle cx="29" cy="27.5" r="2.1" fill="white" stroke="#8C8C8C" strokeWidth="1.2" />
    </svg>
  );
}

export function ReturnArrowsIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 14L18 8L28 14V22L18 28L8 22V14Z"
        stroke="#8C8C8C"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M18 19V28" stroke="#8C8C8C" strokeWidth="1.2" />
      <path d="M8 14L18 19L28 14" stroke="#8C8C8C" strokeWidth="1.2" />
      <path d="M23 7L26 5L26 9" stroke="#8C8C8C" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CreditCardOutlineIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="9" width="28" height="18" rx="2.5" stroke="#8C8C8C" strokeWidth="1.2" />
      <path d="M4 14.5H32" stroke="#8C8C8C" strokeWidth="1.2" />
      <path d="M9 21.5H16" stroke="#8C8C8C" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function MiniCardIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 14" fill="none" className={className} aria-hidden="true">
      <rect x="1" y="1" width="16" height="12" rx="1.8" stroke="#888888" strokeWidth="1.2" />
      <path d="M1 5H17" stroke="#888888" strokeWidth="1.2" />
      <path d="M4 9.5H8" stroke="#888888" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function PixDiamondIcon({ className = 'w-3 h-3' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 1.5L14.5 8L8 14.5L1.5 8L8 1.5Z"
        fill="#999999"
      />
      <path d="M5.5 8L8 5.5L10.5 8L8 10.5L5.5 8Z" fill="white" />
    </svg>
  );
}

export function MotoboyIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      {/* Rear delivery box */}
      <rect
        x="2"
        y="9.5"
        width="4.5"
        height="3.8"
        rx="0.8"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      {/* Motoboy helmet & rider */}
      <circle cx="11.5" cy="5.5" r="2" fill="currentColor" />
      <path
        d="M8.5 11.8L10.6 8.8L13.6 10.2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Motorcycle frame, handlebar & fork */}
      <path
        d="M5.5 17.2H10.8L13.2 12H16.2L18.5 17.2M14.2 8.6H17.2L15.8 12"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Rear & front wheels */}
      <circle cx="5.5" cy="17.2" r="2.8" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="18.5" cy="17.2" r="2.8" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

export function WhatsAppGlyph({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M16 4C9.37 4 4 9.37 4 16C4 18.23 4.61 20.32 5.68 22.11L4.2 27.6L9.82 26.15C11.55 27.14 13.71 27.72 16 27.72C22.63 27.72 28 22.35 28 15.72C28 9.09 22.63 4 16 4Z"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M12.2 11.4C11.95 10.85 11.68 10.83 11.44 10.82H10.78C10.55 10.82 10.18 10.91 9.86 11.26C9.54 11.61 8.65 12.44 8.65 14.13C8.65 15.82 9.89 17.46 10.06 17.69C10.23 17.92 12.46 21.52 15.97 22.91C18.89 24.06 19.49 23.83 20.12 23.77C20.75 23.71 22.15 22.94 22.44 22.14C22.73 21.34 22.73 20.66 22.64 20.51C22.55 20.36 22.32 20.28 21.97 20.11C21.62 19.94 19.92 19.1 19.6 18.98C19.28 18.86 19.05 18.8 18.82 19.15C18.59 19.5 17.93 20.27 17.73 20.5C17.53 20.73 17.33 20.76 16.98 20.59C16.63 20.42 15.51 20.05 14.18 18.86C13.14 17.93 12.44 16.79 12.24 16.44C12.04 16.09 12.22 15.9 12.39 15.73C12.55 15.57 12.74 15.32 12.92 15.11C13.1 14.9 13.15 14.75 13.27 14.52C13.39 14.29 13.33 14.08 13.24 13.91C13.15 13.74 12.48 12.02 12.2 11.4Z"
        fill="currentColor"
      />
    </svg>
  );
}
