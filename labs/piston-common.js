function drawPiston(kit, shell, compressed) {
  const { silver, gold, cyan, fmt, box, line, label, values, bead, thermometer } = kit;
  const { c, result, shown, progress } = shell;
  const len = compressed
    ? 0.75 * c.volume
    : (shown ? c.initialVolume + progress * result.delta : c.initialVolume) * 0.107;
  const x = -14 + len;
  for (const y of [-4, 4]) line(-14, y, 10, y, silver, 0.36);
  box(-14, 0, 0.6, 8, silver);
  box(-14 + len / 2, 0, len, 7.6, '#21597d');
  for (let j = 0; j < 24; j++)
    bead(-14 + len * (((j % 6) + 0.5) / 6), -2.7 + Math.floor(j / 6) * 1.8, cyan, 0.53);
  box(x, 0, 0.95, 7.8, gold, 4);
  box((x + 13) / 2, 0, 13 - x, 1, silver, 3);
  if (compressed) {
    label(0, 10, '空気 ' + c.volume + ' mL');
    for (const n of values('volume')) line(-14 + n * 0.75, -4, -14 + n * 0.75, -5, silver);
    label(0, -9, shown ? '圧力 ' + fmt(result.value) + ' kPa' : '← 押す　引く →', gold, shown);
  } else {
    thermometer(14, (c.temperature - 25) / 2, c.temperature);
    line(-14 + 0.107 * c.initialVolume, -6, -14 + 0.107 * c.initialVolume, 6, '#ffb8d4', 0.15, 5);
    label(-3, 10, '20℃で ' + c.initialVolume + ' mL');
    label(-3, -10, shown ? '体積 ' + fmt(result.value) + ' mL' : 'ピンクは最初の位置', '#ffb8d4', shown);
  }
}
