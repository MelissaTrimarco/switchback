import { useMemo } from 'react';
import { miles, TRAIL } from './model';
import { line, sample, slice } from './geometry';
import { useSize } from './hooks';

// A made-up place, drawn north up. One mile is about 100 units.
const TRAIL_LEGS = [
  { from: 11, to: 15.4, pts: sample([[-260, 60], [-60, 90], [60, 170], [165, 200]]) },
  { from: 15.4, to: TRAIL.gate, pts: sample([[165, 200], [203, 212], [235, 240]]) },
  { from: TRAIL.gate, to: TRAIL.cobb, pts: sample([[235, 240], [262, 292], [306, 306], [330, 350]]) },
  { from: TRAIL.cobb, to: TRAIL.lunch, pts: sample([[330, 350], [372, 432], [470, 462], [600, 440], [726, 356], [780, 250], [820, 148]]) },
  { from: TRAIL.lunch, to: 28, pts: sample([[820, 148], [880, 60], [980, 20], [1100, -60]]) },
];
const ROAD_LEGS = [
  { from: 0, to: .6, pts: sample([[560, 158], [528, 160], [500, 152]]) },
  { from: .6, to: 2.6, pts: sample([[500, 152], [510, 215], [478, 285], [482, 350]]) },
  { from: 2.6, to: 4.1, pts: sample([[482, 350], [430, 360], [380, 344], [330, 350]]) },
  { from: 4.1, to: 4.9, pts: sample([[330, 350], [290, 356], [250, 350]]) },
  { from: 4.9, to: 6, pts: sample([[250, 350], [226, 310], [244, 280], [235, 240]]) },
];
const OTHER_ROADS = [
  sample([[560, 158], [660, 140], [740, 160], [820, 148], [1100, 150]]),
  sample([[500, 152], [420, 128], [330, 140], [240, 90], [100, 20], [-260, -40]]),
  sample([[482, 350], [560, 372], [640, 340], [760, 380], [1100, 400]]),
  sample([[250, 350], [150, 372], [40, 330], [-260, 360]]),
];
const RIVER = sample([[-260, 470], [60, 440], [200, 480], [330, 520], [520, 530], [700, 480], [880, 500], [1100, 440]]);
const WOODS = [
  [[60, 40], [150, 70], [210, 130], [170, 170], [70, 130], [0, 80]],
  [[350, 190], [430, 190], [455, 250], [420, 310], [350, 290], [325, 235]],
  [[560, 210], [660, 190], [730, 240], [690, 320], [590, 320], [540, 270]],
  [[60, 390], [170, 400], [200, 440], [90, 420], [-40, 440], [-60, 400]],
];

const closed = (pts) => `${line(sample([...pts.slice(-2), ...pts, ...pts.slice(0, 2)]).slice(32, -16))} Z`;
// Height lines: rings that shrink toward each hilltop.
const HILLTOPS = [
  [120, 280, 118, 74, 4], [418, 226, 96, 74, 4], [640, 262, 120, 82, 4], [410, 40, 190, 58, 3], [160, 560, 190, 70, 3], [560, 470, 80, 24, 2], [-40, 200, 110, 90, 4], [860, 300, 100, 110, 4],
];
const CONTOURS = HILLTOPS.flatMap(([cx, cy, rx, ry, rings], h) => Array.from({ length: rings }, (_, ring) => closed(
  Array.from({ length: 9 }, (__, i) => {
    const a = (i / 9) * Math.PI * 2;
    const wobble = (1 - ring / (rings + .4)) * (1 + .16 * Math.sin(i * 2.1 + h * 1.7) + .05 * Math.sin(i * 3 + ring));
    return [cx + Math.cos(a) * rx * wobble, cy + Math.sin(a) * ry * wobble];
  }),
)));

const part = (legs, a, b) => legs.flatMap((leg) => (
  leg.to <= a || leg.from >= b ? [] : slice(leg.pts, (a - leg.from) / (leg.to - leg.from), (b - leg.from) / (leg.to - leg.from))
));
const spot = (legs, mile) => {
  const leg = legs.find((l) => mile <= l.to) ?? legs.at(-1);
  return slice(leg.pts, (mile - leg.from) / (leg.to - leg.from), 1)[0];
};

function Label({ x, y, size, children, anchor = 'start', weight = 600 }) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={weight} textAnchor={anchor} fill="var(--ink)"
      stroke="var(--ivory)" strokeWidth={size * .28} strokeLinejoin="round" paintOrder="stroke">{children}</text>
  );
}

function Tag({ x, y, size, children, fill, color }) {
  const w = children.length * size * .56 + size;
  return (
    <g>
      <rect x={x - w / 2} y={y - size * .9} width={w} height={size * 1.8} rx={size * .35} fill={fill} stroke="var(--white)" strokeWidth={size * .12} />
      <text x={x} y={y + size * .34} textAnchor="middle" fontSize={size} fontWeight="650" fill={color}>{children}</text>
    </g>
  );
}

