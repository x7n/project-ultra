import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { loadCast } from "../../rendering/cast";
import { earth } from "../../rendering/earth";
import { fitViewport } from "../../core/viewport";
import { createOrigin } from "./origin";
import { ease, shotAt } from "../timeline/origin";
import { glow, dust } from "../../effects/light";
import {
  put,
  part,
  block,
  clinic,
  terrace,
  ground,
  cradle,
  skyline,
  industrial,
  ruins,
  sign,
  black,
  steel,
  ceramic,
  neon,
} from "../../rendering/sets";
import { stream } from "../../rendering/energy";

const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
export async function createFilm(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const camera = new T.PerspectiveCamera(50, 1, 0.04, 180);
  fitViewport(renderer, camera);
  const [cast, world] = await Promise.all([loadCast(), earth()]);
  const origin = await createOrigin(renderer, camera, cast, world);
  const { ultra, brother, shadow, nameless } = cast;
  const actors = [ultra, brother, shadow, nameless, cast.workerA, cast.workerB];
  const stage = new T.Scene();
  const pmrem = new T.PMREMGenerator(renderer);
  const studio = new RoomEnvironment();
  stage.environment = pmrem.fromScene(studio).texture;
  stage.environmentIntensity = 0.32;
  studio.dispose();
  pmrem.dispose();
  const sun = put(stage, new T.DirectionalLight(0xffdeb7, 2.6), -3, 6, 3);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -4,
    right: 4,
    bottom: -4,
    top: 4,
    near: 0.1,
    far: 22,
  });
  sun.shadow.normalBias = 0.016;
  sun.shadow.mapSize.set(1024, 1024);
  const rim = put(stage, new T.DirectionalLight(0x46cbff, 3), 3, 4, -4);
  const light = put(stage, new T.PointLight(0x57edff, 5, 6), 0, 1, 1);
  const fog = new T.FogExp2(0x16334f, 0.043);
  const sky = new T.Color();
  stage.fog = fog;
  stage.background = sky;
  const floor = put(stage, ground()),
    city = put(stage, skyline()),
    hall = put(stage, industrial()),
    wreck = put(stage, ruins()),
    pods = put(stage, cradle());
  const planet = put(stage, world.clone(), 1, -2, -6);
  const stars = put(stage, dust(5800, 0.04, 0xd8eeff));
  for (let i = 0; i < 5800; i++)
    stars.geometry.attributes.position.setXYZ(
      i,
      Math.random() * 50 - 25,
      Math.random() * 38 - 19,
      -Math.random() * 26 - 4,
    );
  const crystal = put(stage, new T.Group());
  const gem = part(
    crystal,
    new T.OctahedronGeometry(0.115),
    new T.MeshStandardMaterial({
      color: 0x9affff,
      metalness: 0.7,
      roughness: 0.12,
      emissive: 0x179eaa,
    }),
  );
  gem.scale.y = 1.9;
  put(crystal, glow(0x30ffff, 1.65));
  const bed = put(stage, new T.Group());
  block(bed, steel, 0, 0.29, 0, 1.95, 0.56, 0.63, 0.08);
  block(bed, ceramic, 0, 0.62, 0, 2.2, 0.16, 0.79, 0.055);
  block(bed, neon(0x68faff), 0, 0.51, 0.33, 1.75, 0.028, 0.04);
  const capsule = put(stage, new T.Group());
  part(capsule, new T.CapsuleGeometry(0.065, 0.16, 8, 16), ceramic);
  part(capsule, new T.CylinderGeometry(0.071, 0.071, 0.1), neon(0x34ffef));
  put(capsule, glow(0x31ffff, 0.85));
  const gate = put(stage, new T.Group());
  for (let i = 0; i < 3; i++)
    part(
      gate,
      new T.TorusGeometry(1.35 + i * 0.11, i === 1 ? 0.035 : 0.075, 8, 80),
      i === 1 ? neon(0xff752c) : steel,
    );
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    block(
      gate,
      ceramic,
      1.49 * Math.cos(a),
      1.49 * Math.sin(a),
      0,
      0.35,
      0.12,
      0.24,
      0.03,
    ).rotation.z = a;
  }
  const blast = put(stage, glow(0xff5a20, 5));
  const door = put(stage, new T.Group());
  for (let i = -6; i <= 6; i++) {
    block(door, steel, i * 0.52, 0, 0, 0.51, 4, 0.26, 0.04);
    block(door, black, i * 0.52, -0.4, 0.14, 0.44, 0.11, 0.04);
  }
  sign(door, "06   /   SEALED", 0, 0.35, 0.16, 2.2, "#ff8152");
  const panels = [
    sign(stage, "ULTRA   /   CORP", 0, 2.55, -1.8, 3.75),
    sign(stage, "SECTOR   06", 0, 2.64, -1.8, 3, "#ff9562"),
    sign(stage, "ULTRA   SAVES", 0, 2.45, -1.2, 3.6, "#ffcb79"),
    sign(stage, "ENERGY INVERSION", 0, 2.76, 0.6, 3.2, "#ff7868"),
    sign(stage, "DARK RIFT CITY", 0, 2.48, -1.4, 3.65),
    sign(stage, "WANTED   /   CAPTURED", 0, 2.5, -1.5, 4, "#ff8e67"),
  ];
  const hq = put(stage, new T.Group());
  for (let i = 0; i < 2; i++) {
    const tower = put(hq, new T.Group(), i ? 1 : -1, -2, -4 - i);
    for (let j = 0; j < 16; j++) {
      block(tower, black, 0, j * 0.48, 0, 2.6, 0.45, 2.4, 0.04);
      block(
        tower,
        neon(i ? 0xff9556 : 0x69ffff),
        0,
        j * 0.48 + 0.13,
        0,
        2.63,
        0.05,
        2.41,
      );
    }
    sign(tower, "ULTRA HQ", 0, 7.1, 1.23, 2.4);
  }
  const blue = stream(stage, 0x5dffff),
    violet = stream(stage, 0xc451ff);
  const mote = put(stage, dust(940, 0.018, 0xffb560));
  for (let i = 0; i < 940; i++)
    mote.geometry.attributes.position.setXYZ(
      i,
      Math.random() * 12 - 6,
      Math.random() * 9 - 4,
      Math.random() * 6 - 4,
    );
  const traffic = put(stage, new T.Group());
  for (let i = 0; i < 35; i++)
    block(
      traffic,
      neon(i % 2 ? 0xafffff : 0xff9d52),
      0,
      Math.sin(i * 56) * 4 + 2,
      -3 - (i % 12),
      0.5,
      0.024,
      0.026,
    );
  const bay = put(stage, clinic()),
    balcony = put(stage, terrace());
  const props = [
    bay,
    balcony,
    floor,
    city,
    hall,
    wreck,
    pods,
    planet,
    stars,
    crystal,
    bed,
    capsule,
    gate,
    blast,
    door,
    hq,
    ...panels,
    blue.root,
    violet.root,
    mote,
    traffic,
  ];
  for (const actor of actors) stage.add(actor.root);
  return (t: number) => {
    stage.environmentIntensity = 0.32;
    const shot = shotAt(t);
    const { id, u, start } = shot;
    const a = t - start,
      p = ease(u, 0, 1);
    const beat = (from: number, to: number) => ease(u, from, to);
    const use = (...objects: T.Object3D[]) =>
      objects.forEach((o) => (o.visible = true));
    const is = (...ids: (typeof id)[]) => ids.includes(id);
    const view = (x: number, y: number, z: number, tx = 0, ty = 1, tz = 0) => {
      camera.position.set(x, y, z);
      camera.lookAt(tx, ty, tz);
    };
    if (t < 21) {
      origin((t * 62) / 21);
      return;
    }
    props.forEach((o) => (o.visible = false));
    actors.forEach((actor) => (actor.root.visible = false));
    function show(
      actor: typeof ultra,
      x: number,
      y: number,
      z: number,
      yaw: number,
      pose: Parameters<typeof ultra.pose>[1] = {},
    ) {
      const root = actor.root;
      root.visible = true;
      root.position.set(x, y, z);
      root.rotation.set(0, yaw, 0);
      root.scale.setScalar(1);
      actor.pose(t, pose);
      return root;
    }
    function flare(point: T.Vector3, size: number, color = 0xff641c) {
      blast.position.copy(point);
      blast.visible = true;
      blast.scale.setScalar(size);
      blast.material.color.setHex(color);
      light.color.setHex(color);
      light.position.copy(point);
      light.position.z += 0.5;
      light.intensity = 1 + size * 2;
    }
    const fire = is(
      "war",
      "tear",
      "find",
      "revenge",
      "rift",
      "endWar",
      "vision",
      "accident",
      "abandon",
    );
    sky.setHex(fire ? 0x8a3923 : 0x183853);
    fog.color.copy(sky);
    fog.density = 0.054;
    sun.color.setHex(fire ? 0xff9157 : 0xffebd5);
    sun.intensity = fire ? 1.8 : 2.35;
    rim.intensity = 3;
    rim.color.setHex(fire ? 0xff6025 : 0x5dccff);
    light.position.set(0, 1.6, 1);
    light.color.setHex(0x56beff);
    light.intensity = 2;
    city.scale.y = 1;
    city.position.y = -3;
    city.children.forEach((m) => {
      const mat = (m as T.Mesh).material;
      if (mat instanceof T.MeshStandardMaterial && mat.emissiveMap)
        mat.emissiveIntensity =
          id === "grid" ? 0.8 * (1 - beat(0.3, 0.6)) : 0.8;
    });
    mote.position.y = 1.4 + 1.3 * Math.sin(t * 0.6);
    crystal.rotation.set(0.38, t * 1.6, 0.28);
    gate.position.set(0, 1.55, -0.8);
    gate.rotation.set(0, 0, t * 0.55);
    pods.position.z = 0;
    view(-1.2 + 2 * p, 1.35, 4.1 - 0.6 * p);
    if (is("sleep", "wake", "leave", "return")) {
      use(planet, stars);
      sky.setHex(0x010416);
      fog.density = 0;
      planet.scale.setScalar(4.1);
      planet.position.set(1, -2.4, -5);
      planet.rotation.set(0.24, t * 0.095, 0.23);
      planet.children[0].rotation.y = t * 0.013;
      const sleeping = id === "sleep" ? p : id === "wake" ? 1 - p : 0;
      const flight = id === "leave" ? p : id === "return" ? 1 - p : 0;
      const figure = show(
        nameless,
        -0.52 - flight * 3,
        0.38 + flight * 2,
        -flight * 16,
        0.45 + flight * 2.5,
        { bow: 0.6 * sleeping, spread: 0.42 * flight },
      );
      figure.rotation.z = 1.38 * sleeping;
      figure.position.x += sleeping * 0.8;
      figure.position.y += sleeping * 0.35;
      view(1 - p, 1.2, 4.6 - p, 0, 0.84);
      if (id === "wake") flare(V(0.35, 0.55, -2), p * 3);
    } else if (
      is(
        "war",
        "tear",
        "find",
        "revenge",
        "peace",
        "found",
        "years",
        "city",
        "ad",
        "grid",
        "vision",
        "propaganda",
      )
    ) {
      use(floor, city);
      if (fire) use(wreck, mote);
      else {
        use(traffic, balcony);
        traffic.children.forEach(
          (car, i) =>
            (car.position.x =
              (((t * 3 + i * 7.14) % 28) - 14) * (i % 2 ? 1 : -1)),
        );
      }
      switch (id) {
        case "war":
          show(nameless, -1.35 + p * 2.4, 0.02, 0, 1.24, {
            walk: Math.sin(u * Math.PI) * 0.62,
            turn: -0.55,
          });
          flare(V(2 - 4 * p, 1.4, -3), 3 + Math.sin(t * 5) * 1.4);
          view(2 - 3 * p, 0.68, 4.4 - p);
          break;
        case "tear":
          show(nameless, -0.42, 0.08, 0, 0.78, { bow: 0.52, reach: 0.5 });
          use(crystal);
          crystal.position.set(0.08, 0.21 + 1.1 * (1 - beat(0.24, 0.77)), 0.32);
          view(1 - 0.8 * p, 1.3 - 0.94 * p, 2.3 - 1.1 * p, 0, 1.24 - p, 0.2);
          break;
        case "find": {
          const kneel = beat(0.13, 0.46) - 0.75 * beat(0.64, 1);
          show(ultra, -0.53, 0, 0, 1.12 - 0.45 * beat(0.65, 1), {
            bend: kneel,
            bow: kneel * 0.94 + 0.16,
            reach: 0.28 + 0.22 * p,
          });
          use(crystal);
          crystal.position.copy(
            V(0.08, 0.21, 0.21).lerp(ultra.hand(false), beat(0.36, 0.54)),
          );

          view(0.82, 0.43 + 0.78 * p, 2.4, 0, 0.6 + 0.34 * p);
          break;
        }
        case "revenge":
          show(ultra, 0, 0, 0, Math.PI - 0.83 * p, {
            bow: 0.4 * (1 - p),
            turn: 0.5 * p,
          });
          flare(V(-1, 1, -2), 3 + Math.sin(t * 3));
          view(-1 + p, 1.55, 3.5 - 1.65 * p, 0, 1.35);
          break;
        case "found":
          use(panels[0]);
          show(ultra, -0.7, 0, 0, 1.3 - p, { reach: 0.83 * (1 - p) });
          show(brother, 0.7, 0, 0, -1.3 + p, { reach: 0.83 * (1 - p) });
          view(0, 1.1, 3.8 + 0.6 * p, 0, 1.38);
          break;
        case "peace":
          show(nameless, -0.6, 0.1, 0, Math.PI - 0.42, {
            turn: Math.sin(t) * 0.45,
          });
          view(-1.8 + 2 * p, 1.6, 3.1, 0, 1.9, -3);
          break;
        case "years":
          city.scale.y = 0.21 + 0.79 * p;
          sky.setHSL(0.59, 0.45, 0.2 + 0.12 * Math.sin(a * 3));
          fog.color.copy(sky);
          show(ultra, 0, 0, 0, 0.65 - p, { turn: 0.34 * p });
          view(-1 + p, 1.35, 4.6 - 2.7 * p, 0, 1.36);
          break;
        case "city":
          use(panels[4]);
          floor.visible = balcony.visible = false;
          view(2.5 - 4 * p, 4.5 - p, 6 - 1.5 * p, 0, 3, -2);
          break;
        case "grid":
          city.scale.y = 1;
          sky.multiplyScalar(1 - 0.93 * p);
          fog.color.copy(sky);
          traffic.visible = p < 0.54;
          show(ultra, 0, 0, 0, -0.5, { reach: beat(0.1, 0.46) * (1 - p) });
          view(1 - 2 * p, 1.3, 3.6, 0, 1.25);
          break;
        case "vision":
          show(shadow, 0, 0, 0, Math.PI, { power: true, spread: p });
          flare(V(0, 1, -2), p * 10, 0xb742ff);
          view(0, 1.2, 4 + p);
          break;
        default:
          use(panels[id === "ad" ? 2 : 5]);
          show(ultra, 0, 0, 0, 0.14 * Math.sin(a), { spread: 0.42 * p });
          if (id === "propaganda") {
            show(shadow, -1, 0, -0.7, 0.3, { power: true, bow: 0.65 });
            show(nameless, 1, 0, -0.7, -0.3, { bow: 0.65 });
          }
          view(0.38 - 0.76 * p, 0.86, 3.85, 0, 1.34);
      }
    } else if (is("weapon", "rift", "endWar")) {
      use(city, hq, gate, mote);
      const collapse = id === "weapon" ? 0 : id === "rift" ? p : 1;
      hq.children.forEach((o, i) => {
        o.rotation.z = (i ? 1 : -1) * collapse * 0.63;
        o.position.x = (i ? 1 : -1) * (1.7 + collapse * 0.7);
      });
      gate.position.set(0, 1.6, -1);
      gate.rotation.y = 0.7 * (1 - collapse);
      blue.flow(V(0, 1.6, -1), V(-5 + 10 * p, 3, -12), t);
      flare(V(0, 1.6, -1), id === "endWar" ? 6 * (1 - p) : 1 + p * 6);
      if (id === "endWar") use(wreck, floor);
      view(-3 + 5 * p, 2 + p, 8 - 2 * p, 0, 1.6, -3);
    } else {
      use(floor, hall);
      sky.setHex(0x091322);
      fog.color.copy(sky);
      fog.density = 0.077;
      const slumped = 1 - beat(0.14, 0.81);
      const student = (power = true) =>
        show(shadow, 0.88, 0, 0, -1.12, { power, reach: p });
      const teacher = () =>
        show(nameless, -0.88, 0, 0, 1.12, {
          reach: 1 - p * 0.7,
          turn: 0.24 * Math.sin(a),
        });
      switch (id) {
        case "cure":
        case "recover": {
          use(bed, capsule, bay);
          sun.intensity = 1.65;
          rim.color.setHex(0x51ffc5);
          const rise = id === "recover" ? p : 0;
          show(ultra, -0.47, 0, -0.68, 0.15, { reach: 0.87, bow: 0.44 });
          const angle = (rise * Math.PI) / 2;
          const patient = show(
            brother,
            0.96 * Math.cos(angle),
            0.87 - 0.96 * Math.sin(angle),
            0,
            0,
            { bow: 0.21 * rise, sit: angle, open: beat(0.05, 0.32) * rise },
          );
          patient.rotation.set(angle - Math.PI / 2, Math.PI / 2, 0, "YXZ");
          capsule.position
            .copy(ultra.hand())
            .lerp(
              V(-0.39, 1.095, 0.08),
              id === "recover" ? 1 : beat(0.24, 0.83),
            );
          capsule.rotation.z = t;
          capsule.scale.setScalar(1 - rise);
          flare(
            capsule.position,
            (1 - rise) * (0.64 + Math.sin(t * 5) * 0.22),
            0x29ffdf,
          );
          view(1.2 - 2 * p, 1.94, 3.1 - 0.43 * p, 0, 1.06 + 0.17 * rise);
          break;
        }
        case "force":
        case "loss": {
          const vanish = id === "loss" ? beat(0.24, 0.64) : 0;
          use(gate);
          show(ultra, -1.12, 0, 0.54, 1.82, { reach: 0.92, bow: 0.18 });
          const victim = show(
            brother,
            id === "loss" ? 0 : 0.25 - 0.25 * p,
            0,
            0,
            id === "loss" ? 0 : -1.05 + p,
            { spread: 0.53 + vanish, bow: 0.34 },
          );
          victim.scale.set(1 - vanish, 1 + vanish, 1 - vanish);
          victim.visible = vanish < 1;
          violet.flow(ultra.hand(), V(0, 1.28, 0), t, 1 - vanish);
          flare(V(0, 1, 0.12), 0.3 + Math.sin(vanish * Math.PI) * 6, 0xca75ff);
          view(1.4 - 2 * p, 1.36, 4.4 - 0.92 * p);
          break;
        }
        case "accident":
        case "abandon":
        case "mutation":
        case "revive": {
          use(mote, panels[1]);
          const fall =
            id === "accident"
              ? beat(0.35, 0.76)
              : id === "revive"
                ? slumped
                : 1;
          const worker = show(
            shadow,
            0.48 - 1.21 * fall,
            0.18 * fall,
            0,
            -0.32,
            {
              open: 1 - fall,
              power: id === "revive" || (id === "mutation" && u > 0.32),
              bow: 0.34,
              reach: fall * 0.24,
            },
          );
          worker.rotation.set(-fall * 1.57, -0.32 - fall * 1.25, 0, "YXZ");
          if (is("mutation", "revive")) {
            use(door);
            door.position.set(0, 2, -1.3);
          }
          if (id === "abandon") {
            use(door);
            door.position.set(0, 6 - 4 * p, -1.3);
            show(ultra, 0.4, 0, -2 - p * 2, Math.PI, { walk: 0.43 });
          }
          if (id === "accident") {
            violet.flow(V(2.8, 3, -1), shadow.hand(), t * 2, beat(0.12, 0.32));
            flare(shadow.hand(), 9 * Math.sin(p * Math.PI) ** 4, 0xcd62ff);
          }
          if (id === "mutation") {
            flare(shadow.hand(), 1.55 * p, 0x9c22ff);
            worker.rotation.x += 0.08 * Math.sin(a * 3);
          }
          if (id === "revive") {
            show(nameless, 1.33, 0, -0.5, -0.92, {
              reach: 0.78,
              bow: fall * 0.6,
            });
            blue.flow(
              nameless.hand(),
              V(0.62 - 0.14 * p, 0.33 + 1.1 * p, 0),
              t,
              1 - p,
            );
          }
          view(
            0.85 - p,
            1.36 - 0.52 * fall,
            4.7 - 1.28 * fall,
            0,
            1.16 - 0.62 * fall,
          );
          if (id === "mutation")
            view(0.43 - p * 0.5, 1.1, 2.95 - 1.16 * p, 0.04, 0.36, 0.18);
          break;
        }
        case "teach":
        case "learn":
        case "discovery":
          teacher();
          student();
          if (id === "discovery") {
            use(pods);
            pods.position.z = -2.2;
            shadow.root.rotation.y = -1.1 - p * 1.2;
            nameless.root.rotation.y = 1.1 + p * 1.2;
            violet.flow(shadow.hand(), V(0.88, 2.4, -2.2), t, 0.75);
            blue.flow(nameless.hand(false), V(-0.88, 2.4, -2.2), t, 0.75);
            show(ultra, 0, 0, -2, 0.12, { spread: p * 0.6 });
          } else {
            hall.visible = false;
            use(city, balcony, traffic);
            traffic.children.forEach(
              (car, i) =>
                (car.position.x =
                  (((t * 3 + i * 7.14) % 28) - 14) * (i % 2 ? 1 : -1)),
            );
            sky.setHex(0x231e46);
            fog.color.copy(sky);
            rim.color.setHex(0xbc7bff);
            const target =
              id === "teach"
                ? nameless.hand(false)
                : V(0, 1.36 + 3 * p, -2 * p);
            violet.flow(shadow.hand(), target, t, 1 - 0.68 * p);
            flare(target, 1.34 * (1 - p), 0xa243ff);
          }
          view(-1 + 2 * p, 1.5, 3.75 - 0.35 * p);
          break;
        default: {
          use(pods);
          const trapped = id === "inversion";
          sun.intensity = 0.92;
          rim.intensity = 2.1;
          const harvesting = id === "harvest";
          const reverse = id === "reverse";
          const last = id === "awaken";
          const exercise = id === "practice";
          if (exercise || reverse || last || id === "prison") {
            rim.color.setHex(0x5958ff);
            stage.environmentIntensity = 0.13;
          }
          const bow = last
            ? 0.72 * (1 - beat(0.28, 0.74))
            : reverse
              ? 0.6 * (1 - p)
              : trapped
                ? p * 0.64
                : 0.64;
          const left = harvesting ? cast.workerA : nameless;
          const right = harvesting ? cast.workerB : shadow;
          const height = 0.32 + 0.034 * Math.sin(a * 2);
          show(left, -0.88, height, 0, 0, { bow, spread: 0.22 });
          show(right, 0.88, height, 0, 0, {
            bow,
            open: last ? beat(0.48, 0.66) : 0,
            power: !harvesting,
            reach: exercise ? 0.78 * p : reverse ? 0.66 * p : 0,
          });
          if (trapped) {
            use(panels[3]);
            pods.position.z = -2.2 * (1 - beat(0, 0.54));
            flare(V(0, 1.5, 0.35), 5 * Math.sin(p * Math.PI), 0xc352ff);
          }
          if (last) pods.position.y = 2.9 * beat(0.03, 0.66);
          const current = reverse
            ? Math.min(a, 2) * 0.6 - Math.max(0, a - 2) * 0.55
            : t * 0.6;
          if (!last) {
            blue.flow(left.hand(), V(-0.88, 2.5, 0), current);
            violet.flow(
              right.hand(),
              exercise ? right.hand(false) : V(0.88, 2.5, 0),
              current,
            );
          }
          if (reverse) flare(right.hand(), p * 3, 0xbd5aff);
          if (last || exercise || reverse) {
            view(
              1.42 - 0.54 * p,
              1.55 + 0.45 * p,
              (last ? 2.15 : 2.9) - p * (last ? 1.59 : 1),
              0.88,
              last ? 1.83 + 0.15 * p : 1.67,
            );
            if (last) {
              light.intensity = 0.8 + 1.25 * p;
              light.color.setHex(0xd79eff);
            }
          } else view(1.25 - 2.5 * p, 1.76, 4.85 - 0.6 * p, 0, 1.45);
        }
      }
    }
    renderer.render(stage, camera);
  };
}
