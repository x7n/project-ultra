import { createFilm } from "./cinematics/scenes/backstory";
import { duration, shotAt, titleOpacity } from "./cinematics/timeline/origin";

const canvas = document.querySelector("canvas")!;
const subtitle = document.querySelector("p")!;
const year = document.querySelector("aside")!;
const render = await createFilm(canvas).catch((error) => {
  subtitle.textContent = "Unable to load the film. Check WebGL 2 and reload.";
  throw error;
});
const title = document.querySelector("h1")!;
const slider = document.querySelector("input")!;
const output = document.querySelector("output")!;
const toggle = document.querySelector("#toggle")!;
const format = (seconds: number) =>
  Math.floor(seconds / 60) +
  ":" +
  String(Math.floor(seconds % 60)).padStart(2, "0");
slider.max = String(duration);
let time = 0;
let playing = true;
let previous = performance.now();

function draw() {
  const { caption, id, u, fade } = shotAt(time);
  render(time);
  canvas.style.opacity = String(
    (0.28 + 0.72 * fade) * (1 - 0.78 * titleOpacity(time)),
  );
  subtitle.textContent = caption;
  subtitle.style.opacity = String(
    id === "sleep" ? Math.min(fade, Math.max(0, (0.45 - u) * 8)) : fade,
  );
  year.textContent =
    id === "years"
      ? "YEAR  " + String(Math.round(15 + u * 285)).padStart(3, "0")
      : "";
  year.style.opacity = String(fade);
  title.style.opacity = String(titleOpacity(time));
  slider.value = String(Math.floor(time * 100) / 100);
  output.value = format(time) + " / " + format(duration);
}

function play(active: boolean) {
  playing = active;
  if (playing && time >= duration) time = 0;
  toggle.textContent = playing ? "Ⅱ" : "▶";
  toggle.setAttribute("aria-label", playing ? "Pause" : "Play");
  previous = performance.now();
  draw();
}

toggle.addEventListener("click", () => play(!playing));
document.querySelector("#replay")!.addEventListener("click", () => {
  time = 0;
  play(true);
});
slider.oninput = () => {
  time = slider.valueAsNumber;
  play(playing && time < duration);
};
window.addEventListener("resize", draw);
document.addEventListener("visibilitychange", () => {
  previous = performance.now();
});
function frame(now: number) {
  if (playing && !document.hidden) {
    time = Math.min(duration, time + Math.max(0, now - previous) / 1000);
    if (time === duration) play(false);
    else draw();
  }
  previous = now;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
