import { fitViewport } from "../../core/viewport";
import * as T from "three";
import { additive, dust, glow } from "../../effects/light";
import { nameless } from "../../rendering/nameless";
import { earth } from "../../rendering/earth";
import { ease } from "../timeline/origin";

export async function createOrigin(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setClearColor(0x01030a);
  const camera = new T.PerspectiveCamera(50, 1, 0.1, 150);
  const scene = new T.Scene();
  const key = new T.DirectionalLight(0xd7faff, 3);
  key.position.set(-5, 4, 2);
  scene.add(key, new T.AmbientLight(0x649eff, 0.35));
  const stars = dust(7600, 0.04, 0xbad9ff);
  const starPositions = stars.geometry.attributes.position;
  for (let i = 0; i < starPositions.count; i++)
    starPositions.setXYZ(
      i,
      100 * Math.random() - 50,
      80 * Math.random() - 40,
      -Math.random() * 60,
    );
  scene.add(stars);

  const pair = [0x42ceff, 0xff9050].map((color, index) => {
    const core = glow(0xffffff, 0.68);
    const halo = glow(color, 3.6);
    const trail = dust(2300, 0.027, color);
    scene.add(core, halo, trail);
    return (t: number) => {
      core.visible = halo.visible = trail.visible = t < 18;
      if (t >= 18) return;
      const positions = trail.geometry.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        const age = i / positions.count;
        const s = t - age * 2;
        const angle = index * Math.PI + s * 0.52 + s * s * 0.036;
        const radius = (3.1 + 0.28 * Math.cos(s)) * (1 - ease(s, 9, 16));
        const x = Math.cos(angle) * radius + age * 0.18 * Math.sin(i * 43);
        const y =
          Math.sin(angle) * radius * 0.77 + age * 0.16 * Math.cos(i * 37);
        const z = radius * Math.sin(angle + 0.6) * 0.65;
        positions.setXYZ(i, x, y, z);
        if (!i) {
          core.position.set(x, y, z);
          halo.position.copy(core.position);
        }
      }
      positions.needsUpdate = true;
      core.material.opacity =
        halo.material.opacity =
        trail.material.opacity =
          1 - ease(t, 16, 18);
    };
  });
  const flash = glow(0xcafaff, 1);
  const ring = new T.Mesh(
    new T.RingGeometry(0.986, 1, 160),
    new T.MeshBasicMaterial({
      ...additive,
      color: 0x87eeff,
      side: T.DoubleSide,
    }),
  );
  ring.rotation.x = 0.6;
  scene.add(flash, ring);
  const hero = nameless();
  const globe = await earth();
  const dawn = glow(0x227bff, 10);
  scene.add(hero.body, hero.sparks, globe, dawn);

  const galaxies = Array.from({ length: 36 }, (_, i) => {
    const disk = dust(
      i ? 1100 : 12000,
      i ? 0.044 : 0.028,
      [0x89caff, 0xffba91, 0xab96ff][i % 3],
    );
    const positions = disk.geometry.attributes.position;
    for (let j = 0; j < positions.count; j++) {
      const r = Math.random() ** 1.5;
      const a = r * 6 + ((j % 3) * 2 * Math.PI) / 3 + Math.random() * 0.75;
      positions.setXYZ(
        j,
        r * Math.cos(a) + 0.08 * Math.random(),
        r * Math.sin(a),
        (Math.random() - 0.5) * 0.1,
      );
    }
    disk.add(glow(0xffe1b9, 1.5), glow(0x446cff, 3));
    disk.rotation.set(0.9 + Math.random() * 0.45, Math.random() - 0.5, i * 2);
    scene.add(disk);
    const direction = new T.Vector3(
      Math.sin(i * 2.4) * (3 + i * 0.4),
      Math.cos(i * 2.4) * (3 + i * 0.32),
      4 - i * 0.62,
    );
    direction.multiplyScalar(0.6 + Math.random());
    const diameter = i ? 0.35 + Math.random() * 0.85 : 3.3;
    if (!i) direction.set(0, 0, 1);
    return (t: number) => {
      disk.visible = t >= 41 && t < 58;
      if (!disk.visible) return;
      const expansion = ease(t, 41, 50);
      const pass = ease(t, 50, 58);
      disk.position.copy(direction).multiplyScalar(expansion + pass * 4);
      disk.position.z += pass * 9;
      disk.material.size = (i ? 0.044 : 0.028) * (1 - 0.9 * pass);
      disk.rotation.z = i * 2 + t * 0.095;
      disk.scale.setScalar(0.001 + expansion * diameter * (1 - pass));
    };
  });

  fitViewport(renderer, camera);
  return (t: number) => {
    camera.position.set(
      Math.sin(t * 0.25) * 1.5,
      Math.cos(t * 0.3) * 0.8,
      12 -
        4 * ease(t, 0, 16) +
        4 * ease(t, 16, 22) -
        3 * ease(t, 22, 32) +
        3 * ease(t, 32, 42) -
        3 * ease(t, 42, 54) +
        3 * ease(t, 54, 65),
    );
    camera.lookAt(0, 0, 0);
    stars.rotation.z = t * 0.009;
    stars.material.opacity =
      0.06 + 0.35 * ease(t, 2, 15) - 0.3 * ease(t, 62, 68);
    pair.forEach((move) => move(t));
    const impact = t < 38 ? 16 : 41;
    const age = t - impact;
    flash.scale.setScalar(0.01 + 36 * ease(age, -1, 0.35));
    flash.material.opacity = ease(age, -1, 0) * (1 - ease(age, 0.4, 3));
    ring.scale.setScalar(0.01 + age * 3);
    ring.material.opacity = ease(age, 0, 0.2) * (1 - ease(age, 0.5, 3));
    hero.update(t);
    galaxies.forEach((update) => update(t));
    const reveal = ease(t, 53, 63);
    const exit = ease(t, 62, 68);
    globe.visible = dawn.visible = t > 53 && t < 68;
    globe.scale.setScalar(0.001 + reveal * 3.2 * (1 - exit));
    globe.rotation.set(0.2, -2 + (t - 53) * 0.085, 0.32);
    globe.position.set(0, -10 * exit, 2);
    dawn.position.copy(globe.position);
    dawn.position.z -= 0.2;
    dawn.scale.setScalar(16 * reveal * (1 - exit));
    renderer.render(scene, camera);
  };
}
