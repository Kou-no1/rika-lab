import {acquire} from "./bench3d.src.js";
import * as T from 'three';

// 1単位=1cm。2Dの図（幅400・高さ210、1cm=17）と同じ範囲を正面から少し見下ろす。
// 温度はここで計算せず、渡された値を色と液の高さにするだけ。
window.createHeat3D = (canvas, lost) => {
  const lease = acquire(canvas);
  if (!lease) return null;
  const { renderer } = lease;
  canvas = lease.canvas;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const HALF_W = 400 / 34, HALF_H = 210 / 34, PITCH = 0.17, YAW = -0.1;
  const camera = new T.OrthographicCamera(-HALF_W, HALF_W, HALF_H, -HALF_H, 1, 200);
  const center = new T.Vector3(0, 13 / 17, 0);
  camera.position.set(Math.sin(YAW) * Math.cos(PITCH), Math.sin(PITCH), Math.cos(YAW) * Math.cos(PITCH))
    .multiplyScalar(60).add(center);
  camera.lookAt(center);
  camera.updateMatrixWorld();

  scene.add(new T.HemisphereLight(0xffffff, 0x8fa8b4, 1.6));
  const sun = new T.DirectionalLight(0xffffff, 1.7);
  sun.position.set(-7, 16, 11);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, near: 1, far: 60 });
  scene.add(sun);

  const resources = new Set();
  const keep = (x) => { resources.add(x); return x; };
  const material = (color, metalness = 0.3, roughness = 0.42) =>
    keep(new T.MeshStandardMaterial({ color, metalness, roughness }));
  function mesh(parent, geometry, mat, x, y, z, shadow = true) {
    const m = new T.Mesh(keep(geometry), mat);
    m.position.set(x, y, z);
    m.castShadow = shadow;
    parent.add(m);
    return m;
  }
  const box = (p, w, h, d, m, x, y, z) => mesh(p, new T.BoxGeometry(w, h, d), m, x, y, z);
  const post = (p, r, h, m, x, y, z) => mesh(p, new T.CylinderGeometry(r, r, h, 24), m, x, y, z);

  const iron = material(0x33414d, 0.65, 0.45), steel = material(0xaebfc9, 0.7, 0.3);
  const red = material(0xb4472d, 0.2, 0.5), white = material(0xe8eef1, 0.1, 0.5);
  const floor = mesh(scene, new T.PlaneGeometry(60, 30), keep(new T.ShadowMaterial({ opacity: 0.16 })), 0, -5.3, 0, false);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;

  // 鉄製スタンド（棒の後ろに立て、腕の先のクランプで棒を支える）。
  const stand = new T.Group();
  scene.add(stand);
  const CLAMP = 7.4;
  box(stand, 5, 0.45, 3.4, iron, CLAMP, -5.05, -2.6);
  post(stand, 0.24, 9.4, steel, CLAMP, -0.4, -3.4);
  const boss = box(stand, 0.9, 0.9, 0.9, iron, CLAMP, 0, -3.4);
  const arm = post(stand, 0.17, 3, steel, CLAMP, 0, -1.9);
  arm.rotation.x = Math.PI / 2;
  const jaw = mesh(stand, new T.TorusGeometry(0.62, 0.17, 12, 28), iron, CLAMP, 0, 0);
  jaw.rotation.y = Math.PI / 2;

  const rod = new T.Group();
  scene.add(rod);
  const RADIUS = 0.45;
  const segment = keep(new T.CylinderGeometry(RADIUS, RADIUS, 0.251, 24, 1, true).rotateZ(Math.PI / 2));
  const mark = keep(new T.BoxGeometry(0.251, 0.18, 0.4));
  const markMaterial = keep(new T.MeshBasicMaterial({ color: 0x7a1d00, toneMapped: false }));
  const cells = [], marks = [];
  for (let i = 0; i < 80; i++) {
    const x = (i + 0.5) / 4 - 10;
    const mat = keep(new T.MeshStandardMaterial({ metalness: 0.15, roughness: 0.4, toneMapped: false }));
    const cell = new T.Mesh(segment, mat);
    cell.position.x = x;
    cell.castShadow = true;
    rod.add(cell);
    cells.push(cell);
    const under = new T.Mesh(mark, markMaterial);
    under.position.set(x, -0.82, 0);
    under.visible = false;
    rod.add(under);
    marks.push(under);
  }
  const cap = keep(new T.CircleGeometry(RADIUS, 24));
  const caps = [-10, 10].map((x, i) => {
    const m = new T.Mesh(cap, cells[i ? 79 : 0].material);
    m.position.x = x;
    m.rotation.y = i ? Math.PI / 2 : -Math.PI / 2;
    rod.add(m);
    return m;
  });

  // 加熱器（炎ではなく、80℃に保つ台）。
  const heater = new T.Group();
  scene.add(heater);
  const block = box(heater, 1, 1.5, 1.6, red, 0, 0, 0);
  const plate = box(heater, 1.02, 0.18, 1.62, steel, 0, 0, 0);
  const column = post(heater, 0.22, 1, iron, 0, 0, 0);
  const foot = box(heater, 2.4, 0.35, 2.2, iron, 0, -5.1, 0);

  const glass = keep(new T.MeshStandardMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.45, metalness: 0.1, roughness: 0.15, depthWrite: false }));
  const liquid = keep(new T.MeshBasicMaterial({ color: 0xc0271c, toneMapped: false }));
  const grey = keep(new T.MeshStandardMaterial({ color: 0xb9c4ca, roughness: 0.4 }));
  const meters = [0, 1, 2].map((i) => {
    const group = new T.Group();
    rod.add(group);
    const height = (68 - 9 * i) / 17;
    post(group, 0.2, height, glass, 0, height / 2 + RADIUS * 0.6, 0.12).castShadow = false;
    const bulb = mesh(group, new T.SphereGeometry(0.3, 20, 14), liquid, 0, RADIUS * 0.9, 0.2);
    const column_ = post(group, 0.09, 1, liquid, 0, 0, 0.14);
    column_.castShadow = false;
    for (let k = 1; k < 6; k++) box(group, 0.18, 0.04, 0.04, white, 0.2, RADIUS + (height - 0.4) * k / 6, 0.2);
    return { group, bulb, column: column_, height };
  });

  let last = null, width = 0, tall = 0, disposed = false;
  function render() {
    if (disposed || !canvas.clientWidth || !canvas.clientHeight) return;
    if (width !== canvas.clientWidth || tall !== canvas.clientHeight) {
      width = canvas.clientWidth;
      tall = canvas.clientHeight;
      renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
      renderer.setSize(width, tall, false);
    }
    renderer.render(scene, camera);
  }
  const angle = (tilted) => (tilted ? 12 * Math.PI / 180 : 0);
  // 棒の上の cm の位置（lift は棒からの高さcm）を、2Dの図と同じ座標にする。
  function project(tilted, cm, lift = 0) {
    const a = angle(tilted), d = cm - 10;
    const v = new T.Vector3(d * Math.cos(a) - lift * Math.sin(a), d * Math.sin(a) + lift * Math.cos(a), 0).project(camera);
    return [(1 + v.x) * 200, (1 - v.y) * 105];
  }
  // state: { tilted, from, to, sensors, cells: 色の配列|null, hot: 40℃以上の配列|null, levels: 0..1の配列|null }
  function draw(state) {
    if (state) last = state;
    if (!last) return;
    const { tilted, from, to, sensors, cells: colors, hot, levels } = last;
    rod.rotation.z = angle(tilted);
    cells.forEach((cell, i) => {
      const color = colors ? colors[i] : '#b9c4ca';
      cell.material.color.set(color);
      cell.material.emissive.set(colors ? color : '#000000');
      cell.material.emissiveIntensity = 0.3;
      marks[i].visible = !!hot?.[i];
    });
    const y = (CLAMP) * Math.tan(angle(tilted));
    boss.position.y = arm.position.y = jaw.position.y = y;
    const x = (from + to) / 2 - 10, top = x * Math.tan(angle(tilted)) - 0.6;
    heater.position.x = x;
    block.position.y = top - 0.75;
    plate.position.y = top;
    const bottom = -5;
    column.scale.y = Math.max(0.1, top - 1.5 - bottom);
    column.position.y = bottom + column.scale.y / 2;
    foot.position.y = -5.1;
    meters.forEach((meter, i) => {
      meter.group.position.x = sensors[i] - 10;
      meter.bulb.material = levels ? liquid : grey;
      meter.column.visible = !!levels;
      if (levels) {
        const h = Math.max(0.05, (meter.height - 0.45) * levels[i]);
        meter.column.scale.y = h;
        meter.column.position.y = RADIUS + h / 2;
      }
    });
    render();
  }
  const observer = new ResizeObserver(() => draw());
  observer.observe(canvas);
  canvas.addEventListener('webglcontextlost', lost);
  return {
    draw,
    project,
    dispose() {
      disposed = true;
      observer.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      for (const r of resources) r.dispose();
      sun.shadow.dispose();
      lease.release();
    },
  };
};
