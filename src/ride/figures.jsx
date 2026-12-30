const INK = 'var(--ink)';

/* Illustration colors for people. They sit outside the brand palette on purpose. */
const SKIN = ['#8D5A3C', '#F0C7A4', '#C98F68', '#5E3B28', '#E3B18D'];
const JERSEY = ['var(--ivory)', 'var(--slate)', 'var(--rose-clay)', 'var(--aubergine)', 'var(--heather)'];

export function Rider({ x, y, scale, angle, look, lead = false, faded = false }) {
  const skin = SKIN[look % 5];
  const jersey = lead ? 'var(--rider)' : JERSEY[look % 5];
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`} opacity={faded ? 0.55 : undefined}>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g stroke={INK} strokeWidth="2.6"><circle cx="-19" cy="-14" r="13" /><circle cx="19" cy="-14" r="13" /></g>
        <path d="M-8-39 L4-34 L-4-20" stroke={skin} strokeWidth="5" opacity=".75" />
        <path d="M-8-39 L3-35" stroke={INK} strokeWidth="6" />
        <path d="M-19-14 L-3-13 L-9-33 Z M-8-31 L13-32 L-3-13 M12-36 L19-14 M12-36 L18-38 M-13-35 L-5-35" stroke={INK} strokeWidth="2.6" />
        <path d="M-8-39 L6-29 L2-8 L7-6" stroke={skin} strokeWidth="5" />
        <path d="M-8-39 L4-31" stroke={INK} strokeWidth="7" />
        <path d="M2-6 L8-6" stroke={INK} strokeWidth="4" />
        <path d="M-7-41 L6-56" stroke={jersey} strokeWidth="11" />
        <path d="M7-56 L10-48" stroke={jersey} strokeWidth="6" />
        <path d="M10-48 L17-39" stroke={skin} strokeWidth="4" />
        <path d="M8-58 L13-63" stroke={skin} strokeWidth="5" />
      </g>
      <circle cx="14" cy="-66" r="5.6" fill={skin} />
      <path d="M5.5-66 Q7-76 16-74.5 Q22-73 22-67.5 Z" fill={lead ? 'var(--van)' : 'var(--white)'} stroke={INK} strokeWidth="1.4" />
    </g>
  );
}

export function Van({ x, y, scale, angle = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${-scale} ${scale})`}>
      {[-30, 2].map((i) => (
        <g key={i} transform={`translate(${i} -62) scale(.62)`} fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round">
          <circle cx="-15" cy="-13" r="12" /><circle cx="17" cy="-13" r="12" />
          <path d="M-15-13 L0-13 L-6-32 Z M-5-29 L12-30 L0-13 M11-34 L17-13 M11-34 L18-36 M-11-34 L-2-34" />
        </g>
      ))}
      <path d="M-50-61 H26" stroke={INK} strokeWidth="3" />
      <path d="M-56-12 V-52 Q-56-58-50-58 H22 Q28-58 32-53 L42-36 L55-31 Q60-29 60-23 V-12 Z" fill="var(--van)" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M12-51 H22 Q26-51 28-48 L35-36 H12 Z M-48-51 H-22 V-36 H-48 Z M-17-51 H6 V-36 H-17 Z" fill="var(--slate-100)" stroke={INK} strokeWidth="2" />
      <path d="M-56-27 H60" stroke="var(--white)" strokeWidth="4" />
      <path d="M9-55 V-14" stroke={INK} strokeWidth="1.6" />
      {[-34, 38].map((cx) => (
        <g key={cx}><circle cx={cx} cy="-11" r="11" fill={INK} /><circle cx={cx} cy="-11" r="4.5" fill="var(--white)" /></g>
      ))}
    </g>
  );
}
