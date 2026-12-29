import type { WebGLRenderer, PerspectiveCamera } from "three";
export function fitViewport(
  renderer: WebGLRenderer,
  camera: PerspectiveCamera,
) {
  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.fov = (360 / Math.PI) * Math.atan(0.46 / Math.min(camera.aspect, 1));
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);
}
