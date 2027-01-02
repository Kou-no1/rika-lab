import * as T from 'three';
import { acquire } from './bench3d.src.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// 同じ観察面に立体を置き、目盛りと操作位置を2Dと一致させる。
window.createSchool = (placeholder, lost) => {
  const lease = acquire(placeholder);
  if (!lease) return null;
  const { canvas, renderer } = lease;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(0, 360, 260, 0, 1, 2600);
  camera.position.z = 2400;
  const key = new T.DirectionalLight(0xfff6de, 2.45);
  key.position.set(-5, 9, 7);
  scene.add(key, new T.HemisphereLight(0xf7feff, 0x9aabcb, 1.9));
  const box = new RoundedBoxGeometry(1, 1, 1, 2, 0.09),
    sphere = new T.SphereGeometry(0.5, 28, 20);
  const pool = [],
    materials = new Map();
  let width, height;
  function resize() {
    if (!canvas.clientWidth) return;
    if (width !== canvas.clientWidth || height !== canvas.clientHeight) {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setSize(width, height, false);
    }
    renderer.render(scene, camera);
  }
  function draw(shapes) {
    shapes.forEach(({ x, y, w, h, color, round, alpha }, i) => {
      const k = color + ':' + alpha;
      if (!materials.has(k))
        materials.set(
          k,
          new T.MeshStandardMaterial({
            color,
            roughness: 0.44,
            transparent: alpha < 1,
            opacity: alpha,
            depthWrite: alpha === 1,
          }),
        );
      const geometry = round ? sphere : box,
        mat = materials.get(k);
      if (!pool[i]) {
        pool[i] = new T.Mesh(geometry, mat);
        scene.add(pool[i]);
      }
      const mesh = pool[i];
      mesh.geometry = geometry;
      mesh.material = mat;
      mesh.visible = true;
      mesh.position.set(x, 260 - y, i * 44);
      const depth = Math.min(32, w, h);
      mesh.scale.set(w, h, depth);
      const angle = round ? 0 : Math.min(0.21, (depth / Math.max(w, h)) * 0.45);
      mesh.rotation.set(angle, -angle, 0);
    });
    for (let i = shapes.length; i < pool.length; i++) pool[i].visible = false;
    resize();
  }
  canvas.addEventListener('webglcontextlost', lost);
  return {
    draw,
    resize,
    dispose() {
      canvas.removeEventListener('webglcontextlost', lost);
      for (const item of [box, sphere, ...materials.values()]) item.dispose();
      lease.release();
    },
  };
};
