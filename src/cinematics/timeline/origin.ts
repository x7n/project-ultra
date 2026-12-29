import { MathUtils } from "three";

export const duration = 75;
export const ease = (time: number, start: number, end: number) =>
  MathUtils.smoothstep(time, start, end);
export const titleOpacity = (time: number) => ease(time, 64, 68);
