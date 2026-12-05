import { useEffect } from "react";
import { TOUCH } from "./env.js";

/* Writes the pointer position into CSS variables on <html>:
     --px / --py  : -1..1 (used for parallax and for the creature's eyes)
     --mx / --my  : where the lantern sits, in vw / vh
   When nobody is pointing (phones, or a desktop left idle) it drifts on its own,
   so the light and the eyes are never dead. */
export function usePointerLight() {
  useEffect(() => {
    let tx = 0.5, ty = 0.45, cx = 0.5, cy = 0.45, last = -1e9, id;
    const move = (e) => { tx = e.clientX / innerWidth; ty = e.clientY / innerHeight; last = performance.now(); };
    addEventListener("pointermove", move);
    addEventListener("pointerdown", move);
    const st = document.documentElement.style;
    const loop = (t) => {
      if (t - last > (TOUCH ? 1500 : 5000)) {
        const s = t / 1000;
        tx = 0.5 + 0.32 * Math.sin(s * 0.45) + 0.1 * Math.sin(s * 1.1);
        ty = 0.45 + 0.25 * Math.sin(s * 0.37 + 1.3);
      }
      cx += (tx - cx) * 0.05;
      cy += (ty - cy) * 0.05;
      st.setProperty("--px", ((cx - 0.5) * 2).toFixed(3));
      st.setProperty("--py", ((cy - 0.5) * 2).toFixed(3));
      st.setProperty("--mx", (cx * 100).toFixed(1) + "vw");
      st.setProperty("--my", (cy * 100).toFixed(1) + "vh");
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(id);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", move);
    };
  }, []);
}
