// Small shared helpers and device checks
const mq = (q) => typeof matchMedia !== "undefined" && matchMedia(q).matches;
export const RM = mq("(prefers-reduced-motion:reduce)");
export const TOUCH = mq("(hover:none)");
export const rnd = (a, b) => a + Math.random() * (b - a);
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
