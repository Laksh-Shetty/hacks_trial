import { useEffect, useRef, useState } from "react";
import Hero from "./Hero.jsx";
import Retro from "./Retro.jsx";
import { EVENT, FORM, STEPS, STILLS } from "./data.js";

const LINKS = [["The warning", "#warning"], ["Survive the night", "#survive"], ["Photographs", "#photographs"], ["The facts", "#facts"]];
const img = (k) => `${import.meta.env.BASE_URL}img/${k}.jpg`;

function Nav({ onEnter }) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setSolid(scrollY > 40);
    on(); addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <header className={"nav" + (solid || open ? " solid" : "")}>
      <a className="brand" href="#top" onClick={() => setOpen(false)}>TSEC HACKS</a>
      <nav className={"links" + (open ? " open" : "")} aria-label="Main">
        {LINKS.map(([t, h]) => <a key={h} href={h} onClick={() => setOpen(false)}>{t}</a>)}
      </nav>
      <button className="enter-sm" onClick={onEnter}>Enter the village</button>
      <button className="burger" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)}><i /><i /><i /></button>
    </header>
  );
}

function Stills() {
  const rail = useRef();
  // circular: past the last photograph it loops to the first, and back
  const step = (d) => {
    const r = rail.current, max = r.scrollWidth - r.clientWidth;
    if (d > 0 && r.scrollLeft >= max - 80) r.scrollTo({ left: 0, behavior: "smooth" });
    else if (d < 0 && r.scrollLeft <= 6) r.scrollTo({ left: max, behavior: "smooth" });
    else r.scrollBy({ left: d * r.clientWidth * 0.8, behavior: "smooth" });
  };
  return (
    <section className="stills" id="photographs" aria-labelledby="ph-h">
      <div className="wrap">
        <h2 id="ph-h" className="h-old">Photographs from the village</h2>
        <p className="lede">Taken by the last team. The camera was recovered. The team was not asked about it.</p>
      </div>
      <div className="rail-wrap">
        <button className="rail-btn l" aria-label="Previous photographs" onClick={() => step(-1)}><svg viewBox="0 0 12 20"><path d="M10 2L2 10l8 8" /></svg></button>
        <ul className="rail" ref={rail} tabIndex={0} aria-label="Photographs">
          {STILLS.map((s) => (
            <li key={s.img}>
              <figure>
                <img src={img(s.img)} alt="" loading="lazy" width="1600" height="907" />
                <figcaption>{s.cap}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <button className="rail-btn r" aria-label="Next photographs" onClick={() => step(1)}><svg viewBox="0 0 12 20"><path d="M2 2l8 8-8 8" /></svg></button>
      </div>
    </section>
  );
}

export default function Home({ onEnter, paused }) {
  return (
    <div className="home">
      <Nav onEnter={onEnter} />
      <main>
        <Hero onEnter={onEnter} paused={paused} />

        <section className="warning" id="warning" aria-labelledby="w-h">
          <div className="wrap">
            <h2 id="w-h" className="h-old">Someone left a note on the road</h2>
            <p className="lede">Read it before you decide. The pack on the left is what you would take with you.</p>
          </div>
          <div className="desk"><Retro onEnter={onEnter} /></div>
        </section>

        <section className="survive" id="survive" aria-labelledby="s-h" style={{ "--bg": `url(${img("ext")})` }}>
          <div className="wrap">
            <h2 id="s-h" className="h-scratch"><span className="red">To survive the night,</span><span className="gold">you must</span></h2>
            <ol className="steps">
              {STEPS.map((s) => (
                <li key={s.n}>
                  <p className="step-n">Step {s.n}</p>
                  <h3>{s.head}</h3>
                  <p>{s.text}</p>
                  {s.act && (s.act[1] === "form"
                    ? <a className="btn-line" href={FORM}>{s.act[0]}</a>
                    : <button className="btn-line" onClick={onEnter}>{s.act[0]}</button>)}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <Stills />

        <section className="facts" id="facts" aria-labelledby="f-h">
          <div className="wrap narrow">
            <h2 id="f-h" className="h-scratch big"><span className="red">You read it.</span><span className="gold">You’re still here.</span></h2>
            <button className="btn-blood huge" onClick={onEnter}>Enter the village</button>
            <p className="cw">Contains sudden scares, flashing light and loud sound. You can switch them off once you are inside.</p>
          </div>

          <div className="billing" aria-label="Event details">
            <p className="b-title">CodeCell, TSEC presents</p>
            <p className="b-big">A TSEC HACKS production</p>
            <dl>
              <div><dt>When</dt><dd>{EVENT.when}</dd></div>
              <div><dt>Where</dt><dd>{EVENT.where}</dd></div>
              <div><dt>Format</dt><dd>24 hours, no internet</dd></div>
              <div><dt>Who</dt><dd>Students from any college, in teams of 2 to 4</dd></div>
              <div><dt>Cost</dt><dd>Free, food included</dd></div>
              <div><dt>Hosted by</dt><dd>{EVENT.host}</dd></div>
            </dl>
          </div>
        </section>
      </main>

      <footer className="foot">
        <p>© 2027 CodeCell, TSEC. All rights reserved by whatever lives in the village.</p>
        <p>Questions? <a href={`mailto:${EVENT.email}`}>{EVENT.email}</a></p>
      </footer>
    </div>
  );
}
