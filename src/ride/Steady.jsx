/**
 * Text that keeps the same height and width whatever it says. Invisible copies of the
 * longest wordings share its space. They're drawn with CSS, so nobody hears or finds them.
 */
export default function Steady({ fits, children }) {
  return (
    <span className="steady">
      <span>{children}</span>
      {fits.map((text) => <span key={text} data-fit={text} aria-hidden="true" />)}
    </span>
  );
}
