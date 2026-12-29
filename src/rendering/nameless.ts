import * as T from "three";
import { dust, glow } from "../effects/light";
import { ease } from "../cinematics/timeline/origin";

export function nameless() {
  const body = new T.Group();
  const material = new T.MeshStandardMaterial({
    color: 0x4599ff,
    emissive: 0x073767,
    roughness: 0.33,
  });
  const sphere = new T.SphereGeometry(1, 32, 24);
  const samples: { mesh: T.Mesh; local: T.Vector3; offset: T.Vector3 }[] = [];
  function shape(
    parent: T.Group,
    x: number,
    y: number,
    w: number,
    h: number,
    d: number,
    angle = 0,
  ) {
    const mesh = new T.Mesh(sphere, material);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, 0);
    mesh.rotation.z = angle;
    parent.add(mesh);
    for (let i = 0; i < Math.ceil(w * h * 1700); i++)
      samples.push({
        mesh,
        local: new T.Vector3()
          .randomDirection()
          .multiplyScalar(1.05 + Math.random() * 0.13),
        offset: new T.Vector3()
          .randomDirection()
          .multiplyScalar(2 + Math.random() * 7),
      });
  }
  shape(body, 0, 2.27, 0.35, 0.49, 0.39);
  shape(body, 0, 1.79, 0.21, 0.37, 0.22);
  shape(body, 0, 1.1, 0.79, 0.77, 0.4);
  shape(body, 0, 0.5, 0.5, 0.76, 0.33);
  shape(body, 0, 0, 0.54, 0.43, 0.36);
  const heart = glow(0x66edff, 2.5);
  heart.position.set(0, 1.22, 0.48);
  body.add(heart);
  const arms = [-1, 1].map((side) => {
    shape(body, side * 0.33, -0.76, 0.276, 1, 0.31, side * 0.09);
    shape(body, side * 0.46, -2.13, 0.19, 0.82, 0.21, side * 0.05);
    shape(body, side * 0.5, -2.92, 0.17, 0.32, 0.27, side * 0.26);
    const arm = new T.Group();
    arm.position.set(side * 0.72, 1.44, 0);
    body.add(arm);
    shape(arm, 0, 0, 0.3, 0.32, 0.31);
    shape(arm, 0, -0.55, 0.215, 0.69, 0.22);
    shape(arm, 0, -1.52, 0.16, 0.59, 0.175);
    shape(arm, 0, -2.18, 0.125, 0.29, 0.15);
    return { arm, side };
  });
  const sparks = dust(samples.length, 0.023, 0x93ecff);
  const positions = sparks.geometry.attributes.position;
  const point = new T.Vector3();
  function update(t: number) {
    const formed = ease(t, 20, 32);
    body.visible = t >= 30 && t < 42;
    sparks.visible = t >= 18 && t < 42;
    sparks.material.opacity = ease(t, 18, 23);
    if (!sparks.visible) return;
    body.rotation.y = (1 - ease(t, 21, 37)) * 1.6;
    body.position.y = 0.1 * Math.sin(t) + 0.15;
    for (const { arm, side } of arms)
      arm.rotation.z = side * (0.24 + 1.44 * ease(t, 32, 40));
    body.updateMatrixWorld();
    samples.forEach(({ mesh, local, offset }, i) => {
      point
        .copy(local)
        .applyMatrix4(mesh.matrixWorld)
        .addScaledVector(offset, 1 - formed + ease(t, 40, 42));
      positions.setXYZ(i, point.x, point.y, point.z);
    });
    positions.needsUpdate = true;
    material.transparent = true;
    material.opacity = ease(t, 30, 32);
    heart.material.opacity = ease(t, 30, 32);
    heart.scale.setScalar(2.5 + ease(t, 38, 41) * 14);
  }
  return { body, sparks, update };
}
