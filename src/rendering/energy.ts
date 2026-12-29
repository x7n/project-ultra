import * as T from "three";
import { glow, dust } from "../effects/light";
import { put } from "./sets";
export function stream(parent: T.Object3D, color: number) {
  const root = put(parent, new T.Group());
  const field = put(root, dust(1300, 0.025, color));
  const positions = field.geometry.attributes.position;
  const pulse = put(root, glow(color, 1.2));
  function flow(a: T.Vector3, b: T.Vector3, time: number, strength = 1) {
    root.visible = strength > 0;
    const at = (p: number) => a.clone().lerp(b, p);
    pulse.position.copy(at(T.MathUtils.euclideanModulo(time, 1)));
    pulse.scale.setScalar(0.8 * strength);
    for (let i = 0; i < positions.count; i++) {
      const p = T.MathUtils.euclideanModulo(i / positions.count + time, 1),
        v = at(p);
      const r = Math.sin(i * 7.2) * Math.sin(p * Math.PI) * 0.085 * strength;
      const theta = i * 3.3 + time * 8 + p * 20;
      positions.setXYZ(
        i,
        v.x + r * Math.sin(theta),
        v.y + r * Math.cos(theta),
        v.z + r * Math.sin(i),
      );
    }
    positions.needsUpdate = true;
    field.material.opacity = strength;
  }
  return { root, flow };
}
