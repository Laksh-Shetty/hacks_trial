import { Suspense, lazy, useCallback, useRef, useState } from "react";
import Home from "./Home.jsx";
import { usePointerLight } from "./usePointerLight.js";
import { sleep } from "./env.js";

// The village is its own chunk: the website loads fast, and the village (and its pictures) loads on demand.
const loadVillage = () => import("./Village.jsx");
const Village = lazy(loadVillage);

export default function App() {
  const [mode, setMode] = useState("site"); // site | village
  const [veil, setVeil] = useState(""); // "" | "on" | "flash"
  const y = useRef(0);
  const busy = useRef(false);
  usePointerLight();

  /* cross between the two worlds under a black curtain */
  const cross = useCallback(async (to) => {
    if (busy.current) return;
    busy.current = true;
    if (to === "village") {
      y.current = scrollY;
      loadVillage();
      setVeil("flash"); await sleep(120);
      setVeil("on"); await sleep(750);
      document.documentElement.classList.add("in-village");
      setMode("village"); await sleep(120);
      setVeil("");
    } else {
      setVeil("on"); await sleep(750);
      document.documentElement.classList.remove("in-village");
      setMode("site");
      requestAnimationFrame(() => scrollTo({ top: y.current, behavior: "instant" }));
      await sleep(120); setVeil("");
    }
    busy.current = false;
  }, []);

  const village = mode === "village";
  return (
    <>
      {/* shared SVG filter: makes lettering look cut rather than typed */}
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <filter id="rough" x="-5%" y="-10%" width="110%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035 0.06" numOctaves="3" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      <div className="site" inert={village ? "" : undefined} aria-hidden={village || undefined}>
        <Home onEnter={() => cross("village")} paused={village} />
      </div>

      {village && (
        <Suspense fallback={<div className="curtain on" />}>
          <div className="village-root"><Village onLeave={() => cross("site")} /></div>
        </Suspense>
      )}

      <div className={"curtain" + (veil ? " " + veil : "")} />
    </>
  );
}
