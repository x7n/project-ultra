import * as T from "three";
import { additive } from "../effects/light";

export async function earth() {
  const land: number[][][] = await (await fetch("/assets/land.json")).json();
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#073477";
  ctx.fillRect(0, 0, 2048, 1024);
  ctx.fillStyle = "#54aea5";
  ctx.strokeStyle = "#aaffff";
  for (const coast of land) {
    ctx.beginPath();
    for (const [lon, lat] of coast)
      ctx.lineTo(((lon + 180) * 2048) / 360, ((90 - lat) * 1024) / 180);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const globe = new T.Mesh(
    new T.SphereGeometry(1, 96, 64),
    new T.MeshPhongMaterial({ map, shininess: 18 }),
  );
  const air = new T.Mesh(
    globe.geometry,
    new T.ShaderMaterial({
      ...additive,
      vertexShader: `
      varying float rim;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        rim=1.-max(0.,dot(normalMatrix*normal,normalize(-p.xyz)));
        gl_Position=projectionMatrix*p;
      }`,
      fragmentShader: `
      varying float rim;
      void main(){gl_FragColor=vec4(.25,.73,1.,pow(rim,3.));}
    `,
    }),
  );
  air.scale.setScalar(1.014);
  globe.add(air);
  return globe;
}
