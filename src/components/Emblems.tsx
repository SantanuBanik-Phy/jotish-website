// Original decorative emblems drawn in SVG: an Om-in-sun mark and a lotus.
export function OmSun({ size = 80 }: { size?: number }) {
  const rays = Array.from({ length: 16 }, (_, i) => i * 22.5);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <defs>
        <radialGradient id="sunG" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe48a" />
          <stop offset="70%" stopColor="#f6a823" />
          <stop offset="100%" stopColor="#e2711d" />
        </radialGradient>
      </defs>
      {rays.map((a) => (
        <polygon
          key={a}
          points="50,2 55,22 45,22"
          fill={a % 45 === 0 ? "#e2711d" : "#f4b63f"}
          transform={`rotate(${a} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="29" fill="url(#sunG)" stroke="#b45309" strokeWidth="1.5" />
      <text
        x="50"
        y="53"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="34"
        fontWeight="700"
        fill="#9b1c1c"
        fontFamily="'Noto Serif Bengali', serif"
      >
        ॐ
      </text>
    </svg>
  );
}

export function Lotus({ size = 80 }: { size?: number }) {
  const petal = "M50 18 C 60 34, 60 54, 50 66 C 40 54, 40 34, 50 18 Z";
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <circle cx="50" cy="50" r="47" fill="#fff7e6" stroke="#d4a017" strokeWidth="2" />
      <circle cx="50" cy="50" r="42" fill="none" stroke="#d4a017" strokeWidth="0.8" strokeDasharray="2 2" />
      {[-60, -30, 30, 60].map((a) => (
        <path key={a} d={petal} fill="#f7a8c4" stroke="#be185d" strokeWidth="1" transform={`rotate(${a} 50 66)`} />
      ))}
      <path d={petal} fill="#f472b6" stroke="#be185d" strokeWidth="1" />
      <path d="M22 70 Q50 82 78 70 Q50 76 22 70 Z" fill="#16a34a" />
      <path d="M28 74 Q50 88 72 74" stroke="#15803d" strokeWidth="2" fill="none" />
    </svg>
  );
}
