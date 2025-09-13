export function BeeIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg 
      viewBox="0 0 24 24" 
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Bee body */}
      <ellipse cx="12" cy="14" rx="5" ry="7" fill="currentColor" />
      
      {/* Stripes */}
      <rect x="8" y="12" width="8" height="2" fill="rgba(255,255,255,0.8)" />
      <rect x="8" y="15" width="8" height="2" fill="rgba(255,255,255,0.8)" />
      
      {/* Wings */}
      <ellipse 
        cx="7" 
        cy="10" 
        rx="4" 
        ry="6" 
        fill="currentColor" 
        opacity="0.3"
        transform="rotate(-20 7 10)"
      />
      <ellipse 
        cx="17" 
        cy="10" 
        rx="4" 
        ry="6" 
        fill="currentColor" 
        opacity="0.3"
        transform="rotate(20 17 10)"
      />
      
      {/* Head */}
      <circle cx="12" cy="8" r="2.5" fill="currentColor" />
      
      {/* Antennae */}
      <path 
        d="M11 7 L10 4 M13 7 L14 4" 
        stroke="currentColor" 
        strokeWidth="0.5"
      />
      <circle cx="10" cy="4" r="0.5" fill="currentColor" />
      <circle cx="14" cy="4" r="0.5" fill="currentColor" />
    </svg>
  );
}

export function HexagonIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg 
      viewBox="0 0 24 24" 
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path 
        d="M12 2L20.66 7V17L12 22L3.34 17V7L12 2Z" 
        stroke="currentColor" 
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HoneycombPattern({ className = "" }: { className?: string }) {
  return (
    <svg 
      width="100%" 
      height="100%" 
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern 
          id="honeycomb" 
          x="0" 
          y="0" 
          width="56" 
          height="100" 
          patternUnits="userSpaceOnUse"
        >
          <polygon 
            points="28 0 56 25 56 75 28 100 0 75 0 25" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="0.5"
            opacity="0.2"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#honeycomb)" />
    </svg>
  );
}
