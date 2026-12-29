import * as T from "three";
import { additive } from "../effects/light";

export async function earth() {
  const loader = new T.TextureLoader();
  const [map, clouds] = await Promise.all(
    ["daymap", "clouds"].map((name) =>
      loader.loadAsync("/assets/" + name + ".jpg"),
    ),
  );
  map.colorSpace = T.SRGBColorSpace;
  const globe = new T.Mesh(
    new T.SphereGeometry(1, 96, 64),
    new T.MeshPhongMaterial({ map, shininess: 18 }),
  );
  const layer = new T.Mesh(
    globe.geometry,
    new T.MeshStandardMaterial({
      alphaMap: clouds,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    }),
  );
  layer.scale.setScalar(1.008);
  globe.add(layer);
  const air = new T.Mesh(
    globe.geometry,
    new T.ShaderMaterial({
      ...additive,
      vertexShader: `
      varying float rim;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        rim=1.-max(0.,dot(normalize(normalMatrix*normal),normalize(-p.xyz)));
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
