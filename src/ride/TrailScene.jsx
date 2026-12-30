import { memo, useMemo } from 'react';
import { clock, miles, plural, TRAIL } from './model';
import { seeded, smooth } from './geometry';
import { useSize } from './hooks';
import { Rider, Van } from './figures';

// Height of the trail (0 to 1) at each mile.
const ELEVATION = [[10, .4], [12, .35], [13.1, .45], [14.2, .72], [15.4, .88], [16.6, .55], [17.8, .24], [19, .42], [20.5, .78], [22, .62], [23.4, .35], [24.5, .28], [26, .5], [27, .6], [30, .5]];
// The road only meets the trail at these miles.
const CROSSINGS = [TRAIL.cobb, TRAIL.lunch];
const TRACK_START = 16.8; // where the farm track to Quarry Gate leaves the road

function elevation(mile) {
  for (let i = 1; i < ELEVATION.length; i++) {
    const [a, p] = ELEVATION[i - 1];
    const [b, q] = ELEVATION[i];
    if (mile <= b) {
      const t = Math.max(0, (mile - a) / (b - a));
      return p + (q - p) * t * t * (3 - 2 * t);
    }
  }
  return .5;
}

/** Turns miles into places on the drawing. */
function makeView({ width, height, from, perMile, base, rise, size, dip }) {
  const x = (m) => (m - from) * perMile;
  const y = (m) => base - elevation(m) * rise;
  const roadY = (m) => {
    const lo = Math.max(...CROSSINGS.filter((c) => c <= m), CROSSINGS[0] - 4.7);
    const hi = CROSSINGS.find((c) => c > m) ?? CROSSINGS[1] + 6.7;
    const start = m < CROSSINGS[0] ? CROSSINGS[0] - 4.7 : lo;
    const t = Math.min(1, Math.max(0, (m - start) / (hi - start)));
    return y(m) + dip * Math.sin(Math.PI * t) ** .85 * (1 + .12 * Math.sin(m * 3)) + 9 * size;
  };
  const slope = (fn, m, limit) => {
    const deg = (Math.atan2(fn(m + .12) - fn(m - .12), .24 * perMile) * 180) / Math.PI;
    return Math.max(-limit, Math.min(limit, deg));
  };
  return { width, height, from, perMile, base, rise, size, x, y, roadY, slope };
}

const HILLS = [
  ['var(--slate-200)', 1.42, .34, .8, 3.4],
  ['var(--evergreen-200)', 1.2, .3, 1.1, .4],
  ['var(--evergreen-300)', .95, .28, 1.7, 2.2],
  ['var(--sea-glass)', .74, .24, 2.6, 4],
];
const TREES = ['var(--blue-spruce)', 'var(--evergreen-600)', 'var(--evergreen-deep)'];

