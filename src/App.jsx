import './App.css';
import { useEffect, useImperativeHandle, useRef, useState } from 'react';

/* ============================================================
   Week 8 · Day 4 — Refs Lab (React 19 + Vite)
   Replace src/App.jsx with this file. Parts A–G are marked.
   ============================================================ */

/* ---------- PART A: local variable vs state vs ref ---------- */
function ComparisonTable() {
  return (
    <table>
      <thead>
        <tr><th>Feature</th><th>Local variable</th><th>useState</th><th>useRef</th></tr>
      </thead>
      <tbody>
        <tr><td>Survives re-renders?</td><td>No (recreated)</td><td>Yes</td><td>Yes</td></tr>
        <tr><td>Change causes render?</td><td>No</td><td>Yes</td><td>No</td></tr>
        <tr><td>Best use</td><td>Temporary calculation</td><td>Visible UI data</td><td>DOM node / timer ID</td></tr>
      </tbody>
    </table>
  );
}

function RefCounter() {
  const clicksRef = useRef(0);
  const [shown, setShown] = useState(0);
  return (
    <div>
      <button onClick={() => { clicksRef.current += 1; }}>Record click</button>
      <button onClick={() => setShown(clicksRef.current)}>Show recorded count</button>
      <p>Shown count: {shown}</p>
      <p className="note">
        Why the display stays unchanged: Record click only mutates <code>clicksRef.current</code>.
        Mutating a ref never schedules a render, so JSX is not re-run. The screen updates only
        when <code>setShown</code> (state) is called.
      </p>
    </div>
  );
}

/* ---------- PART B: focus an input ---------- */
function SearchFocus() {
  const searchRef = useRef(null);
  return (
    <div>
      <label htmlFor="search">Search </label>
      <input id="search" ref={searchRef} placeholder="Type here…" />
      <button type="button" onClick={() => searchRef.current?.focus()}>Focus search</button>
    </div>
  );
}

/* ---------- PART C: scroll + measure ---------- */
function ScrollAndMeasure() {
  const detailsRef = useRef(null);
  const boxRef = useRef(null);
  const [size, setSize] = useState('Not measured');

  function measure() {
    if (!boxRef.current) return;
    const r = boxRef.current.getBoundingClientRect();
    setSize(`${Math.round(r.width)} × ${Math.round(r.height)} px`);
  }

  return (
    <div>
      <button onClick={() => detailsRef.current?.scrollIntoView({ behavior: 'smooth' })}>
        Go to details
      </button>
      <div ref={boxRef} className="box">A box to measure</div>
      <button onClick={measure}>Measure</button>
      <p>Size: {size}</p>
      <div className="tall">Scroll through this long area…</div>
      <section ref={detailsRef} className="details">
        <h3>Important details</h3>
        <p>The scroll-to button brought you here using scrollIntoView().</p>
      </section>
    </div>
  );
}

/* ---------- PART D: native dialog ---------- */
function ConfirmDialog() {
  const dialogRef = useRef(null);
  return (
    <div>
      <button onClick={() => dialogRef.current?.showModal()}>Open dialog</button>
      <dialog ref={dialogRef} aria-labelledby="dialog-title">
        <h3 id="dialog-title">Are you sure?</h3>
        <p>This is a native browser dialog.</p>
        <form method="dialog"><button>Close</button></form>
      </dialog>
      <p className="note">
        <code>showModal()</code> is a native DOM method. It opens the dialog in the browser's top
        layer, dims the page, traps keyboard focus and lets Escape close it. JSX can't call a
        method, so we reach the real element through a ref.
      </p>
    </div>
  );
}

/* ---------- PART E: stopwatch with timer ID in a ref ---------- */
function Stopwatch() {
  const [seconds, setSeconds] = useState(0);
  const intervalRef = useRef(null);

  function start() {
    if (intervalRef.current !== null) return; // blocks repeated Start clicks
    intervalRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
  }
  function stop() {
    if (intervalRef.current === null) return;
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  }
  function reset() { stop(); setSeconds(0); }

  // cleanup on unmount
  useEffect(() => () => {
    if (intervalRef.current !== null) clearInterval(intervalRef.current);
  }, []);

  return (
    <div>
      <p>Seconds: {seconds}</p>
      <button onClick={start}>Start</button>
      <button onClick={stop}>Stop</button>
      <button onClick={reset}>Reset</button>
    </div>
  );
}

/* ---------- PART F: React 19 ref prop ---------- */
function MyInput({ ref, label, ...props }) {
  return (
    <label>
      {label} <input ref={ref} {...props} />
    </label>
  );
}

function Form() {
  const nameRef = useRef(null);
  return (
    <div>
      <MyInput ref={nameRef} label="Full name" placeholder="Your name" />
      <button onClick={() => nameRef.current?.focus()}>Focus name</button>
    </div>
  );
}

/* Optional: expose only a small API instead of the whole DOM node */
export function LimitedInput({ ref }) {
  const innerRef = useRef(null);
  useImperativeHandle(ref, () => ({ focus: () => innerRef.current?.focus() }), []);
  return <input ref={innerRef} aria-label="Limited input" />;
}

/* ---------- PART G: tests (unmount, repeat Start, missing node) ---------- */
function Tests() {
  const [showWatch, setShowWatch] = useState(true);
  const missingRef = useRef(null); // never attached to anything
  const [msg, setMsg] = useState('');

  return (
    <div>
      <button onClick={() => setShowWatch(v => !v)}>
        {showWatch ? 'Unmount' : 'Mount'} stopwatch
      </button>
      {showWatch && <Stopwatch />}
      <button onClick={() => { missingRef.current?.focus(); setMsg('No error: optional chaining skipped the null ref.'); }}>
        Call focus on a missing node
      </button>
      <p>{msg}</p>
      <ul className="note">
        <li><b>Unmount:</b> start the stopwatch, then unmount it. The Console shows no
          "state update on unmounted component" warnings because cleanup cleared the interval.</li>
        <li><b>Repeated Start:</b> click Start five times; seconds still advance by 1, since the
          ref check blocks extra intervals.</li>
        <li><b>Missing node:</b> <code>ref.current</code> is null, so <code>?.</code> prevents
          "Cannot read properties of null".</li>
        <li><b>StrictMode:</b> in development, effects run setup → cleanup → setup. Our cleanup
          is safe to repeat; no "has mounted" flag is used to hide it.</li>
      </ul>
      <h3>Two situations where state beats refs</h3>
      <ol className="note">
        <li>Showing a value on screen (a counter, a stopwatch's seconds): the user must see
          changes, and only state triggers a render.</li>
        <li>Changing UI such as a CSS class or a filtered list: React must own the UI description,
          otherwise manual DOM changes conflict with React's.</li>
      </ol>
    </div>
  );
}

function Part({ title, children }) {
  return (
    <section className="part">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <main>
      <h1>Refs Lab</h1>
      <Part title="Part A · Variable vs state vs ref"><ComparisonTable /><RefCounter /></Part>
      <Part title="Part B · Focus an input"><SearchFocus /></Part>
      <Part title="Part C · Scroll and measure"><ScrollAndMeasure /></Part>
      <Part title="Part D · Native dialog"><ConfirmDialog /></Part>
      <Part title="Part E · Stopwatch"><Stopwatch /></Part>
      <Part title="Part F · Reusable MyInput (React 19 ref prop)"><Form /></Part>
      <Part title="Part G · Testing"><Tests /></Part>
    </main>
  );
}