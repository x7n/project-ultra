import * as T from "three";

const canvas = document.createElement("canvas");
canvas.width = canvas.height = 128;
const context = canvas.getContext("2d")!;
const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
for (const [index, alpha] of [1, 0.45, 0.17, 0.07, 0.03, 0.01, 0].entries())
  gradient.addColorStop(index / 6, `rgba(255,255,255,${alpha})`);
context.fillStyle = gradient;
context.fillRect(0, 0, 128, 128);
const map = new T.CanvasTexture(canvas);
export const additive = {
  transparent: true,
  depthWrite: false,
  blending: T.AdditiveBlending,
};

export function glow(color: number, size: number) {
  const sprite = new T.Sprite(
    new T.SpriteMaterial({ ...additive, map, color }),
  );
  sprite.scale.setScalar(size);
  return sprite;
}

export function dust(count: number, size: number, color: number) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute(
    "position",
    new T.BufferAttribute(new Float32Array(count * 3), 3),
  );
  const points = new T.Points(
    geometry,
    new T.PointsMaterial({ ...additive, color, size }),
  );
  points.frustumCulled = false;
  return points;
}
