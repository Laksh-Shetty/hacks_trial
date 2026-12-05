import { useEffect, useRef, useState } from "react";
import { ROAD } from "./data.js";
import { RM } from "./env.js";

/* The "note on the road": a small playable window in the style of 1980s Macintosh adventure games.
   It explains the warning in-fiction, and its inventory is the real packing list. */

const ICONS = {
  laptop: ["..############..", "..#..........#..", "..#..........#..", "..#..........#..", "..#..........#..", "..#..........#..", "..############..", ".##############.", "################", "################"],
  plug: ["...##....##...", "...##....##...", "...##....##...", ".############.", ".#..........#.", ".#..........#.", ".############.", "....######....", ".....####.....", ".....####.....", "......##......", "......##......"],
  card: ["################", "#..............#", "#.####..#####..#", "#.#..#.........#", "#.#..#..#####..#", "#.####.........#", "#......#####...#", "#..............#", "################"],
  bag: ["...##########...", "..#..........#..", ".#............#.", ".#..#......#..#.", ".#..#......#..#.", ".#..#......#..#.", ".#..#......#..#.", ".#............#.", "..#..........#..", "...##########..."],
};

function Icon({ rows }) {
  const w = rows[0].length;
  let d = "";
  rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === "#") d += `M${x} ${y}h1v1h-1z`; }));
  return <svg viewBox={`0 0 ${w} ${rows.length}`} width={w * 3} height={rows.length * 3} shapeRendering="crispEdges" aria-hidden="true"><path d={d} fill="currentColor" /></svg>;
}

/* One line of the story, typed out once when it first appears */
function Line({ text, instant, onTick }) {
  const [n, setN] = useState(instant ? text.length : 0);
  useEffect(() => {
    if (instant) return;
    const id = setInterval(() => setN((v) => { if (v >= text.length) { clearInterval(id); return v; } return v + 1; }), 16);
    return () => clearInterval(id);
  }, [text, instant]);
  useEffect(() => onTick?.(), [n]);
  return <p>{text.slice(0, n)}</p>;
}

export default function Retro({ onEnter }) {
  const [log, setLog] = useState([]);
  const [scene, setScene] = useState("ext");
  const [opened, setOpened] = useState(false); // the way south
  const [picked, setPicked] = useState(null);
  const idx = useRef({});
  const box = useRef(), pane = useRef();
  const started = useRef(false);

  const say = (...lines) => setLog((l) => [...l, ...lines.map((t) => ({ id: Math.random(), t }))].slice(-10));

  useEffect(() => { // start when the window scrolls into view
    const el = box.current;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) { started.current = true; say(...ROAD.intro); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const stick = () => { const p = pane.current; if (p) p.scrollTop = p.scrollHeight; };
  const cycle = (k, arr) => { const i = (idx.current[k] || 0) % arr.length; idx.current[k] = i + 1; return arr[i]; };

  const verb = (k) => {
    setPicked(null);
    if (k === "go") {
      if (!opened) { setOpened(true); setScene("doors"); say(ROAD.go[0]); } else say(ROAD.go[1]);
      return;
    }
    say(cycle(k, ROAD.verbs[k]));
  };
  const item = (it) => { setPicked(it.id); say(`${it.name}. ${it.text}`); };

  const VERBS = [["examine", "Examine"], ["open", "Open"], ["speak", "Speak"], ["consume", "Consume"], ["hit", "Hit"], ["go", "Go"]];

  return (
    <div className="mac" ref={box}>
      <div className="mac-menu" aria-hidden="true"><span className="apple" /><b>File</b><i>Edit</i><i>Special</i><b>Font</b></div>

      <div className="mac-grid">
        <section className="win inv" aria-label="Inventory">
          <h3 className="win-title"><span>Inventory</span></h3>
          <div className="inv-items">
            {ROAD.items.map((it) => (
              <button key={it.id} className={"item" + (picked === it.id ? " on" : "")} onClick={() => item(it)} aria-label={it.name} title={it.name}>
                <Icon rows={ICONS[it.id]} />
              </button>
            ))}
          </div>
        </section>

        <div className="stage">
          <div className="verbs" role="group" aria-label="Actions">
            {VERBS.map(([k, label]) => <button key={k} onClick={() => verb(k)} className={k === "go" && opened ? "hot" : ""}>{label}</button>)}
          </div>
          <h3 className="scene-title">{scene === "ext" ? "Road" : "Gate"}</h3>
          <div className="scene-img"><img src={`${import.meta.env.BASE_URL}img/mac-${scene}.png`} alt="" width="384" height="218" /></div>
        </div>

        <section className="win exits" aria-label="Exits">
          <h3 className="win-title inv-t"><span>Exits</span></h3>
          <div className="exit-grid">
            <i className="n" />
            <i className="w" />
            <i className="e" />
            <button className={"s" + (opened ? " open" : "")} disabled={!opened} onClick={onEnter} aria-label="South: the village" title={opened ? "South: the village" : ""} />
          </div>
        </section>
      </div>

      <div className="mac-text">
        <h3 className="win-title"><span>note.txt</span></h3>
        <div className="log" ref={pane} aria-live="polite">
          {log.map((l) => <Line key={l.id} text={l.t} instant={RM} onTick={stick} />)}
          {opened && <button className="mac-enter" onClick={onEnter} onAnimationEnd={stick}>Enter the village</button>}
        </div>
      </div>
    </div>
  );
}
