import { useEffect, useMemo, useRef, useState } from "react";
import { antler, antlerPaths, fur, pines } from "./creature.js";
import { RM, rnd } from "./env.js";
import Fog from "./Fog.jsx";

/* The home hero. One memorable thing: an antlered shape in the pines whose eyes open
   once the page loads and then follow you (or drift, on a phone).
   Sequence on load: moonlight, eyes ignite, the warning is scratched in, the button appears. */

const SKULL = "M540 494L558 478Q600 468 642 478L660 494C692 522 704 562 700 604C696 652 664 678 652 722C644 762 636 802 626 842Q600 870 574 842C564 802 556 762 548 722C536 678 504 652 500 604C496 562 508 522 540 494Z";

export default function Hero({ onEnter, paused }) {
  const [go, setGo] = useState(RM);
  const flash = useRef(null);

  const art = useMemo(() => {
    const rack = antlerPaths(antler(7, 545, 540));
    const L = [[505, 650], [450, 672], [392, 712], [330, 768], [250, 828], [160, 888], [70, 948], [-20, 1010]];
    const mane = fur(5, L, 22, 12);
    const R = mane.map(([x, y]) => [1200 - x, y]);
    const body = `M${mane.map((p) => p.join(" ")).join("L")}L-20 1060L1220 1060L${R.reverse().map((p) => p.join(" ")).join("L")}Z`;
    return {
      rack,
      body,
      far: pines(3, { n: 26, x0: -40, x1: 1640, base: 720, hMin: 260, hMax: 420, wRatio: 0.28 }),
      mid: pines(9, { n: 18, x0: -40, x1: 1640, base: 760, hMin: 380, hMax: 560, wRatio: 0.26 }),
      nearL: pines(21, { n: 3, x0: -60, x1: 330, base: 800, hMin: 600, hMax: 780, wRatio: 0.24 }),
      nearR: pines(31, { n: 3, x0: 1270, x1: 1660, base: 800, hMin: 620, hMax: 800, wRatio: 0.24 }),
    };
  }, []);

  useEffect(() => { // start the sequence a beat after mount so the first paint is black
    if (RM) return;
    const t = setTimeout(() => setGo(true), 350);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => { // rare lightning
    if (RM || paused) return;
    let t;
    const bolt = () => {
      t = setTimeout(() => {
        flash.current?.animate([{ opacity: 0 }, { opacity: 0.55 }, { opacity: 0.08 }, { opacity: 0.4 }, { opacity: 0 }], { duration: 750 });
        bolt();
      }, rnd(9000, 16000));
    };
    const first = setTimeout(bolt, 4500);
    return () => { clearTimeout(t); clearTimeout(first); };
  }, [paused]);

  const Rack = ({ mirror }) => (
    <g transform={mirror ? "translate(1100 0) scale(-1 1)" : "translate(100 0)"}>
      <path d={art.rack.body} fill="url(#bone-dark)" />
      <path d={art.rack.rim} className="rim" />
    </g>
  );

  return (
    <section className={"hero" + (go ? " go" : "") + (paused ? " paused" : "")} id="top" aria-labelledby="hero-title">
      <div className="sky" />

      <svg className="forest far" viewBox="0 0 1600 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d={art.far} /></svg>
      <svg className="forest mid" viewBox="0 0 1600 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d={art.mid} /></svg>

      <svg className="beast" viewBox="0 0 1200 1000" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        <defs>
          <radialGradient id="moon-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#bfd3d6" stopOpacity=".5" /><stop offset=".45" stopColor="#6f8f96" stopOpacity=".18" /><stop offset="1" stopColor="#6f8f96" stopOpacity="0" /></radialGradient>
          <radialGradient id="moon-face" cx="42%" cy="38%" r="70%"><stop offset="0" stopColor="#eef3f1" /><stop offset=".6" stopColor="#b3bfc0" /><stop offset="1" stopColor="#7d8a8e" /></radialGradient>
          <radialGradient id="eye-halo" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#dff6ff" stopOpacity=".85" /><stop offset=".35" stopColor="#9fdcff" stopOpacity=".3" /><stop offset="1" stopColor="#9fdcff" stopOpacity="0" /></radialGradient>
          <linearGradient id="bone-dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f181b" /><stop offset="1" stopColor="#040607" /></linearGradient>
          <radialGradient id="fur-fill" cx="50%" cy="20%" r="85%"><stop offset="0" stopColor="#030607" /><stop offset=".55" stopColor="#081012" /><stop offset="1" stopColor="#101d20" /></radialGradient>
          <linearGradient id="skull-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c1417" /><stop offset="1" stopColor="#020405" /></linearGradient>
          <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
        </defs>

        <circle className="moon-glow" cx="600" cy="300" r="420" fill="url(#moon-glow)" />
        <circle cx="600" cy="300" r="112" fill="url(#moon-face)" />
        <g className="craters" fill="#5d6b70" opacity=".35"><ellipse cx="560" cy="270" rx="26" ry="20" /><ellipse cx="640" cy="330" rx="34" ry="24" /><ellipse cx="610" cy="250" rx="12" ry="9" /><ellipse cx="548" cy="335" rx="14" ry="11" /></g>

        <g className="beast-body">
          <path d={art.body} fill="url(#fur-fill)" className="fur" />
          <g className="head">
            <Rack /><Rack mirror />
            {/* ears */}
            <path d="M512 556C456 536 396 538 344 568C398 626 462 640 516 622Z" fill="#050809" className="edge" />
            <path d="M688 556C744 536 804 538 856 568C802 626 738 640 684 622Z" fill="#050809" className="edge" />
            <path d={SKULL} fill="url(#skull-fill)" className="edge" />
            <path d="M600 486V560M512 566Q548 536 594 590M688 566Q652 536 606 590M522 620C532 672 562 700 568 748M678 620C668 672 638 700 632 748" className="bone-line" />
            <path d="M586 770Q592 800 596 826M614 770Q608 800 604 826" className="nose" />
            <g className="eyes">
              <g className="track">
                <circle className="halo" cx="548" cy="594" r="86" fill="url(#eye-halo)" />
                <circle className="halo" cx="652" cy="594" r="86" fill="url(#eye-halo)" />
                <g className="lid">
                  <path d="M507 581Q546 555 589 607Q546 624 507 581Z" fill="#05090b" />
                  <path d="M693 581Q654 555 611 607Q654 624 693 581Z" fill="#05090b" />
                  <path className="eye" d="M515 582Q546 566 582 604Q546 614 515 582Z" />
                  <path className="eye" d="M685 582Q654 566 618 604Q654 614 685 582Z" />
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>

      <svg className="forest near" viewBox="0 0 1600 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d={art.nearL} /><path d={art.nearR} /></svg>

      <Fog active={!paused} className="hero-fog" strength={1.6} />
      <div className="shade" />
      <div className="flash" ref={flash} />

      <div className="hero-copy">
        <p className="presents">CodeCell presents</p>
        <h1 id="hero-title">
          <span className="wordmark">TSEC HACKS</span>
          <span className="scratch" data-text="DON'T GO">DON'T GO</span>
          <span className="sub">to the village.</span>
        </h1>
        <div className="hero-actions">
          <a className="btn-blood" href="#warning">Why not?</a>
          <button className="btn-ghost" onClick={onEnter}>I’m going anyway</button>
        </div>
      </div>

    </section>
  );
}
