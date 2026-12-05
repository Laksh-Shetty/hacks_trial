import { useEffect, useRef } from "react";
import { rnd } from "./env.js";

/* Drifting fog banks and floating dust on a half-resolution canvas.
   `active` pauses the loop when the layer is hidden (saves battery on phones). */
export default function Fog({ active = true, className = "", tint = "170,190,205", dust = "255,205,150", strength = 1 }) {
  const ref = useRef();
  useEffect(() => {
    if (!active) return;
    const c = ref.current, x = c.getContext("2d");
    let w, h, id;
    const fit = () => { w = c.width = Math.max(2, c.clientWidth >> 1); h = c.height = Math.max(2, c.clientHeight >> 1); };
    fit();
    addEventListener("resize", fit);
    const n = innerWidth < 700 ? 5 : 9;
    const banks = [...Array(n)].map(() => ({ x: rnd(0, 500), y: rnd(0.4, 1) * 300, r: rnd(120, 300), s: rnd(0.1, 0.35), a: rnd(0.05, 0.12) * strength }));
    const motes = [...Array(n * 5)].map(() => ({ x: rnd(0, 700), y: rnd(0, 400), r: rnd(1, 2.4), s: rnd(0.15, 0.5), a: rnd(0, 6), o: rnd(0.2, 0.6) }));
    const tick = () => {
      x.clearRect(0, 0, w, h);
      banks.forEach((b) => {
        b.x += b.s;
        if (b.x - b.r > w) b.x = -b.r;
        const y = b.y % h, g = x.createRadialGradient(b.x, y, 0, b.x, y, b.r);
        g.addColorStop(0, `rgba(${tint},${b.a})`);
        g.addColorStop(1, `rgba(${tint},0)`);
        x.fillStyle = g;
        x.fillRect(b.x - b.r, y - b.r, b.r * 2, b.r * 2);
      });
      motes.forEach((p) => {
        p.y -= p.s; p.x += Math.sin((p.a += 0.01)) * 0.3;
        if (p.y < 0) { p.y = h; p.x = rnd(0, w); }
        x.fillStyle = `rgba(${dust},${p.o})`;
        x.fillRect(p.x, p.y, p.r, p.r);
      });
      id = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(id); removeEventListener("resize", fit); };
  }, [active, tint, dust, strength]);
  return <canvas className={"fog " + className} ref={ref} aria-hidden="true" />;
}
