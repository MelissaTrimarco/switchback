// The whole ride day story as plain numbers. Every distance, time and sentence
// on screen is worked out from `rideAt`, so the three views can't disagree.

export const START = 11 * 60 + 20; // 11:20 AM, in minutes after midnight
export const LAST_MINUTE = 15;
export const GROUP_SIZE = 12;

export const TRAIL = { cobb: 17.8, gate: 16.2, wet: 17, lunch: 24.5 };
export const TRIP = { from: 'Harrow Falls', to: 'Pine Landing', miles: 38, stops: [0, 6.4, 13.1, 17.8, 24.5, 31.2, 38] };

const VAN_START = 21.9; // where the van is, measured along the trail
const RIDE_SPEED = 2.4 / 14; // miles a minute
const VAN_SPEED = 4.1 / 9;
const GATE_VAN_SPEED = 6 / 15; // the farm track is slower

export const PLANS = {
  cobb: { id: 'cobb', place: 'Cobb Lane', mile: TRAIL.cobb, riderMinutes: 14, vanMiles: 4.1, vanMinutes: 9, vanSpeed: VAN_SPEED },
  gate: { id: 'gate', place: 'Quarry Gate', mile: TRAIL.gate, riderMinutes: 5, vanMiles: 6, vanMinutes: 15, vanSpeed: GATE_VAN_SPEED },
};

export function clock(minute, withPeriod = false) {
  const t = START + Math.round(minute);
  const h = Math.floor(t / 60);
  const text = `${h > 12 ? h - 12 : h}:${String(t % 60).padStart(2, '0')}`;
  return withPeriod ? `${text} ${h < 12 ? 'AM' : 'PM'}` : text;
}

export const miles = (n) => n.toFixed(1);
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Where everyone is, `minute` minutes after 11:20, for the chosen meeting point. */
export function rideAt(minute, planId = 'cobb') {
  const plan = PLANS[planId];
  const pickupMinute = Math.max(plan.riderMinutes, plan.vanMinutes);
  const riderMile = Math.min(plan.mile, 15.4 + RIDE_SPEED * minute);
  const vanLeft = Math.max(0, plan.vanMiles - plan.vanSpeed * minute);
  const riderThere = minute >= plan.riderMinutes;
  const vanThere = minute >= plan.vanMinutes;
  const pickedUp = minute >= pickupMinute;
  return {
    minute,
    plan,
    pickupMinute,
    riderMile,
    riderLeft: riderThere ? 0 : plan.mile - riderMile,
    riderMinutesLeft: Math.max(0, plan.riderMinutes - minute),
    vanLeft,
    vanDone: plan.vanMiles - vanLeft,
    vanMinutesLeft: Math.max(0, plan.vanMinutes - minute),
    // The van reaches Cobb Lane first on both routes, then carries on to the gate.
    vanTrailMile: Math.max(VAN_START - (plan.vanMiles - vanLeft), plan.mile),
    riderThere,
    vanThere,
    pickedUp,
    middleMile: 20.1 + RIDE_SPEED * minute,
    frontMile: Math.min(TRAIL.lunch, 22.6 + RIDE_SPEED * minute),
    gateAhead: riderMile < TRAIL.gate,
    wetAhead: plan.mile > TRAIL.wet && riderMile < TRAIL.wet,
    // Tara drives everyone picked up on to lunch.
    lunchMiles: planId === 'gate' ? 8.6 : 6.7,
    lunchMinutes: planId === 'gate' ? 19 : 15,
  };
}

export function organizerCopy(r) {
  const { place } = r.plan;
  if (r.pickedUp) {
    return {
      title: ['Mira has her lift.', 'Next stop is lunch.'],
      text: `Tara picked her up at ${place} at ${clock(r.pickupMinute)}. They should reach Fen Station about ${clock(r.pickupMinute + r.lunchMinutes)}, and Sara is riding on.`,
    };
  }
  if (r.vanThere) {
    return {
      title: [`Tara is at ${place}.`, `Mira is ${plural(r.riderMinutesLeft, 'minute')} away.`],
      text: `The van is parked at the crossing. Mira and Sara have ${miles(r.riderLeft)} miles to ride.`,
    };
  }
  if (r.riderThere) {
    return {
      title: [`Mira is at ${place}.`, `Tara is ${plural(r.vanMinutesLeft, 'minute')} away.`],
      text: `Sara is waiting with her. Tara has ${miles(r.vanLeft)} miles to drive, the last part on a farm track.`,
    };
  }
  return {
    title: ['Mira needs a lift.', 'Tara is on the way.'],
    text: r.plan.id === 'cobb'
      ? 'They meet where the trail crosses Cobb Lane. Tara should be there five minutes before her.'
      : 'Mira can’t ride as far as Cobb Lane, so they meet at Quarry Gate. She should be there ten minutes before Tara.',
  };
}

/** Read out once when Mira is picked up, since nothing else on the page takes focus then. */
export function pickupNews(r) {
  if (!r.pickedUp) return '';
  return `Tara picked up Mira at ${r.plan.place} at ${clock(r.pickupMinute)}. They should reach Fen Station about ${clock(r.pickupMinute + r.lunchMinutes)}.`;
}

