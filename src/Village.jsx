import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { SC, HS, BACK, ROOMS, GLOW, FX } from "./data.js";
import * as A from "./audio.js";
import { RM, TOUCH, rnd, sleep } from "./env.js";
import Fog from "./Fog.jsx";

const KEYS = ["ext", "doors", "foyer", "corridor", "parlor", "nursery", "kitchen", "banquet", "attic", "face"];
const CRIT = ["ext", "doors", "foyer"];
const $ = (s) => document.querySelector(s);
const LAMPS = ["Dim", "Bright", "Brightest"];
const Chevron = ({ dir }) => <svg viewBox="0 0 12 20" width="12" height="20" aria-hidden="true"><path d={dir < 0 ? "M10 2L2 10l8 8" : "M2 2l8 8-8 8"} fill="none" stroke="currentColor" strokeWidth="2.4" /></svg>;

/* A full-bleed picture. The image URL comes from a CSS variable set once at load. */
const Bg = ({ k, c = "", children }) => <div className={"bg " + c} style={{ backgroundImage: `var(--i-${k})` }}>{children}</div>;

/* The words for a scene: one block, so nothing can overlap. */
function Panel({ c }) {
  return (
    <>
      <div className={"scrim " + c.side} />
      <div className={"panel " + c.side}>
        <p className="kick">{c.kick}</p>
        <h2>{c.title}</h2>
        {c.tag && <p className="tag">{c.tag}</p>}
        {c.rows && <dl className="rows">{c.rows.map((r) => <div key={r[0]}><dt>{r[0]}</dt><dd>{r[1]}</dd></div>)}</dl>}
        {c.cta && (c.cta[1].startsWith("http")
          ? <a className="btn-blood" href={c.cta[1]}>{c.cta[0]}</a>
          : <button className="btn-blood" data-go={c.cta[1]}>{c.cta[0]}</button>)}
        {c.foot && <p className="foot-note">{c.foot}</p>}
      </div>
    </>
  );
}

const Scene = ({ id, c, on, show }) => (
  <section id={id} className={"scene" + (on ? " on" : "") + (show ? " show" : "")}>
    <div className="frame" style={{ "--fx": FX[id] }}>
      <Bg k={c.img} c="kb">
        {(GLOW[id] || []).map((g, i) => (
          <i key={i} className="gl" style={{ left: g[0] - g[2] / 2 + "%", top: g[1] - g[3] / 2 + "%", width: g[2] + "%", height: g[3] + "%", "--c": g[4], animationDelay: -i * 1.3 + "s" }} />
        ))}
      </Bg>
    </div>
    <Panel c={c} />
  </section>
);