const Land = memo(function Land({ view }) {
  const { width, height, from, perMile, base, rise, size, x, y, roadY } = view;
  const hills = HILLS.map(([fill, up, wave, freq, phase]) => {
    const pts = [];
    for (let px = -20; px < width + 60; px += 40) {
      const a = (px / 1440) * 6.28 * freq;
      pts.push([px, base - rise * up - rise * wave * (Math.sin(a + phase) + .45 * Math.sin(a * 2.3 + phase * 2))]);
    }
    return <path key={fill} d={`${smooth(pts)} V${height} H-20 Z`} fill={fill} />;
  });

  const random = seeded(7);
  const between = (a, b) => a + (b - a) * random();
  const trees = [];
  for (let px = -10; px < width + 20; px += between(16, 62) * size) {
    const m = from + px / perMile;
    const h = between(38, 84) * size;
    const w = h * between(.34, .46);
    const fill = TREES[Math.floor(random() * 3)];
    if ([...CROSSINGS, TRAIL.gate].some((c) => Math.abs(m - c) * perMile < 70 * size)) continue;
    const ground = y(m) + 6;
    trees.push(
      <g key={px}>
        <path d={`M${px} ${ground} v${-h * .5}`} stroke="var(--ink)" strokeWidth={2.5 * size} />
        <ellipse cx={px} cy={ground - h * .62} rx={w / 2} ry={h * .45} fill={fill} />
      </g>,
    );
  }

  const ms = Array.from({ length: Math.ceil(width / perMile / .15) + 6 }, (_, i) => from - .3 + i * .15);
  const trail = ms.map((m) => [x(m), y(m)]);
  const road = ms.map((m) => [x(m), roadY(m)]);
  const track = smooth([[x(TRACK_START), roadY(TRACK_START)], [x(16.65), (roadY(16.65) + y(16.65)) / 2], [x(TRAIL.gate), y(TRAIL.gate) + 3]]);
  return (
    <>
      {hills}
      {trees}
      <path d={`${smooth(trail)} V${height} H${trail[0][0]} Z`} fill="var(--hill)" />
      <path d={`${smooth(road)} V${height + 2} H${road[0][0]} Z`} fill="var(--ground)" />
      <path d={track} fill="none" stroke="#D3D0C9" strokeWidth={6 * size} strokeDasharray={`${8 * size} ${5 * size}`} />
      <path d={smooth(road)} fill="none" stroke="#D3D0C9" strokeWidth={15 * size} />
      <path d={smooth(road)} fill="none" stroke="var(--ink)" strokeWidth={1.6 * size} strokeDasharray={`${9 * size} ${9 * size}`} />
      <path d={smooth(trail)} fill="none" stroke="var(--trail)" strokeWidth={8 * size} />
    </>
  );
});

/** Where a sign's board goes: above the heads of riders passing behind it, and inside the part on screen. */
function signBox({ x, y, size, from, perMile }, { mile, name, detail, big, text, beside, edge }) {
  const nameSize = text * (big ? 1.5 : 1.06);
  const w = Math.max(name.length * nameSize * .56, detail.length * text * .53) + text * 1.7;
  const h = nameSize + text + text * 1.25;
  // "beside" puts it past the meeting point, so it can't hide riders who are nearly there.
  const cx = Math.min(edge - w / 2 - 8, Math.max(w / 2 + 8, beside ? x(mile) + w / 2 + 2 : x(mile)));
  let bottom = y(mile) - (big ? 84 : 76) * size;
  for (let px = cx - w / 2 - 34 * size; px <= x(mile); px += 6) bottom = Math.min(bottom, y(from + px / perMile) - 88 * size);
  // One post, just past the meeting point so riders stop in front of it.
  const post = Math.min(cx + w * .38, Math.max(cx - w * .38, x(mile) + 8 * size));
  return { cx, w, h, bottom, top: bottom - h, post, nameSize, text, name, detail, big };
}

function Sign({ view, box }) {
  const { y, size, from, perMile } = view;
  const { cx, w, h, top, bottom, post, nameSize, text, name, detail, big } = box;
  const fg = big ? 'var(--ink)' : 'var(--on-stop)';
  return (
    <g>
      <path d={`M${post} ${y(from + post / perMile)} V${bottom}`} stroke="var(--ink)" strokeWidth={6 * size} />
      <rect x={cx - w / 2} y={top} width={w} height={h} rx="6" fill={big ? 'var(--white)' : 'var(--stop)'} stroke="var(--ink)" strokeWidth="3" />
      <text x={cx} y={top + text * .5 + nameSize * .86} textAnchor="middle" fontSize={nameSize} fontWeight="700" fill={fg}>{name}</text>
      <text x={cx} y={top + h - text * .62} textAnchor="middle" fontSize={text} fontWeight="500" fill={fg}>{detail}</text>
    </g>
  );
}