export function riderCopy(r) {
  const { place } = r.plan;
  if (r.pickedUp) {
    return {
      title: 'You’re in the van with Tara',
      number: miles(r.lunchMiles), unit: 'to lunch', detail: `You arrive about ${clock(r.pickupMinute + r.lunchMinutes)}.`,
      note: 'Sara is riding on and will meet you at Fen Station.',
    };
  }
  if (r.riderThere) {
    return {
      title: `Wait for Tara at ${place}`,
      number: miles(r.vanLeft), unit: 'until Tara', detail: `Tara arrives at ${clock(r.plan.vanMinutes)},\nin ${plural(r.vanMinutesLeft, 'minute')}.`,
      note: 'Sara is waiting with you. Tara is driving around to you.',
    };
  }
  return {
    title: `Tara meets you at ${place}`,
    number: miles(r.riderLeft), unit: 'to go',
    detail: `You arrive at ${clock(r.plan.riderMinutes)}.${r.wetAhead ? '\nWet gravel at mile 17.' : ''}`,
    note: r.vanThere
      ? 'Tara is there now. Sara is riding with you.'
      : `Tara is ${plural(r.vanMinutesLeft, 'minute')} from ${place}. Sara is riding with you.`,
  };
}

export function driverCopy(r) {
  const { place } = r.plan;
  if (r.pickedUp) {
    return {
      title: 'Take Mira to Fen Station',
      number: miles(r.lunchMiles), unit: 'to lunch', detail: `You arrive about ${clock(r.pickupMinute + r.lunchMinutes)}.`,
      note: '1 rider and 1 bike on board. You have 6 seats and 2 bike spots free.',
    };
  }
  if (r.vanThere) {
    return {
      title: `Wait for Mira at ${place}`,
      number: miles(r.riderLeft), unit: 'until Mira', detail: `Mira arrives at ${clock(r.plan.riderMinutes)},\nin ${plural(r.riderMinutesLeft, 'minute')}.`,
      note: '1 rider, 1 bike. You have 7 seats and 3 bike spots free.',
    };
  }
  return {
    title: `Pick up Mira at ${place}`,
    number: miles(r.vanLeft), unit: 'to go',
    detail: `You arrive at ${clock(r.plan.vanMinutes)}.\n${r.riderThere ? 'Mira is waiting there.' : `Mira arrives at ${clock(r.plan.riderMinutes)}.`}`,
    note: '1 rider, 1 bike. You have 7 seats and 3 bike spots free.',
  };
}

export function groups(r) {
  const back = r.pickedUp
    ? { name: 'Back two', riders: 'Mira, Sara', lines: [`Mira is in the van`, `Sara is at mile ${miles(r.plan.mile)}`] }
    : {
        name: 'Back two', riders: 'Mira, Sara',
        lines: [
          r.riderThere ? `Waiting at mile ${miles(r.riderMile)}` : `Mile ${miles(r.riderMile)}, easy pace`,
          ...(r.wetAhead ? ['Wet gravel ahead at mile 17'] : []),
        ],
      };
  const toLunch = TRAIL.lunch - r.frontMile;
  return [
    back,
    { name: 'Middle five', riders: 'Annika, Marisol, Dee, Bev, Ruth', lines: [`Mile ${miles(r.middleMile)}, ${miles(TRAIL.lunch - r.middleMile)} miles to lunch`] },
    {
      name: 'Front four', riders: 'Jess, Priya, Keiko, Wen',
      lines: [
        toLunch < 0.05 ? 'At Fen Station for lunch' : `Mile ${miles(r.frontMile)}, ${miles(toLunch)} miles to lunch`,
        toLunch < 0.05 ? 'Wen has a signal again' : 'Wen has no signal, last seen 11:14',
      ],
    },
  ];
}

// Turns are measured in road miles from where the van starts.
export const TURNS = {
  cobb: [
    { at: 0, icon: 'straight', text: 'Follow Station Road west' },
    { at: 0.6, icon: 'left', text: 'Turn left on Mill Road' },
    { at: 2.6, icon: 'right', text: 'Turn right on Cobb Lane' },
    { at: 4.1, icon: 'arrive', text: 'Stop at the trail crossing' },
  ],
  gate: [
    { at: 0, icon: 'straight', text: 'Follow Station Road west' },
    { at: 0.6, icon: 'left', text: 'Turn left on Mill Road' },
    { at: 2.6, icon: 'right', text: 'Turn right on Cobb Lane' },
    { at: 4.1, icon: 'straight', text: 'Drive over the trail crossing' },
    { at: 4.9, icon: 'right', text: 'Turn right on Quarry Track' },
    { at: 6, icon: 'arrive', text: 'Stop at Quarry Gate' },
  ],
};

export function nextTurn(r) {
  const turns = TURNS[r.plan.id];
  const index = turns.findIndex((t) => t.at > r.vanDone + 0.001);
  return index === -1 ? null : { ...turns[index], index, away: turns[index].at - r.vanDone };
}

// Every wording the phone screens can show. Layouts reserve room for the longest,
// so nothing jumps when the time, the meeting point or the person changes.
const every = Object.keys(PLANS).flatMap((id) => Array.from({ length: LAST_MINUTE + 1 }, (_, m) => rideAt(m, id)));
// Details break onto two lines, so it's their widest line that counts.
const widest = (text) => Math.max(...text.split('\n').map((line) => line.length));
const longest = (lines) => [...new Set(lines)].sort((a, b) => widest(b) - widest(a) || b.length - a.length).slice(0, 10);
const people = every.flatMap((r) => [riderCopy(r), driverCopy(r)]);
export const WORDINGS = {
  title: longest(people.map((c) => c.title)),
  unit: longest(people.map((c) => c.unit)),
  detail: longest(people.map((c) => c.detail)),
  note: longest(people.map((c) => c.note)),
  organizer: longest(every.map((r) => JSON.stringify(organizerCopy(r)))).map((c) => JSON.parse(c)),
};