export default function Village({ onLeave }) {
  const [stage, setStage] = useState("warn"); // warn: the last-chance screen, in: exploring
  const [prog, setProg] = useState(0), [ready, setReady] = useState(false);
  const [cur, setCur] = useState(null), [on, setOn] = useState([]), [shown, setShown] = useState(null), [seen, setSeen] = useState([]);
  const [snd, setSnd] = useState(true), [scares, setScares] = useState(!RM), [lamp, setLamp] = useState(TOUCH ? 2 : 1);
  const [jumping, setJumping] = useState(false), [dark, setDark] = useState(false), [menu, setMenu] = useState(false);
  const R = useRef({ busy: false, cur: null, opened: false, scared: false, t: 0, scares: !RM });
  const H = useRef({});
  R.current.scares = scares;

  /* preload every picture, report progress, unlock the entrance once the first three are in */
  useEffect(() => {
    const st = document.documentElement.style;
    let n = 0, crit = 0;
    KEYS.forEach((k) => {
      const u = new URL(`${import.meta.env.BASE_URL}img/${k}.jpg`, location.href).href;
      st.setProperty("--i-" + k, `url(${u})`);
      const im = new Image();
      im.onload = im.onerror = () => {
        n++; if (CRIT.includes(k)) crit++;
        setProg(Math.round((n / KEYS.length) * 100));
        if (crit >= CRIT.length) setReady(true);
      };
      im.src = u;
    });
    return () => clearTimeout(R.current.t);
  }, []);

  const jump = useCallback(() => {
    if (!R.current.scares) return;
    setJumping(true); A.scream(); document.body.classList.add("shake");
    setTimeout(() => { setJumping(false); document.body.classList.remove("shake"); }, 1000);
  }, []);

  /* move to another scene with one of four transitions: dive, slide, door, fade */
  const go = useCallback(async (id, o = {}) => {
    const r = R.current;
    if (r.busy || id === r.cur) return;
    r.busy = true; clearTimeout(r.t);
    flushSync(() => { setOn([r.cur, id].filter(Boolean)); setShown(null); });
    const a = r.cur && document.getElementById(r.cur), b = document.getElementById(id);
    b.style.zIndex = 2; if (a) a.style.zIndex = 1;
    const d = o.d || 1100, t = RM ? "fade" : o.type || "dive";
    const f = { duration: d, easing: "cubic-bezier(.65,0,.25,1)", fill: "both" }, ps = [];
    const an = (el, k) => el && ps.push(el.animate(k, f));
    if (t === "slide") {
      const s = o.dir || 1;
      an(b, [{ transform: `translateX(${s * 100}%)` }, { transform: "none" }]);
      an(a, [{ transform: "none", filter: "brightness(1)" }, { transform: `translateX(${-s * 35}%)`, filter: "brightness(.25)" }]);
    } else if (t === "door") {
      a.style.transformOrigin = `${o.ox}% ${o.oy}%`;
      an(a, [{ transform: "scale(1)", filter: "brightness(1)", opacity: 1 }, { transform: "scale(3.6)", filter: "brightness(2.4)", opacity: 1, offset: 0.75 }, { transform: "scale(4.6)", filter: "brightness(3)", opacity: 0 }]);
      an(b, [{ opacity: 0, transform: "scale(1.35)", filter: "brightness(2)" }, { opacity: 0, offset: 0.55 }, { opacity: 1, transform: "scale(1)", filter: "brightness(1)" }]);
    } else if (t === "fade") an(b, [{ opacity: 0 }, { opacity: 1 }]);
    else {
      an(a, [{ transform: "scale(1)", opacity: 1, filter: "blur(0)" }, { transform: "scale(1.1)", opacity: 1, offset: 0.5 }, { transform: "scale(1.35)", opacity: 0, filter: "blur(10px)" }]);
      an(b, [{ transform: "scale(.9)", opacity: 0, filter: "blur(10px) brightness(.4)" }, { opacity: 0.7, offset: 0.45, filter: "blur(3px) brightness(.7)" }, { opacity: 0.3, offset: 0.55 }, { transform: "scale(1)", opacity: 1, filter: "none" }]);
    }
    setTimeout(() => setShown(id), d * 0.5);
    await Promise.all(ps.map((p) => p.finished.catch(() => 0)));
    flushSync(() => setOn([id]));
    ps.forEach((p) => p.cancel()); b.style.zIndex = "";
    if (a) { a.style.zIndex = ""; a.style.transformOrigin = ""; if (a.id === "doors") resetDoors(); }
    r.cur = id; r.busy = false; setCur(id); setSeen((s) => (s.includes(id) ? s : [...s, id])); setShown(id);
    if (id === "nursery" && !r.scared && r.scares) { r.scared = true; r.t = setTimeout(() => R.current.cur === "nursery" && jump(), 4500); }
  }, [jump]);

  const resetDoors = () => {
    document.querySelectorAll("#doors .dwrap,#doors .half,#doors .glow,#doors .foy").forEach((x) => x.getAnimations().forEach((a) => a.cancel()));
    const h = $("#doors .hint"); if (h) h.style.opacity = 1;
  };

  const openDoors = async () => {
    const r = R.current; if (r.busy || r.opened || r.cur !== "doors") return;
    r.opened = r.busy = true; A.creak();
    const d = $("#doors"), o = { duration: 2600, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" };
    $("#doors .hint").style.opacity = 0;
    $("#doors .half.l").animate([{ transform: "rotateY(0)" }, { transform: "rotateY(78deg)" }], o);
    $("#doors .half.r").animate([{ transform: "rotateY(0)" }, { transform: "rotateY(-78deg)" }], o);
    $("#doors .glow").animate([{ opacity: 0.2 }, { opacity: 1 }], o);
    $("#doors .foy").animate([{ transform: "scale(1.25)", filter: "brightness(.3)" }, { transform: "scale(1.04)", filter: "brightness(1)" }], o);
    await sleep(2000);
    d.querySelector(".dwrap").animate([{ transform: "scale(1)", opacity: 1 }, { transform: "scale(1.9)", opacity: 0 }], { duration: 1100, easing: "ease-in", fill: "forwards" });
    await sleep(900); r.busy = r.opened = false;
    await go("foyer", { type: "fade", d: 800 });
  };

  const toAttic = async () => {
    const r = R.current; if (r.busy) return; r.busy = true;
    if (r.scares && !RM) { setDark(true); A.thud(); await sleep(800); jump(); await sleep(1000); setDark(false); }
    r.busy = false; await go("attic", { type: "fade", d: 1800 });
  };
  const slide = (dir) => { const c = R.current.cur; if (!ROOMS.includes(c)) return; go(ROOMS[(ROOMS.indexOf(c) + dir + ROOMS.length) % ROOMS.length], { type: "slide", dir, d: 1000 }); };
  const back = () => { const c = R.current.cur; if (c && BACK[c]) go(BACK[c][0]); };
  const leave = () => { clearTimeout(R.current.t); A.stopAudio(); onLeave(); };

  const onClick = (e) => {
    if (menu && !e.target.closest(".settings,.set-btn")) setMenu(false);
    if (stage !== "in") return;
    if (e.target.closest(".doorhit")) return openDoors();
    const g = e.target.closest("[data-go]"); if (!g || R.current.busy) return;
    const id = g.dataset.go;
    if (id === "attic") return toAttic();
    if (g.classList.contains("hs") || g.classList.contains("dli")) {
      const b = g.getBoundingClientRect(); A.knock();
      return go(id, { type: "door", d: 1500, ox: Math.min(100, Math.max(0, ((b.left + b.width / 2) / innerWidth) * 100)), oy: Math.min(100, Math.max(0, ((b.top + b.height / 2) / innerHeight) * 100)) });
    }
    go(id);
  };
  H.current = { slide, back, openDoors, menu, setMenu, leave };

  /* keyboard, swipe and wheel (only while exploring) */
  useEffect(() => {
    if (stage !== "in") return;
    let sx = null, wt = 0;
    const kd = (e) => {
      const h = H.current, c = R.current.cur;
      if (e.key === "ArrowRight") h.slide(1); else if (e.key === "ArrowLeft") h.slide(-1);
      else if (e.key === "Escape") { if (h.menu) h.setMenu(false); else h.back(); }
      else if ((e.key === "Enter" || e.key === " ") && c === "doors" && document.activeElement.tagName !== "BUTTON") { e.preventDefault(); h.openDoors(); }
    };
    const pd = (e) => { if (!e.target.closest(".bar,.settings,.topbar")) sx = e.clientX; };
    const pu = (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 70) H.current.slide(e.clientX < sx ? 1 : -1); sx = null; };
    const wh = (e) => { if (Date.now() - wt < 1100 || Math.abs(e.deltaY) + Math.abs(e.deltaX) < 40) return; wt = Date.now(); H.current.slide((e.deltaY || e.deltaX) > 0 ? 1 : -1); };
    addEventListener("keydown", kd); addEventListener("pointerdown", pd); addEventListener("pointerup", pu); addEventListener("wheel", wh, { passive: true });
    return () => { removeEventListener("keydown", kd); removeEventListener("pointerdown", pd); removeEventListener("pointerup", pu); removeEventListener("wheel", wh); };
  }, [stage]);

  useEffect(() => { // lightning over the exterior
    let t;
    const bolt = () => {
      t = setTimeout(() => {
        const c = R.current.cur;
        if (!RM && (c === "gate" || c === "doors")) { $("#flash")?.animate([{ opacity: 0 }, { opacity: 0.6 }, { opacity: 0.05 }, { opacity: 0.45 }, { opacity: 0 }], { duration: 700 }); A.thunder(); }
        bolt();
      }, rnd(8000, 14000));
    };
    bolt();
    return () => clearTimeout(t);
  }, []);

  const begin = () => { A.initAudio(); A.setSound(snd); setStage("in"); go("gate", { type: "fade", d: 2400 }); };

  const rm = ROOMS.includes(cur), bk = cur && BACK[cur];
  const heading = cur && (SC[cur]?.title || (cur === "corridor" ? "Choose a door" : "The front doors"));

  return (
    <div className={`village lamp-${lamp + 1}` + (TOUCH ? " touch" : "")} onClick={onClick}>
      <div id="stage">
        {Object.keys(SC).map((id) => <Scene key={id} id={id} c={SC[id]} on={on.includes(id)} show={shown === id} />)}

        <section id="doors" className={"scene" + (on.includes("doors") ? " on" : "") + (shown === "doors" ? " show" : "")}>
          <div className="frame" style={{ "--fx": FX.doors }}>
            <Bg k="foyer" c="foy" /><div className="glow" />
            <div className="dwrap"><div className="half l"><Bg k="doors" /></div><div className="half r"><Bg k="doors" /></div></div>
            <button className="doorhit" aria-label="Open the doors" />
          </div>
          <div className="scrim b" />
          <div className="panel bt"><p className="kick">The front doors</p><h2>Nobody knocks</h2></div>
          <p className="hint">{TOUCH ? "Tap the doors" : "Touch the doors"}</p>
        </section>

        <section id="corridor" className={"scene" + (on.includes("corridor") ? " on" : "") + (shown === "corridor" ? " show" : "")}>
          <div className="frame" style={{ "--fx": FX.corridor }}>
            <Bg k="corridor" c="kb">
              {HS.map((h) => <button key={h[0]} className="hs" data-go={h[0]} style={{ left: h[2] + "%", top: h[3] + "%", width: h[4] + "%", height: h[5] + "%" }} aria-label={h[1]}><span>{h[1]}</span></button>)}
            </Bg>
          </div>
          <div className="scrim t" />
          <div className="panel top"><p className="kick">The corridor</p><h2>Choose a door</h2><p className="tag">Five doors. Tap one to open it. The ones at the end are not alone.</p></div>
          <div className="doorlist">{HS.map((h) => <button key={h[0]} className="dli" data-go={h[0]}>{h[1]}</button>)}</div>
        </section>
      </div>

      <Fog active className="v-fog" tint="170,185,210" />
      <div id="lantern" /><div className="vig" /><div className="grain" />
      <div id="flash" /><div id="dark" style={{ opacity: dark ? 1 : 0 }} /><div id="jump" className={jumping ? "on" : ""} />

      {stage === "in" && (
        <>
          <div className="topbar">
            <button className="hud-btn" onClick={leave}>Leave the village</button>
            <button className="hud-btn set-btn" aria-expanded={menu} onClick={() => setMenu(!menu)}>Settings</button>
            {menu && (
              <div className="settings" role="menu">
                <button role="menuitemcheckbox" aria-checked={snd} onClick={() => { setSnd(!snd); A.setSound(!snd); }}><span>Sound</span><b>{snd ? "On" : "Off"}</b></button>
                <button role="menuitemcheckbox" aria-checked={scares} onClick={() => setScares(!scares)}><span>Scares</span><b>{scares ? "On" : "Off"}</b></button>
                <button role="menuitem" onClick={() => setLamp((lamp + 1) % 3)}><span>Lamp</span><b>{LAMPS[lamp]}</b></button>
              </div>
            )}
          </div>

          <div className="bar">
            <div className="bar-l">{bk && <button className="hud-btn" onClick={back}>{BACK[cur][1].replace("‹ ", "")}</button>}</div>
            <div className="bar-c">{rm && <div id="pips">{ROOMS.map((r) => <i key={r} className={r === cur ? "on" : seen.includes(r) ? "v" : ""} />)}</div>}</div>
            <div className="bar-r">{rm && <><button className="arr" aria-label="Previous room" onClick={() => slide(-1)}><Chevron dir={-1} /></button><button className="arr" aria-label="Next room" onClick={() => slide(1)}><Chevron dir={1} /></button></>}</div>
          </div>
        </>
      )}
      <div className="sr" aria-live="polite">{heading}</div>

      {stage === "warn" && (
        <div className="warn" role="dialog" aria-labelledby="warn-h">
          <h1 id="warn-h">Last chance.</h1>
          <p>Headphones on. Open every door. Something will notice.</p>
          <p className="cw">Contains sudden scares, flashing light and loud sound.</p>
          <button className="toggle" onClick={() => setScares(!scares)} aria-pressed={scares}>Scares: {scares ? "on" : "off"}</button>
          <div className="warn-actions">
            <button className="btn-ghost" onClick={leave}>Turn back</button>
            <button className="btn-blood" disabled={!ready} onClick={begin}>{ready ? "Step inside" : `Loading ${prog}%`}</button>
          </div>
        </div>
      )}
    </div>
  );
}
