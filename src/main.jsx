import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Fonts are bundled locally (works offline, no layout shift from a late Google Fonts load)
import "@fontsource/metal-mania";
import "@fontsource/im-fell-english/400.css";
import "@fontsource/im-fell-english/400-italic.css";
import "@fontsource/pixelify-sans/400.css";
import "@fontsource/pixelify-sans/700.css";
import App from "./App.jsx";
import "./base.css";
import "./home.css";
import "./retro.css";
import "./village.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