function Group({ view, mile, count, label, short, highlight, looks, text, signs, fadeLast }) {
  const { x, y, size, perMile, slope, width } = view;
  const gap = (37 * size) / perMile;
  const spots = Array.from({ length: count }, (_, i) => mile - i * gap);
  const cx = x(mile - ((count - 1) * gap) / 2);
  if (cx < -80 * size || cx - 80 * size > width) return null;
  const h = text * 2;
  const place = (name) => {
    const w = name.length * text * .55 + text * 1.7;
    const at = Math.min(width - w / 2 - 6, Math.max(w / 2 + 6, cx));
    const bottom = Math.min(...spots.map(y)) - 86 * size;
    const clear = signs.every((s) => Math.abs(s.cx - at) > (w + s.w) / 2 + 2 || bottom < s.top - 4 || bottom - h > s.bottom + 4);
    if (clear) return { name, w, tagX: at, bottom };
    // At a road sign, the name tag moves behind the group so neither covers the other.
    const behind = x(spots.at(-1)) - 34 * size - w / 2;
    return behind - w / 2 > 4 ? { name, w, tagX: behind, bottom: y(spots.at(-1)) - 28 * size } : null;
  };
  const tag = place(label) ?? (short && place(short));
  return (
    <g>
      {spots.map((m, i) => (
        <Rider key={i} x={x(m)} y={y(m) - 3 * size} scale={size} angle={slope(y, m, 20)}
          look={looks + i} lead={highlight && i === 0} faded={fadeLast && i === count - 1} />
      )).reverse()}
      {tag && (
        <>
          <rect x={tag.tagX - tag.w / 2} y={tag.bottom - h} width={tag.w} height={h} rx={h / 2} fill={highlight ? 'var(--rider)' : 'var(--ink)'} />
          <text x={tag.tagX} y={tag.bottom - h * .33} textAnchor="middle" fontSize={text} fontWeight="600" fill="var(--on-rider)">{tag.name}</text>
        </>
      )}
    </g>
  );
}

function describe(ride) {
  const { place } = ride.plan;
  if (ride.pickedUp) return `Side view of the trail and the road below it. The van is at ${place} with Mira on board.`;
  const mira = ride.riderThere ? `Mira and Sara are at ${place}` : `Mira and Sara are ${miles(ride.riderLeft)} miles from ${place}, coming from the left`;
  const tara = ride.vanThere ? 'Tara’s van is parked there' : `Tara’s van is ${miles(ride.vanLeft)} miles away by road, ${plural(ride.vanMinutesLeft, 'minute')}, coming from the right`;
  return `Side view of the trail and the road below it. ${mira}. ${tara}.`;
}

