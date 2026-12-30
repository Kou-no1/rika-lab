import * as T from 'three';
import { acquire } from './bench3d.src.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Keep the reading plane aligned with the SVG graduations in both projections.
window.createGrade4 = (placeholder, id, lost) => {
  const lease = acquire(placeholder);
  if (!lease) return null;
  const { renderer, canvas } = lease;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(0, 360, 260, 0, 1, 900);
  camera.position.z = 490;
  const light = new T.DirectionalLight(0xfff4dd, 2.25);
  light.position.set(-4, 8, 6);
  scene.add(light, new T.HemisphereLight(0xe8f7ff, 0x9db9cc, 2.1));
  const resources = new Set();
  function material(color, opacity = 1, roughness = 0.38) {
    const m = new T.MeshStandardMaterial({
      color,
      roughness,
      transparent: opacity < 1,
      opacity,
      depthWrite: opacity === 1,
    });
    resources.add(m);
    return m;
  }
  function object(geo, mat, x, y, z) {
    const mesh = new T.Mesh(geo, mat);
    resources.add(geo);
    mesh.position.set(x, 260 - y, z);
    scene.add(mesh);
    return mesh;
  }
  const cyl = (r, h, m, x, y, z = 0) => object(new T.CylinderGeometry(r, r, h, 48), m, x, y, z);
  const ring = (r, x, y, m) => {
    const a = object(new T.TorusGeometry(r, 1.7, 10, 64), m, x, y, 0);
    a.rotation.x = 1.45;
    return a;
  };
  const sphere = new T.SphereGeometry(1, 16, 10);
  const ball = (x, y, z, r, m) => {
    const a = object(sphere, m, x, y, z);
    a.scale.setScalar(r);
    return a;
  };
  const slate = material(0x204257),
    rim = material(0x6291a5),
    water = material(0x168ccc, 0.68);
  const glass = material(0x98d3eb, 0.19, 0.12);
  const vessel = (x, y, r, h) => {
    const shell = object(new T.CylinderGeometry(r, r, h, 64, 1, true), glass, x, y, 0);
    shell.renderOrder = 3;
    ring(r, x, y - h / 2, rim);
    ring(r, x, y + h / 2, rim);
  };
  let update;
  if (id === 'compression') {
    vessel(160, 130, 56, 178);
    cyl(13, 24, material(0xc96932), 160, 231);
    cyl(57, 5, rim, 160, 220);
    const piston = cyl(54, 10, slate, 160, 54),
      stem = cyl(11, 33, rim, 160, 36);
    const fluid = cyl(54, 160, water, 160, 138);
    const dots = Array.from({ length: 24 }, (_, i) => ball(0, 0, ((i % 3) - 1) * 16, 4, slate));
    update = (s) => {
      piston.position.y = 265 - s.y;
      stem.position.y = 284 - s.y;
      fluid.visible = !s.air;
      dots.forEach((dot, i) => {
        dot.visible = s.air;
        dot.position.x = s.dots[i][0];
        dot.position.y = 260 - s.dots[i][1];
      });
    };
  } else {
    vessel(160, 126, 79, 152);
    const body = object(new RoundedBoxGeometry(188, 30, 110, 3, 6), slate, 160, 224, 0);
    body.rotation.x = 0.1;
    const coil = material(0xe9641b);
    cyl(81, 7, coil, 160, 207);
    // 奥の水を先に、手前に薄い水色を描き、沈んだ氷の輪郭を残す。
    const fluid = cyl(77, 1, material(0x168ccc, 0.24), 160, 202);
    water.side = T.BackSide;
    const back = new T.Mesh(fluid.geometry, water);
    back.renderOrder = -1;
    fluid.add(back);
    fluid.renderOrder = 2;
    const ice = material(0xd8f9ff, 0.96, 0.18);
    const cube = new RoundedBoxGeometry(1, 1, 1, 2, 0.12);
    const cubes = Array.from({ length: 16 }, (_, i) => {
      const m = object(cube, ice, 0, 0, i % 2 ? 5 : -9);
      // 上下の端を2Dの座標に合わせ、回転で底や水面から突き出させない。
      m.rotation.y = i % 2 ? 0.08 : -0.08;
      return m;
    });
    const red = material(0xc22e21);
    cyl(5, 171, material(0xb4d2dc), 226, 102, 60);
    const column = cyl(2.6, 1, red, 226, 185, 66);
    ball(226, 188, 66, 7, red);
    const foam = material(0xffffff, 0.86),
      fog = material(0x97bace, 0.4);
    const bubbles = Array.from({ length: 12 }, () => ball(0, 0, 42, 4, foam));
    const mist = Array.from({ length: 18 }, () => ball(0, 0, 0, 6, fog));
    update = (s) => {
      coil.emissive.setHex(s.started ? 0xcc3100 : 0);
      fluid.visible = s.water > 0;
      fluid.scale.y = 202 - s.top;
      fluid.position.y = 58 + fluid.scale.y / 2;
      column.scale.y = 186 - s.level;
      column.position.y = 74 + column.scale.y / 2;
      cubes.forEach((m, i) => {
        m.visible = s.ice > 0 && i < s.cubes.length;
        if (m.visible) {
          m.scale.setScalar(s.side);
          m.position.x = s.cubes[i][0];
          m.position.y = 260 - s.cubes[i][1];
        }
      });
      for (const [arr, points] of [
        [bubbles, s.bubbles],
        [mist, s.mist],
      ])
        arr.forEach((m, i) => {
          m.visible = s.boil;
          if (s.boil) {
            m.position.x = points[i][0];
            m.position.y = 260 - points[i][1];
          }
        });
    };
  }
  let w, h;
  function resize() {
    if (!canvas.clientWidth) return;
    if (w !== canvas.clientWidth || h !== canvas.clientHeight) {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setSize(w, h, false);
    }
    renderer.render(scene, camera);
  }
  canvas.addEventListener('webglcontextlost', lost);
  return {
    resize,
    draw(state) {
      update(state);
      resize();
    },
    dispose() {
      canvas.removeEventListener('webglcontextlost', lost);
      resources.forEach((r) => r.dispose());
      lease.release();
    },
  };
};
