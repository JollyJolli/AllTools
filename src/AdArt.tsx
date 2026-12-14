/** Original small vector cartoons for the fictional 1990s banner pool. */
export function AdArt({ id }: { id: number }) {
  const common = { stroke: 'currentColor', strokeWidth: 3, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 80 80" width="70" height="70" focusable="false" aria-hidden="true">
      {id === 1 && (
        <g {...common} fill="#fff">
          <rect x="8" y="18" width="40" height="45" />
          <circle cx="20" cy="30" r="5" fill="#ff0" />
          <path d="M12 56 26 39l9 9 10-13 12 21" />
          <path d="m50 40 20 0m-10-10 10 10-10 10" fill="none" />
        </g>
      )}
      {id === 2 && (
        <g {...common}>
          <rect x="12" y="23" width="57" height="34" rx="2" fill="#0a0" />
          <path d="M19 30h43v17H19z" fill="#000" />
          <path
            d="M23 32v13m8-13v13m8-13v13m8-13v13m8-13v13M18 57v9m12-9v9m12-9v9m12-9v9m12-9v9"
            stroke="#0f0"
          />
          <text x="24" y="43" fontSize="12" fill="#0f0" stroke="none" fontFamily="monospace">
            RAM
          </text>
        </g>
      )}
      {id === 3 && (
        <g {...common}>
          <path
            d="M40 3 48 22 66 12 62 31 78 40 61 48 68 67 48 60 40 78 31 60 12 67 19 48 2 40 20 31 13 12 32 22Z"
            fill="#ff0"
          />
          <text
            x="40"
            y="46"
            textAnchor="middle"
            fontSize="21"
            fontWeight="bold"
            fill="#f0f"
            stroke="none"
          >
            +999
          </text>
        </g>
      )}
      {id === 4 && (
        <g {...common}>
          <path d="M11 22 27 34 39 15 52 34 69 22 62 57H18Z" fill="#ff0" />
          <circle cx="39" cy="43" r="7" fill="#f00" />
          <path d="M18 61h44" />
          <path d="M9 10h6m-3-3v6m52 1h6m-3-3v6" />
        </g>
      )}
      {id === 5 && (
        <g {...common}>
          <path d="M40 67 10 39Q-2 17 20 15q13-1 20 12 9-13 21-12 22 2 10 24Z" fill="#f33" />
          <path d="m42 23-8 17 13 3-10 21" fill="none" stroke="#fff" />
        </g>
      )}
      {id === 6 && (
        <g {...common}>
          <rect x="17" y="9" width="44" height="60" fill="#fff" />
          <path d="M23 18h32m-32 8h32m-32 8h27m-27 8h20m-20 8h16" />
          <path d="m59 41 13 12-13 13" fill="#0ff" />
          <text x="34" y="62" textAnchor="middle" fontSize="12" stroke="none" fill="#000">
            67KB
          </text>
        </g>
      )}
      {id === 7 && (
        <g {...common}>
          <rect x="7" y="22" width="67" height="39" rx="4" fill="#ddd" />
          <path d="M14 30h52v15H14z" fill="#000080" />
          <circle cx="59" cy="53" r="3" fill="#0f0" />
          <path d="M20 53h21m-16-37 10-9m4 9 10-9" fill="none" />
          <text
            x="40"
            y="41"
            textAnchor="middle"
            fontSize="13"
            fontWeight="bold"
            stroke="none"
            fill="#0ff"
          >
            56K
          </text>
        </g>
      )}
      {id === 8 && (
        <g {...common} fill="#0f0">
          <path d="M23 16h34v9H23zM14 26h52v16H14zM6 43h14v12H6zm54 0h14v12H60zM20 43h40v17H20z" />
          <rect x="26" y="31" width="7" height="7" fill="#000" />
          <rect x="47" y="31" width="7" height="7" fill="#000" />
          <path d="M24 64v9m32-9v9" />
        </g>
      )}
      {id === 9 && (
        <g {...common}>
          <circle cx="32" cy="31" r="22" fill="#fff" />
          <path d="m47 47 25 25" strokeWidth="9" />
          <path d="M22 30h20m-10-10v20" stroke="#f00" />
        </g>
      )}
      {id === 10 && (
        <g {...common}>
          <rect x="27" y="27" width="26" height="26" fill="#fff" />
          <rect x="32" y="32" width="16" height="16" fill="#0ff" />
          <path d="M7 40h13m40 0h13M40 7v13m0 40v13" stroke="#fff" />
        </g>
      )}
    </svg>
  );
}
