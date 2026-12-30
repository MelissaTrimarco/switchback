import { driverCopy, groups, miles, nextTurn, organizerCopy, plural, riderCopy, TRIP, TURNS, WORDINGS } from './model';
import TrailScene from './TrailScene';
import RoadMap from './RoadMap';
import Steady from './Steady';
import { useSize } from './hooks';

function AppHeader() {
  return (
    <div className="app-header">
      <p className="brand">Switchback</p>
      <p>Locations shared until 4:00&nbsp;PM</p>
    </div>
  );
}

function Note({ message }) {
  return message && <p className="sent"><strong>From the organizer, {message.at}</strong> {message.text}</p>;
}

function TripStrip() {
  const at = (m) => 8 + (m / TRIP.miles) * 304;
  return (
    <svg viewBox="0 0 320 36" width="320" height="36" role="img" aria-label="The drawing above shows miles 14 to 25 of 38.">
      <path d="M8 18 H312" stroke="var(--evergreen-300)" strokeWidth="4" />
      {TRIP.stops.map((m) => <circle key={m} cx={at(m)} cy="18" r="6" fill="var(--ground)" stroke="var(--on-ground)" strokeWidth="2.5" />)}
      <rect x={at(13.9)} y="4" width={at(25.4) - at(13.9)} height="28" rx="6" fill="none" stroke="var(--marker)" strokeWidth="4" />
    </svg>
  );
}

export function Organizer({ ride, drawn, message, onCall, onMessage }) {
  const { title, text } = organizerCopy(ride);
  const [pan, { width: visible }] = useSize(window.innerWidth);
  return (
    <div className="view organizer">
      <div className="sky">
        <AppHeader />
        <div className="hero">
          <div className="steady">
            <div>
              <h1 tabIndex="-1">{title.join('\n')}</h1>
              <p className="lede">{text}</p>
            </div>
            {WORDINGS.organizer.map((c) => (
              <div key={c.title + c.text} className="fit" aria-hidden="true">
                <div className="h1" data-fit={c.title.join('\n')} />
                <div className="lede" data-fit={c.text} />
              </div>
            ))}
          </div>
          <div className="actions">
            <button type="button" className="btn" onClick={() => onCall('Tara')}>Call Tara</button>
            <button type="button" className="btn outline" onClick={onMessage}>Message everyone</button>
            {message && <p>Sent to everyone at {message.at}</p>}
          </div>
        </div>
      </div>
      <div className="pan" ref={pan} tabIndex="0" role="group" aria-label="Trail drawing, scrolls sideways on small screens"><TrailScene ride={drawn} visible={visible} /></div>
      <div className="ground crew">
        {groups(ride).map((g) => (
          <section key={g.name}>
            <h2>{g.name}</h2>
            <p>{g.riders}</p>
            {g.lines.map((l) => <p key={l}>{l}</p>)}
          </section>
        ))}
        <section>
          <h2>{TRIP.from} to {TRIP.to}</h2>
          <p>Day 2 of 3, {TRIP.miles} miles</p>
          <TripStrip />
        </section>
      </div>
    </div>
  );
}

function Person({ copy, drawn, focus, message, extra, children }) {
  return (
    <div className="view person">
      <div className="sky">
        <AppHeader />
        <div className="hero">
          <h1 tabIndex="-1"><Steady fits={WORDINGS.title}>{copy.title}</Steady></h1>
          <p className="distance">
            <span className="number">{copy.number}</span>
            {' '}
            <strong className="unit">miles <Steady fits={WORDINGS.unit}>{copy.unit}</Steady></strong>
            {' '}
            <span className="detail"><Steady fits={WORDINGS.detail}>{copy.detail}</Steady></span>
          </p>
        </div>
      </div>
      <TrailScene ride={drawn} focus={focus} />
      <div className="ground">
        <div className="notes">
          <Note message={message} />
          {extra && <p>{extra}</p>}
          <p><Steady fits={WORDINGS.note}>{copy.note}</Steady></p>
        </div>
        {children && <div className="buttons">{children}</div>}
      </div>
    </div>
  );
}

