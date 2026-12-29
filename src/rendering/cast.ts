import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { glow } from "../effects/light";

export type Role = "ultra" | "brother" | "shadow" | "nameless";
export async function loadCast() {
  const { scene } = await new GLTFLoader().loadAsync("/assets/figure.glb");
  function actor(role: Role, worker = false) {
    const root = new T.Group(),
      model = clone(scene);
    root.add(model);
    const spirit = role === "nameless",
      shadow = role === "shadow";
    const accent = {
      ultra: 0xffbb5c,
      brother: 0x58ffd5,
      shadow: 0xbe58ff,
      nameless: 0x73edff,
    }[role];
    const fabric = worker
      ? 0xc35325
      : {
          ultra: 0xd4deeb,
          brother: 0x428784,
          shadow: 0x304362,
          nameless: 0x7acfff,
        }[role];
    const material = new T.MeshStandardMaterial({
      vertexColors: true,
      metalness: spirit ? 0.6 : 0.19,
      roughness: spirit ? 0.25 : 0.68,
      emissive: spirit ? 0x126fba : 0,
    });
    const bone = (name: string) => model.getObjectByName(name)!;
    const skin = bone("SuperHero_Male") as T.SkinnedMesh;
    skin.geometry = skin.geometry.clone();
    const pos = skin.geometry.attributes.position;
    const colors = new T.BufferAttribute(new Float32Array(pos.count * 3), 3);
    const armIndices: number[] = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i),
        a = Math.abs(x);
      const face = y > 1.54 && a < 0.13;
      const hair = y > 1.755 - 0.6 * Math.max(0, 0.07 - z) && !spirit;
      const stripe =
        Math.abs(y - 1.27 - a * 0.64) < 0.012 ||
        Math.abs(y - 0.99) < 0.016 ||
        (a > 0.6 && a < 0.625);
      const hex = spirit
        ? fabric
        : hair
          ? role === "ultra"
            ? 0x291b16
            : 0x10101a
          : face
            ? shadow
              ? 0x975839
              : 0xc08665
            : stripe
              ? accent
              : y < 1.02 || a > 0.63 || (y > 1.48 && a < 0.12)
                ? 0x192438
                : fabric;
      new T.Color(hex).toArray(colors.array, i * 3);
      if (x > 0.29) armIndices.push(i);
    }
    skin.geometry.setAttribute("color", colors);
    skin.material = material;
    model.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.castShadow = true;
        o.frustumCulled = false;
        if (o !== skin)
          o.material = new T.MeshStandardMaterial({
            color: o.name === "Eyes" ? 0xb1caca : 0x161522,
            emissive: spirit ? 0x86ffff : 0,
          });
      }
    });
    const eyelids = { value: 1 };
    if (!spirit) {
      const eyes = bone("Eyes") as T.Mesh<
        T.BufferGeometry,
        T.MeshStandardMaterial
      >;
      eyes.material.onBeforeCompile = (shader) => {
        shader.uniforms.open = eyelids;
        shader.vertexShader =
          "varying vec2 eye;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\n eye=vec2(abs(position.x)-.033,position.y-1.699);",
          );
        shader.fragmentShader =
          "varying vec2 eye;uniform float open;\n" +
          shader.fragmentShader.replace(
            "#include <color_fragment>",
            `
 #include <color_fragment>
 float d=length(eye);
 vec3 iris=mix(vec3(.006),vec3(.1,.043,.02),smoothstep(.002,.003,d));
 iris+=vec3(.8)*(1.-smoothstep(0.,.0015,length(eye-vec2(.002,.003))));
 vec3 white=mix(iris,diffuseColor.rgb*.5,smoothstep(.005,.006,d));
 diffuseColor.rgb=mix(vec3(${shadow ? "0.31,0.098,0.04" : "0.53,0.24,0.13"}),white,smoothstep(.0,.001,open*.014-abs(eye.y)));
 `,
          );
      };
    }
    const trim = new T.MeshStandardMaterial({
      color: worker ? 0xa5340f : spirit ? 0x399adc : 0x162032,
      roughness: 0.5,
      metalness: 0.4,
    });
    function band(name: string, r: number, h: number, y: number, depth = 1) {
      const cuff = new T.Mesh(new T.CylinderGeometry(r, r * 0.98, h, 32), trim);
      cuff.position.y = y;
      cuff.scale.z = depth;
      cuff.castShadow = true;
      bone(name).add(cuff);
    }
    if (!spirit) {
      band("neck_01", 0.103, 0.072, 0.01, 0.96);
      band("spine_01", 0.169, 0.068, -0.063, 0.78);
      for (const side of ["l", "r"]) {
        band("lowerarm_" + side, 0.053, 0.1, 0.18);
        band("calf_" + side, 0.074, 0.15, 0.25);
      }
    }
    const heart = glow(accent, spirit ? 1.45 : 0.28);
    heart.position.set(0, 0.1, 0.145);
    bone("spine_03").add(heart);
    const aura = glow(accent, 2.8);
    aura.position.set(0, 1, -0.25);
    aura.visible = spirit;
    root.add(aura);
    const fist = glow(0xb12aff, 0.85);
    bone("hand_l").add(fist);
    const bind = new Map<
      string,
      { local: T.Quaternion; world: T.Quaternion }
    >();
    model.traverse((o) => {
      if (o instanceof T.Bone)
        bind.set(o.name, {
          local: o.quaternion.clone(),
          world: o.getWorldQuaternion(new T.Quaternion()),
        });
    });
    // Conjugate the desired rotation into the bone's bind frame.
    function rotate(name: string, x: number, y: number, z: number) {
      const { local, world } = bind.get(name)!;
      bone(name)
        .quaternion.copy(local)
        .multiply(world.clone().invert())
        .multiply(new T.Quaternion().setFromEuler(new T.Euler(x, y, z)))
        .multiply(world);
    }
    const original = colors.array.slice();
    let mutated = false;
    function pose(
      t: number,
      {
        reach = 0,
        spread = 0,
        bow = 0,
        walk = 0,
        turn = 0,
        power = false,
        bend = 0,
        sit = 0,
        open = 1,
      } = {},
    ) {
      eyelids.value = open;
      const wave = Math.sin(t * 5) * walk;
      rotate("spine_01", bow * 0.55 + 0.02 * Math.sin(t * 2), turn * 0.3, 0);
      rotate(
        "Head",
        bow * 0.6 + 0.04 * Math.cos(t * 2),
        turn,
        0.03 * Math.sin(t),
      );
      for (const [s, side] of [
        [1, "l"],
        [-1, "r"],
      ] as const) {
        const stride = s * wave;
        rotate("thigh_" + side, -0.5 * stride - bend - sit, 0, 0.055 * s);
        rotate("calf_" + side, 0.65 * Math.max(0, -stride) + 1.7 * bend, 0, 0);
        rotate(
          "upperarm_" + side,
          -0.4 * stride - 1.15 * reach,
          0,
          s * (-1.37 + spread * 1.55),
        );
        rotate("lowerarm_" + side, -0.18 - 0.25 * reach + 0.14 * spread, 0, 0);
      }
      model.position.y = -0.55 * bend * bend + 0.016 * Math.abs(wave);
      fist.visible = power;
      fist.scale.setScalar(0.84 + 0.17 * Math.sin(t * 7));
      if (shadow && mutated !== power) {
        mutated = power;
        if (power) {
          for (const i of armIndices)
            new T.Color(0xa128ff).toArray(colors.array, i * 3);
        } else colors.array.set(original);
        colors.needsUpdate = true;
      }
    }
    return {
      root,
      pose,
      hand: (left = true) =>
        bone(left ? "hand_l" : "hand_r").getWorldPosition(new T.Vector3()),
      skin,
      heart,
    };
  }
  return {
    workerA: actor("brother", true),
    workerB: actor("shadow", true),
    creator: actor("nameless"),
    ultra: actor("ultra"),
    brother: actor("brother"),
    shadow: actor("shadow"),
    nameless: actor("nameless"),
  };
}
export type Cast = Awaited<ReturnType<typeof loadCast>>;
