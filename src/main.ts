import { createOrigin } from "./cinematics/scenes/origin";
import { duration, titleOpacity } from "./cinematics/timeline/origin";

const render = await createOrigin(document.querySelector("canvas")!);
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
  render(time);
  title.style.opacity = String(titleOpacity(time));
  slider.value = String(time);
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
