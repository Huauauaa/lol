export function createHud(world) {
  const canvas = document.getElementById('minimap');
  const ctx = canvas.getContext('2d');
  const locationLabel = document.getElementById('location-label');
  const modeIndicator = document.getElementById('mode-indicator');
  const size = canvas.width;
  const pad = 5;
  const span = size - pad * 2;

  const toMap = (x, z) => [
    pad + ((x + 140) / 280) * span,
    pad + ((140 - z) / 280) * span,
  ];

  const riverPoints = world.curves.riverCurve.getPoints(80).map((p) => toMap(p.x, p.z));
  const lanePoints = [
    world.curves.midCurve,
    world.curves.topCurve,
    world.curves.botCurve,
  ].map((c) => c.getPoints(80).map((p) => toMap(p.x, p.z)));

  function strokeLine(points, width, color) {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  function drawMap(playerX, playerZ, facing) {
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#0d171c';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(120,160,140,0.10)';
    ctx.lineWidth = 0.5;
    for (let i = 1; i < 4; i++) {
      const p = pad + (span * i) / 4;
      ctx.beginPath(); ctx.moveTo(p, pad); ctx.lineTo(p, size - pad); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pad, p); ctx.lineTo(size - pad, p); ctx.stroke();
    }

    strokeLine(riverPoints, 11, 'rgba(42,112,126,0.85)');
    strokeLine(riverPoints, 5, 'rgba(76,164,178,0.75)');
    lanePoints.forEach((pts) => {
      strokeLine(pts, 7, 'rgba(112,101,72,0.55)');
      strokeLine(pts, 3, 'rgba(206,188,139,0.72)');
    });

    for (const tower of world.towers) {
      const [mx, my] = toMap(tower.x, tower.z);
      ctx.fillStyle = tower.team === 'blue' ? '#69b8e2' : '#e07b80';
      ctx.fillRect(mx - 1.8, my - 1.8, 3.6, 3.6);
    }

    for (const team of ['blue', 'red']) {
      const [bx, bz] = world.bases[team];
      const [mx, my] = toMap(bx, bz);
      ctx.beginPath();
      ctx.arc(mx, my, 8, 0, Math.PI * 2);
      ctx.fillStyle = team === 'blue' ? 'rgba(74,166,216,0.28)' : 'rgba(223,98,104,0.28)';
      ctx.fill();
      ctx.strokeStyle = team === 'blue' ? '#79c5ec' : '#ef9499';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    const [px, py] = toMap(playerX, playerZ);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(facing - Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(6.5, 0);
    ctx.lineTo(-4.5, 4.2);
    ctx.lineTo(-2.2, 0);
    ctx.lineTo(-4.5, -4.2);
    ctx.closePath();
    ctx.fillStyle = '#fff3c4';
    ctx.shadowColor = '#ffd782';
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.restore();
  }

  let lastLabel = 0;
  function updateLabel(x, z, now) {
    if (now - lastLabel < 180) return;
    lastLabel = now;
    let label;
    const b = Math.hypot(x + 110, z + 110);
    const r = Math.hypot(x - 110, z - 110);
    if (b < 33) label = '蓝方基地 · 泉水';
    else if (r < 33) label = '红方基地 · 泉水';
    else if (world.riverDist(x, z) < 17) label = '河道 · 水流';
    else if (world.laneDist(x, z) < 10) {
      const mid = Math.abs(x - z) < 22;
      label = mid ? '中路 · 兵线' : z > 0 ? '上路 · 兵线' : '下路 · 兵线';
    } else label = '野区 · 草丛';
    locationLabel.textContent = `${label}　 ${Math.round(x)}, ${Math.round(z)}`;
  }

  function setMode(firstPerson) {
    modeIndicator.textContent = firstPerson ? '第一人称' : '第三人称';
  }

  return { drawMap, updateLabel, setMode };
}
