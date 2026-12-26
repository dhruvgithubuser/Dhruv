// Twisted gold cord with a bullion tassel. Coordinates start at the knot.
export function Tassel({ className, cord = 90, style }) {
  return (
    <svg className={className} style={style} viewBox={`-30 0 60 ${cord + 128}`} aria-hidden="true">
      <defs>
        <linearGradient id="tg" x1="0" x2="1"><stop stopColor="#6b3d0e" /><stop offset=".3" stopColor="#f0c871" /><stop offset=".45" stopColor="#fff3c4" /><stop offset=".7" stopColor="#c1862f" /><stop offset="1" stopColor="#5a310a" /></linearGradient>
      </defs>
      <path d={`M0 0V${cord}`} stroke="#6b3d0e" strokeWidth="7" /><path d={`M0 0V${cord}`} stroke="#eebf62" strokeWidth="6" strokeDasharray="4 2.4" />
      <g transform={`translate(0 ${cord})`}>
        <path d="M-15 40C-17 74 -20 104 -23 122Q0 130 23 122C20 104 17 74 15 40Z" fill="url(#tg)" />
        {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${(i - 6) * 2.3} 42Q${(i - 6) * 2.9} 86 ${(i - 6) * 3.7} 124`} stroke={i % 2 ? '#5a310a' : '#ffe7a6'} strokeWidth="1" opacity=".6" fill="none" />)}
        <path d="M0 -4C14 -2 19 10 15 22C13 30 16 34 16 42H-16C-16 34 -13 30 -15 22C-19 10 -14 -2 0 -4Z" fill="url(#tg)" />
        <path d="M-16 30H16M-16 38H16" stroke="#7a1222" strokeWidth="3.4" />
      </g>
    </svg>
  )
}
