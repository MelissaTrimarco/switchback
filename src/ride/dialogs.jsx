import { useEffect, useId, useRef, useState } from 'react';
import { clock, GROUP_SIZE, miles, PLANS, TRAIL } from './model';

const PHONES = { Tara: '555-0142', Mira: '555-0117' };

function Dialog({ title, onClose, children }) {
  const ref = useRef(null);
  const id = useId();
  useEffect(() => {
    const el = ref.current;
    const opener = document.activeElement;
    if (!el.open) el.showModal();
    return () => {
      el.close();
      // The button that opened this may be gone, for example after changing the meeting point.
      setTimeout(() => (opener?.isConnected ? opener : document.querySelector('h1'))?.focus());
    };
  }, []);
  return (
    <dialog ref={ref} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="dialog">
        <h2 id={id}>{title}</h2>
        {children}
      </div>
    </dialog>
  );
}

export function CallDialog({ name, onClose }) {
  return (
    <Dialog title={`Call ${name}`} onClose={onClose}>
      <p className="phone">{PHONES[name]}</p>
      <p>This is a prototype, so it doesn’t place a call. In a real app this would open your phone.</p>
      <div className="buttons"><button type="button" className="btn" onClick={onClose}>Close</button></div>
    </Dialog>
  );
}

export function MessageDialog({ ride, onSend, onClose }) {
  const [text, setText] = useState(ride.pickedUp
    ? 'Mira is in the van. See you at Fen Station for lunch.'
    : `Mira is getting a lift from ${ride.plan.place}. Keep riding, and we’ll meet at Fen Station for lunch.`);
  const [error, setError] = useState(false);
  const field = useRef(null);
  const submit = (e) => {
    e.preventDefault();
    if (text.trim()) return onSend(text.trim());
    setError(true);
    field.current.focus();
  };
  return (
    <Dialog title="Message everyone" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <label htmlFor="message">Message to all {GROUP_SIZE} people</label>
        <textarea id="message" ref={field} rows="4" maxLength="280" value={text} required
          aria-invalid={error || undefined} aria-describedby={error ? 'message-error' : undefined}
          onChange={(e) => { setText(e.target.value); setError(false); }} />
        {error && <p className="error" id="message-error">Write a message before you send it.</p>}
        <div className="buttons">
          <button type="submit" className="btn">Send message</button>
          <button type="button" className="btn outline" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Dialog>
  );
}

export function MeetingPointDialog({ ride, onChoose, onCall, onClose }) {
  if (!ride.gateAhead) {
    return (
      <Dialog title="Stop somewhere safe" onClose={onClose}>
        <p>There’s no road between you and Cobb Lane, so the van can’t get any closer. Wait beside the trail and call Tara.</p>
        <div className="buttons">
          <button type="button" className="btn" onClick={onCall}>Call Tara</button>
          <button type="button" className="btn outline" onClick={onClose}>Keep riding</button>
        </div>
      </Dialog>
    );
  }
  return (
    <Dialog title="Meet at Quarry Gate instead?" onClose={onClose}>
      <p>It’s {miles(TRAIL.gate - ride.riderMile)} miles ahead, before the wet gravel. Tara needs longer to reach it, so she’d be there about {clock(PLANS.gate.vanMinutes)}.</p>
      <div className="buttons">
        <button type="button" className="btn" onClick={onChoose}>Meet at Quarry Gate</button>
        <button type="button" className="btn outline" onClick={onClose}>Keep Cobb Lane</button>
      </div>
    </Dialog>
  );
}
