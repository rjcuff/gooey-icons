import { useId, useState } from 'react';
import { GooeyCart } from 'gooey-icons';

// Add to cart. A blob leaves the button, and the cart swallows it and grows.
export function AddToCartButton({ onAdd }) {
  const [count, setCount] = useState(0);
  const gooId = `goo${useId().replace(/\W/g, '')}`;

  function add() {
    setCount((current) => current + 1);
    onAdd?.();
  }

  // One blob per click. The last three may still be on their way.
  const blobs = [count - 2, count - 1, count].filter((number) => number > 0);
  return (
    <>
      <button
        type="button"
        className={`gooey-cart ${count > 0 ? 'filled' : ''}`}
        aria-label="Add to cart"
        onClick={add}
      >
        <style>{css}</style>
        <GooFilter id={gooId} />
        <span className="goo" style={{ filter: `url(#${gooId})` }}>
          <span className="body" />
          {blobs.map((number) => <span className="blob" key={number} />)}
          <span className="belly" key={`belly${count}`} />
          <span className="room" />
        </span>
        <span className="word">Add to cart</span>
        <span className="icon"><GooeyCart size={34} color="#4a2c00" /></span>
        {count > 0 && <span className="number" key={count}>{count}</span>}
      </button>
      <span className="gooey-cart-status" role="status">{count > 0 && `${count} in cart`}</span>
    </>
  );
}

// Blurs the blobs and makes the edge sharp again, so blobs that are close grow together.
// The darker copy below makes them look thick.
function GooFilter({ id }) {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <filter id={id} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation="7" />
        <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="shape" />
        <feColorMatrix values=".78 0 0 0 0  0 .74 0 0 0  0 0 .82 0 0  0 0 0 1 0" result="side" />
        <feOffset in="shape" dy="-5" result="up" />
        <feComposite in="up" in2="shape" operator="in" result="top" />
        <feMerge><feMergeNode in="side" /><feMergeNode in="top" /></feMerge>
      </filter>
    </svg>
  );
}

const css = `
.gooey-cart {
  --spring: linear(0, 0.24 7%, 0.86 20%, 1.13 31%, 1.15 36%, 1.01 53%, 0.97 63%, 1 82%, 1);
  position: relative;
  width: 259px;
  height: 64px;
  color: #4a2c00;
  border: 0;
  padding: 0;
  background: none;
  font: 800 19px/1 system-ui, sans-serif;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.gooey-cart:focus-visible { outline: 3px solid #ffb30f; outline-offset: 6px; border-radius: 40px; }

.gooey-cart .goo { position: absolute; inset: 0; }
.gooey-cart .goo span { position: absolute; border-radius: 40px; }
.gooey-cart .body, .gooey-cart .blob, .gooey-cart .belly, .gooey-cart .room { background: #ffb30f; }
.gooey-cart .body { left: 0; width: 146px; height: 64px; transition: transform 450ms var(--spring); }
.gooey-cart:active .body { transform: scale(1.05, 0.86); transition-duration: 100ms; }

/* From inside the button to the middle of the cart */
.gooey-cart .blob { top: 12px; left: 100px; width: 40px; height: 40px; opacity: 0; animation: gooey-cart-fly 380ms cubic-bezier(0.5, 0, 0.6, 1); }
@keyframes gooey-cart-fly {
  0% { opacity: 1; transform: none; }
  45% { transform: translateX(42px) scale(1.15, 0.85); }
  100% { opacity: 1; transform: translateX(80px) scale(0.8); }
}

/* The cart is two circles. The second one slides out to make room for the number. */
.gooey-cart .belly, .gooey-cart .room { left: 168px; width: 64px; height: 64px; }
.gooey-cart .room { transition: transform 500ms var(--spring) 200ms; }
.gooey-cart.filled .belly { animation: gooey-cart-gulp 520ms ease-out 230ms; }
.gooey-cart.filled .room { transform: translateX(27px); }
@keyframes gooey-cart-gulp {
  30% { transform: scale(1.12, 1.22); }
  60% { transform: scale(1.06, 0.92); }
  80% { transform: scale(0.98, 1.03); }
}

.gooey-cart .word { position: absolute; top: 20px; left: 0; width: 146px; text-align: center; }
.gooey-cart .icon { position: absolute; top: 13px; left: 182px; }
.gooey-cart .number { position: absolute; top: 20px; left: 216px; width: 34px; text-align: center; animation: gooey-cart-pop 350ms var(--spring) 230ms backwards; }
@keyframes gooey-cart-pop { from { opacity: 0; transform: translateY(12px) scale(0.6); } }

/* Only for screen readers */
.gooey-cart-status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

@media (prefers-reduced-motion: reduce) {
  .gooey-cart *, .gooey-cart.filled .belly { transition: none; animation: none; }
  .gooey-cart:active .body { transform: none; }
}
`;