/** The ride drawn as a landscape: riders on the trail, the van on the road below. */
export default function TrailScene({ ride, focus = 'all', visible = Infinity }) {
  const [ref, { width: shown }] = useSize(typeof window === 'undefined' ? 1440 : window.innerWidth);
  const close = focus !== 'all' && shown < 860;
  // The van needs a wider window when it is going all the way to Quarry Gate.
  const gate = ride.plan.id === 'gate';

  // Labels follow the reader's own text size, up to a point.
  const rem = Math.min(22, Math.max(16, parseFloat(getComputedStyle(document.documentElement).fontSize) || 16));

  const { plan, pickedUp, pickupMinute } = ride;
  const { view, zoom, text, meetSign } = useMemo(() => {
    const rider = focus === 'rider';
    const z = close ? 1 : Math.min(1.25, Math.max(.72, shown / 1440));
    const w = shown / z;
    const size = rem / Math.min(1, z);
    const span = rider ? 4.05 : gate ? 9.4 : 6.2;
    const draw = (sky) => (close
      ? makeView({ width: w, height: 290 + sky, from: rider ? 14.55 : gate ? 13.7 : 16.6, perMile: w / span, base: (rider ? 238 : 208) + sky, rise: rider ? 126 : 88, size: rider ? .95 : .86, dip: rider ? 62 : 66 })
      : makeView({ width: w, height: 402 + sky, from: 13.9, perMile: w / 11.52, base: 330 + sky, rise: 190, size: 1.06, dip: 112 }));
    const board = (v) => signBox(v, {
      mile: plan.mile, name: plan.place, detail: `${pickedUp ? 'Picked up' : 'Meet about'} ${clock(pickupMinute)}`,
      big: true, text: size, beside: gate || (close && !rider), edge: Math.min(w, visible / z),
    });
    // Larger text makes a taller sign, so add as much sky as it needs.
    const first = draw(0);
    const sky = Math.max(0, 14 - board(first).top);
    const chosen = sky ? draw(sky) : first;
    return { zoom: z, text: size, view: chosen, meetSign: board(chosen) };
  }, [close, focus, gate, shown, visible, rem, plan, pickedUp, pickupMinute]);

  const { x, y, roadY, slope, size, width, height } = view;
  const lunchSign = signBox(view, { mile: TRAIL.lunch, name: 'Fen Station', detail: 'Lunch at noon', text, edge: width });
  const signs = close ? [meetSign] : [meetSign, lunchSign];

  // On the way to the gate the van leaves the road at the start of the farm track.
  const vanMile = ride.vanTrailMile >= TRAIL.cobb
    ? ride.vanTrailMile
    : TRAIL.cobb - (TRAIL.cobb - ride.vanTrailMile) * ((TRAIL.cobb - TRACK_START) / (TRAIL.cobb - TRAIL.gate));
  const roadEnd = gate ? TRACK_START : TRAIL.cobb + .1;
  const noseMile = vanMile - (50 * size) / view.perMile;
  const vanSpot = Math.max(vanMile, roadEnd + (62 * size) / view.perMile);
  const steps = (a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  const riderNose = ride.riderMile + (30 * size) / view.perMile;

  return (
    <div className="scene" ref={ref}>
      <svg viewBox={`0 0 ${width} ${height}`} height={height * zoom} width="100%" role="img" aria-label={describe(ride)} preserveAspectRatio="xMidYMax meet">
        <Land view={view} />
        {noseMile > roadEnd && [['var(--ink)', 13], ['var(--van)', 6.5]].map(([stroke, w]) => (
          <path key={w} d={smooth(steps(roadEnd, noseMile).map((m) => [x(m), roadY(m)]))} fill="none" stroke={stroke} strokeWidth={w * size} strokeLinecap="round" />
        ))}
        {riderNose < ride.plan.mile && [['var(--white)', 16], ['var(--rider)', 9]].map(([stroke, w]) => (
          <path key={w} d={smooth(steps(riderNose, ride.plan.mile).map((m) => [x(m), y(m)]))} fill="none" stroke={stroke} strokeWidth={w * size} strokeLinecap="round" />
        ))}
        {signs.map((box) => <Sign key={box.name} view={view} box={box} />)}
        {!close && (
          <>
            <Group view={view} mile={ride.frontMile} count={4} label="Front four" looks={4} text={text} signs={signs} fadeLast={ride.frontMile < TRAIL.lunch} />
            <Group view={view} mile={ride.middleMile} count={5} label="Middle five" looks={2} text={text} signs={signs} />
          </>
        )}
        {ride.pickedUp
          ? <Group view={view} mile={ride.riderMile} count={1} label="Sara" looks={1} text={text} signs={signs} />
          : <Group view={view} mile={ride.riderMile} count={2} label={focus === 'rider' ? 'You and Sara' : 'Mira and Sara'} short={focus === 'rider' ? 'You' : 'Mira'} highlight looks={0} text={text} signs={signs} />}
        <Van x={x(vanSpot)} y={(roadY(vanSpot - .3) + roadY(vanSpot + .3)) / 2 + 4 * size} scale={size * 1.05} angle={slope(roadY, vanSpot, 11)} />
      </svg>
    </div>
  );
}
