import * as T from "three";
import type { Cast } from "./cast";
import { dust } from "../effects/light";
import { ease } from "../cinematics/timeline/origin";

export function nameless(actor: Cast["nameless"]) {
  const body = new T.Group();
  body.scale.setScalar(3.2);
  body.position.y = -2.9;
  body.add(actor.root);
  const sparks = dust(5000, 0.026, 0x73ddff);
  const pos = sparks.geometry.attributes.position;
  const offsets = Array.from({ length: pos.count }, () =>
    new T.Vector3().randomDirection().multiplyScalar(2 + Math.random() * 7),
  );
  const point = new T.Vector3();
  function update(t: number) {
    body.visible = t >= 30 && t < 42;
    sparks.visible = t >= 18 && t < 42;
    if (!sparks.visible) return;
    actor.pose(t, { spread: ease(t, 32, 40) });
    body.rotation.y = 1.5 * (1 - ease(t, 20, 36));
    body.updateMatrixWorld();
    const mesh = actor.skin;
    const drift = 1 - ease(t, 19, 31) + ease(t, 40, 42);
    offsets.forEach((offset, i) => {
      mesh.getVertexPosition(
        (i * 37) % mesh.geometry.attributes.position.count,
        point,
      );
      point
        .applyMatrix4(mesh.matrixWorld)
        .addScaledVector(offset, drift + 0.008);
      pos.setXYZ(i, point.x, point.y, point.z);
    });
    pos.needsUpdate = true;
    sparks.material.opacity = ease(t, 18, 23);
    actor.heart.scale.setScalar(1.1 + ease(t, 38, 41) * 5);
  }
  return { body, sparks, update };
}
