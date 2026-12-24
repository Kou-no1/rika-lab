function drawOptics(kit, shell, mirror) {
  const { silver, gold, cyan, rad, shape, box, line, arrow, label, arc } = kit;
  const { c, result, shown, chosen, pin } = shell;
  const side = mirror ? 1 : -1,
    a = rad(c.angle),
    b = rad(result.value);
  if (!mirror) box(0, -7.5, 36, 15, c.medium === 'water' ? '#0f6490' : '#526c89', -3);
  box(0, -0.23, 35, 0.46, silver, -1);
  label(-13, -3, mirror ? '鏡' : c.medium === 'water' ? '水' : 'ガラス');
  label(-13, 12, '空気');
  for (let k = -13; k <= 13; k += 2) line(0, k, 0, k + 0.9, silver, 0.08, 1);
  label(0, 13.8, '法線');
  for (let i = -75; i <= 75; i += 15) {
    const t = rad(i),
      dir = i > 0 ? side : 1;
    line(
      8 * Math.sin(t),
      dir * 8 * Math.cos(t),
      8.6 * Math.sin(t),
      dir * 8.6 * Math.cos(t),
      silver,
      0.11,
    );
  }
  const x = -12 * Math.sin(a),
    y = 12 * Math.cos(a);
  shape('ball', x, y, 3, 2.7, 2.7, 2.7, gold);
  arrow(x, y, 0, 0, gold);
  arc(0, 0, 4, Math.PI / 2, Math.PI / 2 + a, gold);
  label(-12, 9, '入射 ' + c.angle + '°', gold);
  const pred = rad(+pin.value);
  if (chosen)
    for (let k = 1; k < 13; k += 1.3)
      line(
        k * Math.sin(pred),
        side * k * Math.cos(pred),
        (k + 0.7) * Math.sin(pred),
        side * (k + 0.7) * Math.cos(pred),
        '#ed9ee9',
        0.15,
        3,
        true,
      );
  if (shown) {
    arrow(0, 0, 12 * Math.sin(b), side * 12 * Math.cos(b), cyan, mirror && b === 0 ? 0.11 : 0.23);
    arc(0, 0, 5, (side * Math.PI) / 2, side * (Math.PI / 2 - b), cyan);
    label(
      12,
      side * 10,
      (mirror ? '反射 ' : '屈折 ') + Number(result.value.toFixed(1)) + '°',
      cyan, true,
    );
  }
}
