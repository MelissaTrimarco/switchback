import { useEffect, useState } from 'react';
import { clock, LAST_MINUTE, miles } from './model';
import Steady from './Steady';

const LINKS = [
  { view: 'organizer', name: 'Organizer' },
  { view: 'rider', name: 'Rider' },
  { view: 'driver', name: 'Van driver' },
];
const SECONDS_PER_MINUTE = 1.2;

/** Not part of the app itself: lets a visitor change person and move time. */
export default function PrototypeBar({ path, ride, time, setTime, onRestart }) {
  const [playing, setPlaying] = useState(false);
  const minute = ride.minute;
  const ended = minute >= LAST_MINUTE;
  const running = playing && !ended;

  useEffect(() => {
    if (!running) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const id = setInterval(() => setTime((t) => Math.min(LAST_MINUTE, Math.floor(t) + 1)), 2000);
      return () => clearInterval(id);
    }
    let last = performance.now();
    let id = requestAnimationFrame(function tick(now) {
      const step = Math.min(now - last, 100) / 1000 / SECONDS_PER_MINUTE;
      last = now;
      setTime((t) => Math.min(LAST_MINUTE, t + Math.max(0, step)));
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [running, setTime]);

  const press = () => {
    if (ended) {
      setPlaying(false);
      onRestart();
    } else {
      setPlaying(!running);
    }
  };

  const spoken = ride.pickedUp
    ? 'Mira is in the van'
    : `Mira ${miles(ride.riderLeft)} miles and Tara ${miles(ride.vanLeft)} miles from ${ride.plan.place}`;

  return (
    <header className="bar">
      <div className="about">
        <p><strong>Demo controls</strong> <span>Prototype with simulated data</span></p>
        <a href="https://melissatrimarco.com"><span className="long">Melissa Trimarco’s </span><span className="word">portfolio</span></a>
      </div>
      <nav aria-label="See the ride as">
        <ul>
          {LINKS.map(({ view, name }) => {
            const inside = view === 'driver' && path === 'directions';
            return <li key={view}><a href={`#${view}`} data-name={name} aria-current={path === view ? 'page' : inside ? 'true' : undefined}>{name}</a></li>;
          })}
        </ul>
      </nav>
      <div className="time">
        <label htmlFor="time">Ride time</label>
        <span className="clock" aria-hidden="true">{clock(minute, true)}</span>
        <input id="time" type="range" min="0" max={LAST_MINUTE} step="1" value={minute}
          aria-valuetext={`${clock(minute, true)}. ${spoken}`}
          onChange={(e) => { setPlaying(false); setTime(Number(e.target.value)); }} style={{ '--done': `${(time / LAST_MINUTE) * 100}%` }} />
        <button type="button" onClick={press}><Steady fits={['Reset', 'Pause', 'Play']}>{ended ? 'Reset' : running ? 'Pause' : 'Play'}</Steady></button>
      </div>
    </header>
  );
}
