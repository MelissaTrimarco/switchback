import { useCallback, useEffect, useRef, useState } from 'react';
import { clock, GROUP_SIZE, pickupNews, rideAt } from './ride/model';
import { useHash, useTextZoom } from './ride/hooks';
import PrototypeBar from './ride/PrototypeBar';
import { CallDialog, MessageDialog, MeetingPointDialog } from './ride/dialogs';
import { Directions, Driver, Organizer, Rider } from './ride/views';

const VIEWS = {
  organizer: { title: 'Ride day for the organizer', View: Organizer },
  rider: { title: 'Ride day for Mira, a rider', View: Rider },
  driver: { title: 'Ride day for Tara, the van driver', View: Driver },
  directions: { title: 'Directions for Tara, the van driver', View: Directions },
};

export default function App() {
  useTextZoom();
  const hash = useHash();
  const path = Object.hasOwn(VIEWS, hash) ? hash : 'organizer';
  const { title, View } = VIEWS[path];

  const [time, setTime] = useState(0); // minutes since 11:20, with fractions while playing
  const [planId, setPlanId] = useState('cobb');
  const [message, setMessage] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [status, setStatus] = useState('');

  const minute = Math.floor(time + 1e-6);
  const ride = rideAt(minute, planId); // words and numbers change once a minute
  const drawn = rideAt(time, planId); // the drawing moves smoothly

  // Tell screen reader users where they landed after changing views.
  const main = useRef(null);
  const firstPath = useRef(path);
  useEffect(() => {
    document.title = `${title} | Switchback`;
    if (firstPath.current === path) return;
    firstPath.current = null;
    window.scrollTo(0, 0);
    main.current.querySelector('h1')?.focus();
  }, [path, title]);

  const close = useCallback(() => setDialog(null), []);
  const choosePlan = (id) => {
    setPlanId(id);
    setStatus(`Meeting point changed to ${rideAt(minute, id).plan.place}. Tara can see it.`);
    setDialog(null);
  };
  const send = (text) => {
    setMessage({ text, at: clock(minute) });
    setStatus(`Message sent to all ${GROUP_SIZE} people.`);
    setDialog(null);
  };
  const restart = () => {
    setTime(0);
    setPlanId('cobb');
    setMessage(null);
    setStatus('');
  };

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); main.current.querySelector('h1')?.focus(); }}>Skip to the ride</a>
      <PrototypeBar path={path} ride={ride} time={time} setTime={setTime} onRestart={restart} />
      <main id="main" ref={main}>
        <View
          ride={ride} drawn={drawn} message={message}
          onCall={(name) => setDialog({ type: 'call', name })}
          onMessage={() => setDialog({ type: 'message' })}
          onChangePlan={() => setDialog({ type: 'plan' })}
          onCobb={() => choosePlan('cobb')}
        />
      </main>
      <p className="visually-hidden" role="status">{status}</p>
      {/* On its own, so a sent message can't replace it. */}
      <p className="visually-hidden" role="status">{pickupNews(ride)}</p>
      {dialog?.type === 'call' && <CallDialog name={dialog.name} onClose={close} />}
      {dialog?.type === 'message' && <MessageDialog ride={ride} onSend={send} onClose={close} />}
      {dialog?.type === 'plan' && <MeetingPointDialog ride={ride} onChoose={() => choosePlan('gate')} onCall={() => setDialog({ type: 'call', name: 'Tara' })} onClose={close} />}
    </>
  );
}
