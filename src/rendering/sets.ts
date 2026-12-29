import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { glow } from "../effects/light";

export const steel = new T.MeshStandardMaterial({
  color: 0x465369,
  roughness: 0.39,
  metalness: 0.72,
});
export const black = new T.MeshStandardMaterial({
  color: 0x101825,
  roughness: 0.54,
  metalness: 0.42,
});
export const ceramic = new T.MeshStandardMaterial({
  color: 0xb5c0cc,
  roughness: 0.32,
  metalness: 0.35,
});
export const neon = (color: number) => new T.MeshBasicMaterial({ color });
const amber = neon(0xffac52),
  blue = neon(0x82eeff);
export function put<P extends T.Object3D>(
  parent: T.Object3D,
  obj: P,
  x = 0,
  y = 0,
  z = 0,
) {
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
}
export function part(
  parent: T.Object3D,
  geo: T.BufferGeometry,
  mat: T.Material,
  x = 0,
  y = 0,
  z = 0,
) {
  const o = put(parent, new T.Mesh(geo, mat), x, y, z);
  o.castShadow = o.receiveShadow = true;
  return o;
}
export function block(
  parent: T.Object3D,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0,
) {
  return part(
    parent,
    r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
    mat,
    x,
    y,
    z,
  );
}
// Batch opaque architecture by finish. Moving props live in their own groups.
function batch(group: T.Group) {
  const groups = new Map<T.Material, T.BufferGeometry[]>();
  for (const m of [...group.children]) {
    if (!(m instanceof T.Mesh)) continue;
    m.updateMatrix();
    const shapes = groups.get(m.material) ?? [];
    shapes.push(
      (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry).applyMatrix4(
        m.matrix,
      ),
    );
    groups.set(m.material, shapes);
    group.remove(m);
  }
  groups.forEach((geos, mat) => part(group, mergeGeometries(geos)!, mat));
}
function paint(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
export function sign(
  parent: T.Object3D,
  label: string,
  x: number,
  y: number,
  z: number,
  w: number,
  ink = "#8efaff",
) {
  const map = paint(1024, 192, (c) => {
    c.fillStyle = "#061423";
    c.fillRect(0, 0, 1024, 192);
    c.fillStyle = ink;
    c.fillRect(0, 0, 10, 192);
    c.fillRect(1014, 0, 10, 192);
    c.font = "bold 92px sans-serif";
    c.textAlign = "center";
    c.fillText(label, 512, 126, 940);
  });
  return put(
    parent,
    new T.Mesh(
      new T.PlaneGeometry(w, (w * 192) / 1024),
      new T.MeshBasicMaterial({ map }),
    ),
    x,
    y,
    z,
  );
}

export function ground() {
  const map = paint(1024, 1024, (c) => {
    c.fillStyle = "#778593";
    c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 48000; i++) {
      c.fillStyle = Math.random() < 0.5 ? "#0002" : "#fff2";
      c.fillRect(
        Math.random() * 1024,
        Math.random() * 1024,
        Math.random() * 10,
        2,
      );
    }
    c.strokeStyle = "#1c2932";
    c.lineWidth = 6;
    for (let x = 0; x < 1024; x += 512)
      for (let y = 0; y < 1024; y += 256) {
        c.strokeRect(x, y, 512, 256);
        c.fillStyle = "#25343a";
        for (const u of [14, 498])
          for (const v of [12, 244]) c.fillRect(x + u, y + v, 5, 5);
      }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(8, 8);
  const floor = new T.Mesh(
    new T.PlaneGeometry(32, 32),
    new T.MeshStandardMaterial({
      map,
      bumpMap: map,
      bumpScale: 0.018,
      metalness: 0.64,
      roughness: 0.4,
    }),
  );
  floor.receiveShadow = true;
  floor.rotation.x = -Math.PI / 2;
  return floor;
}
export function skyline() {
  const city = new T.Group();
  const towers = Array.from({ length: 4 }, (_, k) => {
    const map = paint(256, 1024, (c) => {
      c.fillStyle = "#162837";
      c.fillRect(0, 0, 256, 1024);
      for (let y = 0; y < 1024; y += 16)
        for (let x = 0; x < 256; x += 12) {
          c.fillStyle =
            Math.random() < 0.36
              ? ["#81ccd1", "#ffcc79", "#8c9eef", "#fff0d5"][k]
              : "#284558";
          c.globalAlpha = 0.35 + Math.random() * 0.65;
          c.fillRect(x, y, 9, 8);
        }
    });
    return new T.MeshStandardMaterial({
      map,
      emissiveMap: map,
      emissive: 0xffffff,
      emissiveIntensity: 0.8,
      metalness: 0.5,
    });
  });
  for (let i = 0; i < 100; i++) {
    const x = (Math.random() - 0.5) * 66,
      z = -8 - Math.random() * 40,
      h = 3 + Math.random() * 24,
      w = 1 + Math.random() * 3;
    const tower = put(city, new T.Group(), x, 0, z);
    block(tower, towers[i % 4], 0, h / 2 - 5, 0, w, h + 10, w);
    block(tower, black, 0, h, 0, w * 0.85, 1, w * 0.85);
    block(tower, steel, 0, h + 0.9, 0, 0.065, 2, 0.065);
    block(tower, i % 2 ? blue : amber, 0, h + 1.9, 0, 0.09, 0.1, 0.09);
    block(tower, steel, 0, h - 0.3, 0, w * 1.03, 0.4, w * 1.03);
    if (i % 3 === 0) block(tower, blue, 0, h * 0.5, w * 0.51, 0.06, h, 0.05);
    batch(tower);
  }
  for (const child of [...city.children]) {
    child.updateMatrix();
    for (const m of [...child.children] as T.Mesh[]) {
      m.geometry.applyMatrix4(child.matrix);
      city.add(m);
    }
    city.remove(child);
  }
  batch(city);
  return city;
}

export function industrial() {
  const hall = new T.Group();
  for (const s of [-1, 1]) {
    for (let z = -10; z < 6; z += 2.5) {
      block(hall, steel, s * 3.8, 2.4, z, 0.4, 5, 2.45, 0.05);
      block(hall, black, s * 3.45, 2.2, z, 0.32, 4.6, 0.42, 0.06);
      block(hall, steel, s * 3, 4, z, 0.4, 2.1, 0.44, 0.04).rotation.z =
        s * 0.83;
      block(hall, blue, s * 3.25, 1.9, z, 0.04, 2.8, 0.14);
      block(hall, steel, s * 1.7, 4.6, z, 3.6, 0.25, 0.45);
      block(hall, blue, s * 1.45, 4.44, z, 2.6, 0.07, 0.13);
    }
    for (let i = 0; i < 4; i++) {
      part(
        hall,
        new T.CylinderGeometry(0.09, 0.09, 17, 12),
        i === 1 ? amber : steel,
        s * (2.15 + 0.25 * i),
        3.85,
        -2,
      ).rotation.x = Math.PI / 2;
    }
    block(hall, amber, s * 2, 0.01, -1, 0.036, 0.01, 16);
  }
  block(hall, black, 0, 2, -10, 8, 6, 0.3);
  block(hall, black, 0, 5, -2, 8, 0.2, 17);
  for (let i = -5; i <= 5; i++) {
    block(hall, steel, i * 0.67, 2, -9.65, 0.6, 5, 0.2, 0.05);
    block(hall, blue, i * 0.67, 2, -9.5, 0.024, 4, 0.05);
  }
  batch(hall);
  return hall;
}

export function cradle() {
  const rig = new T.Group();
  for (const side of [-1, 1]) {
    const x = side * 0.88;
    for (const y of [0.1, 2.32]) {
      for (let i = 0; i < 3; i++)
        part(
          rig,
          new T.CylinderGeometry(0.67 - i * 0.04, 0.67 - i * 0.04, 0.09, 32),
          i === 1 ? blue : steel,
          x,
          y + i * 0.09,
          -0.05,
        );
    }
    for (const s of [-1, 1]) {
      block(rig, steel, x + s * 0.53, 1.3, -0.34, 0.16, 2.2, 0.18, 0.04);
      block(rig, blue, x + s * 0.53, 1.3, -0.24, 0.03, 1.94, 0.03);
    }
    for (const y of [0.58, 1.4, 2.1]) {
      part(
        rig,
        new T.TorusGeometry(0.58, 0.032, 8, 48),
        steel,
        x,
        y,
        -0.05,
      ).rotation.x = Math.PI / 2;
    }
  }
  batch(rig);
  return rig;
}

export function ruins() {
  const wreck = new T.Group();
  for (let i = 0; i < 240; i++) {
    const x = (Math.random() - 0.5) * 18,
      z = -Math.random() * 10;
    if (Math.abs(x) < 1.75 && z > -3) continue;
    const w = 0.12 + Math.random() ** 3 * 1.55;
    block(
      wreck,
      i % 3 ? steel : black,
      x,
      w * 0.15,
      z,
      w,
      w * 0.46,
      w * 0.69,
    ).rotation.set(Math.random(), i, 0.45 * i);
  }
  for (let i = 0; i < 13; i++) {
    const x = (i - 6) * 1.4,
      h = 1 + Math.random() * 5;
    block(wreck, steel, x, h / 2, -6, 0.45, h, 0.5).rotation.z =
      Math.sin(i) * 0.25;
    block(wreck, black, x, h, -6, 2.5, 0.2, 0.5).rotation.z = i;
  }
  batch(wreck);
  for (let i = 0; i < 14; i++)
    put(
      wreck,
      glow(0xff5a0e, 2 + Math.random() * 4),
      (Math.random() - 0.5) * 14,
      0.6,
      -Math.random() * 6 - 2,
    );
  return wreck;
}

// Field clinic with a backlit examination wall and two diagnostic stations.
export function clinic() {
  const bay = new T.Group();
  const monitor = paint(512, 320, (c) => {
    c.fillStyle = "#02151b";
    c.fillRect(0, 0, 512, 320);
    c.strokeStyle = "#19484a";
    c.beginPath();
    for (let i = 0; i < 512; i += 16) {
      c.moveTo(i, 0);
      c.lineTo(i, 320);
      c.moveTo(0, i);
      c.lineTo(512, i);
    }
    c.stroke();
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      c.strokeStyle = ["#65ffca", "#fbb459", "#6ed6ff"][j];
      c.lineWidth = 3;
      for (let i = 0; i < 512; i++) {
        const v = i % 115;
        c.lineTo(
          i,
          60 +
            100 * j +
            Math.sin(i * 0.11 + j) * 6 +
            (v > 85 && v < 101 ? Math.sin((v - 85) * 0.39) * 36 : 0),
        );
      }
      c.stroke();
    }
  });
  const screen = new T.MeshBasicMaterial({ map: monitor });
  for (let i = -4; i <= 4; i++) {
    block(bay, ceramic, i * 0.85, 1.75, -3.5, 0.83, 3.55, 0.19, 0.035);
    block(bay, steel, i * 0.85, 0.68, -3.34, 0.76, 1.23, 0.2, 0.045);
    block(bay, blue, i * 0.85, 2.64, -3.38, 0.75, 0.07, 0.05);
    for (let j = 0; j < 3; j++)
      block(bay, black, i * 0.85, 1.66 + 0.08 * j, -3.39, 0.56, 0.03, 0.04);
  }
  for (const s of [-1, 1]) {
    block(bay, steel, s * 1.63, 1, -1.56, 0.12, 2, 0.12);
    block(bay, black, s * 1.63, 1.66, -1.48, 1.12, 0.8, 0.12, 0.06);
    block(bay, screen, s * 1.63, 1.66, -1.406, 1, 0.68, 0.02);
    block(bay, ceramic, s * 1.63, 0.61, -1.44, 1, 1.17, 0.6, 0.04);
    for (let j = 0; j < 4; j++) {
      block(bay, steel, s * 1.63, 0.24 + j * 0.24, -1.13, 0.9, 0.21, 0.034);
      block(bay, black, s * 1.63, 0.27 + j * 0.24, -1.1, 0.34, 0.04, 0.04);
    }
  }
  batch(bay);
  return bay;
}

export function terrace() {
  const balcony = new T.Group();
  for (let i = -8; i <= 8; i++) {
    block(balcony, steel, i * 0.86, 0.5, -2.4, 0.054, 1, 0.09);
    block(balcony, black, i * 0.86, 0.14, -2.4, 0.12, 0.26, 0.18);
  }
  for (const y of [0.3, 0.92, 1.015])
    block(balcony, y === 0.92 ? blue : steel, 0, y, -2.4, 14, 0.046, 0.055);
  batch(balcony);
  return balcony;
}