export function Rider({ ride, drawn, message, onCall, onChangePlan, onCobb }) {
  const cobb = ride.plan.id === 'cobb';
  return (
    <Person copy={riderCopy(ride)} drawn={drawn} focus="rider" message={message}>
      {!ride.pickedUp && (
        <>
          <button type="button" className="btn light" onClick={() => onCall('Tara')}>Call Tara</button>
          {cobb && !ride.riderThere && <button type="button" className="btn ghost" onClick={onChangePlan}>I can’t ride that far</button>}
          {!cobb && ride.gateAhead && <button type="button" className="btn ghost" onClick={onCobb}>Go to Cobb Lane instead</button>}
        </>
      )}
    </Person>
  );
}

const changed = (ride) => (ride.plan.id === 'gate' && !ride.pickedUp ? 'Mira moved the meeting point. She can’t ride as far as Cobb Lane.' : null);

export function Driver({ ride, drawn, message, onCall }) {
  return (
    <Person copy={driverCopy(ride)} drawn={drawn} focus="driver" message={message} extra={changed(ride)}>
      {!ride.pickedUp && (
        <>
          {!ride.vanThere && <a className="btn light" href="#directions">Start directions</a>}
          <button type="button" className={`btn ${ride.vanThere ? 'light' : 'ghost'}`} onClick={() => onCall('Mira')}>Call Mira</button>
        </>
      )}
    </Person>
  );
}

const ICONS = {
  straight: 'M24 42 V8 M12 20 L24 8 L36 20',
  left: 'M36 42 V26 Q36 18 28 18 H8 M19 7 L8 18 L19 29',
  right: 'M12 42 V26 Q12 18 20 18 H40 M29 7 L40 18 L29 29',
  arrive: 'M24 43 C14 31 10 25 10 18 A14 14 0 0 1 38 18 C38 25 34 31 24 43 Z M24 14 V22',
};
const TurnIcon = ({ name }) => (
  <svg className="turn" viewBox="0 0 48 48" aria-hidden="true"><path d={ICONS[name]} /></svg>
);

export function Directions({ ride, drawn, message, onCall }) {
  const turn = nextTurn(ride);
  const turns = TURNS[ride.plan.id];
  return (
    <div className="view directions">
      <div className="guide">
        <div className="next">
          {turn ? (
            <>
              <TurnIcon name={turn.icon} />
              <div>
                <h1 tabIndex="-1"><Steady fits={turns.map((t) => t.text)}>{turn.text}</Steady></h1>
                <p className="distance"><span className="number">{miles(turn.away)}</span> <strong className="unit">miles</strong></p>
              </div>
            </>
          ) : (
            <>
              <TurnIcon name="arrive" />
              <div>
                <h1 tabIndex="-1">{ride.pickedUp ? 'Mira is on board' : `You’re at ${ride.plan.place}`}</h1>
                <p className="lede">{ride.pickedUp ? 'Drive on to Fen Station for lunch.' : `Mira is ${plural(ride.riderMinutesLeft, 'minute')} away.`}</p>
              </div>
            </>
          )}
        </div>
        <div className="steps">
          <Note message={message} />
          {changed(ride) && <p>{changed(ride)}</p>}
          <h2>{turn ? `${miles(ride.vanLeft)} miles, ${plural(ride.vanMinutesLeft, 'minute')} to go` : 'Your route'}</h2>
          <ol>
            {turns.map((t, i) => {
              const done = !turn || i < turn.index - 1;
              return (
                <li key={t.text} className={done ? 'done' : undefined} aria-current={turn?.index === i ? 'step' : undefined}>
                  <TurnIcon name={t.icon} />
                  <span>{t.text}{done && <span className="visually-hidden">, done</span>}</span>
                  {t.at > 0 && <span className="at">mile {miles(t.at)}</span>}
                </li>
              );
            })}
          </ol>
          <div className="buttons">
            {!ride.pickedUp && <button type="button" className="btn" onClick={() => onCall('Mira')}>Call Mira</button>}
            <a className="btn outline" href="#driver">End directions</a>
          </div>
        </div>
      </div>
      <RoadMap ride={drawn} />
    </div>
  );
}