/** The driver's map. Turns are also listed as text next to it. */
export default function RoadMap({ ride }) {
  const [ref, { width, height }] = useSize(390, 340);
  const scale = Math.min(width / 480, height / 360);
  const box = `${352 - width / scale / 2} ${292 - height / scale / 2} ${width / scale} ${height / scale}`;
  const text = 15 / scale;
  const w = 1 / Math.max(.8, scale * .75);
  const { place, vanMiles, mile } = ride.plan;

  const still = useMemo(() => {
    const roads = [...OTHER_ROADS, ...ROAD_LEGS.map((l) => l.pts)];
    return (
      <>
        <rect x="-400" y="-300" width="1600" height="1200" fill="var(--ivory)" />
        {WOODS.map((pts, i) => <path key={i} d={closed(pts)} fill="var(--evergreen-200)" />)}
        {CONTOURS.map((d, i) => <path key={i} d={d} fill="none" stroke="var(--evergreen-300)" strokeWidth={1.2} />)}
        <path d={line(RIVER)} fill="none" stroke="var(--slate-300)" strokeWidth="20" strokeLinecap="round" />
        {roads.map((pts, i) => <path key={i} d={line(pts)} fill="none" stroke="var(--taupe)" strokeWidth={12 * w} strokeLinecap="round" strokeLinejoin="round" />)}
        {roads.map((pts, i) => <path key={i} d={line(pts)} fill="none" stroke="var(--white)" strokeWidth={8 * w} strokeLinecap="round" strokeLinejoin="round" />)}
        <path d={line(TRAIL_LEGS.flatMap((l) => l.pts))} fill="none" stroke="var(--rider)" strokeWidth={3 * w} strokeDasharray={`${7 * w} ${5 * w}`} />
      </>
    );
  }, [w]);

  const route = part(ROAD_LEGS, ride.vanDone, vanMiles);
  const ridden = part(TRAIL_LEGS, ride.riderMile, mile);
  const van = spot(ROAD_LEGS, ride.vanDone);
  const mira = spot(TRAIL_LEGS, ride.riderMile);
  const meet = spot(TRAIL_LEGS, mile);
  const label = ride.vanThere
    ? `Map. You are at ${place}.`
    : `Map. Your route runs west on Station Road, south on Mill Road, then west on Cobb Lane${ride.plan.id === 'gate' ? ', over the trail and north on Quarry Track' : ''}. ${place} is ${miles(ride.vanLeft)} miles away.`;

  return (
    <div className="map" ref={ref}>
      <svg viewBox={box} width="100%" height="100%" role="img" aria-label={label}>
        {still}
        {route.length > 1 && (
          <>
            <path d={line(route)} fill="none" stroke="var(--ink)" strokeWidth={17 * w} strokeLinecap="round" strokeLinejoin="round" />
            <path d={line(route)} fill="none" stroke="var(--van)" strokeWidth={10 * w} strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
        {!ride.riderThere && (
          <>
            <path d={line(ridden)} fill="none" stroke="var(--white)" strokeWidth={13 * w} strokeLinecap="round" />
            <path d={line(ridden)} fill="none" stroke="var(--rider)" strokeWidth={8 * w} strokeLinecap="round" />
          </>
        )}
        <Label x={416} y={112} size={text} anchor="middle">Station Road</Label>
        <Label x={472} y={266} size={text} anchor="end">Mill Road</Label>
        {ride.plan.id === 'gate' && <Label x={420} y={362 + 12 * w + text} size={text} anchor="middle">Cobb Lane</Label>}
        {scale > 1 && <Label x={222 - 6 * w} y={306} size={text} anchor="end">Quarry Track</Label>}
        {/* On a phone the track's name takes two lines, and the wood gives up its label. */}
        {scale <= 1 && ride.plan.id === 'gate' && ['Quarry', 'Track'].map((word, i) => <Label key={word} x={222 - 6 * w} y={296 + i * text * 1.1} size={text} anchor="end">{word}</Label>)}
        {(ride.plan.id === 'cobb' || scale > 1) && <Label x={404} y={222} size={text} anchor="middle">Harrow Wood</Label>}
        <Label x={300} y={474} size={text} anchor="middle">River Fen</Label>

        <circle cx={meet[0]} cy={meet[1]} r={11 * w} fill="var(--white)" stroke="var(--ink)" strokeWidth={5 * w} />
        <Label x={meet[0] + (ride.plan.id === 'gate' ? 20 : 0) * w} y={ride.plan.id === 'gate' ? meet[1] - 6 : meet[1] + 22 * w + text} size={text * 1.2} weight={750} anchor={ride.plan.id === 'gate' ? 'start' : 'middle'}>{place}</Label>

        {!ride.pickedUp && (
          <>
            <circle cx={mira[0]} cy={mira[1]} r={9 * w} fill="var(--rider)" stroke="var(--white)" strokeWidth={3 * w} />
            <Tag x={mira[0] - 6 * w} y={mira[1] - 26 * w} size={text} fill="var(--rider)" color="var(--on-rider)">Mira</Tag>
          </>
        )}
        <circle cx={van[0]} cy={van[1]} r={13 * w} fill="var(--van)" stroke="var(--ink)" strokeWidth={5 * w} />
        <Tag x={van[0] + (ride.vanThere ? 34 * w : 0)} y={van[1] + 30 * w} size={text} fill="var(--ink)" color="var(--white)">You</Tag>
      </svg>
    </div>
  );
}
