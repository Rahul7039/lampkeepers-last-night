// paint.js — every picture in the game is drawn here, in code, on canvas.
// Two painted scenes (the porch at dusk, the lamp room), the characters
// Wren, Old Tam, Mackerel the cat and the thieving gull, and the ship out
// at sea. No image files: gradients, paths and light.

// Canvas size the whole game is composed at.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 596;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, 520);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

// --- stars -----------------------------------------------------------------
function drawStars(ctx, t, count, seed) {
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let i = 0; i < count; i++) {
    const x = rand() * VIEW_W;
    const y = rand() * 300;
    const r = 0.6 + rand() * 1.4;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.7 + i * 1.7));
    ctx.globalAlpha = tw * (1 - y / 420);
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx) {
  const g = ctx.createRadialGradient(840, 84, 8, 840, 84, 90);
  g.addColorStop(0, 'rgba(255, 240, 200, 0.55)');
  g.addColorStop(1, 'rgba(255, 240, 200, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(730, 0, 220, 200);
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(840, 84, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(210, 190, 150, 0.5)';
  ctx.beginPath();
  ctx.arc(828, 76, 7, 0, Math.PI * 2);
  ctx.arc(852, 92, 5, 0, Math.PI * 2);
  ctx.arc(838, 100, 4, 0, Math.PI * 2);
  ctx.fill();
}

// --- the sea ----------------------------------------------------------------
function drawSea(ctx, t, shipProgress, lit) {
  ctx.fillStyle = '#131c3a';
  ctx.fillRect(0, 380, VIEW_W, 240);
  // A far band of last light on the water.
  const g = ctx.createLinearGradient(0, 380, 0, 470);
  g.addColorStop(0, 'rgba(232, 140, 70, 0.28)');
  g.addColorStop(1, 'rgba(232, 140, 70, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 380, VIEW_W, 90);
  // Rolling wave strokes.
  ctx.strokeStyle = 'rgba(150, 180, 230, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const y = 400 + row * 26;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 16) {
      const wave = Math.sin(x * 0.02 + t * 1.1 + row * 1.4) * 4;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.globalAlpha = 0.55 - row * 0.05;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  drawShip(ctx, t, shipProgress, lit);
}

function drawShip(ctx, t, progress, lit) {
  // The Merriweather creeps from the horizon toward the rocks as the
  // puzzle advances; when the lamp is lit she turns away.
  const x = lerp(980, 180, progress) + (lit ? 60 * Math.sin(t * 0.4) : 0);
  const y = 402 + Math.sin(t * 0.9) * 2;
  const scale = lerp(0.55, 1.15, progress);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#0a0e22';
  // Hull.
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.lineTo(58, 0);
  ctx.lineTo(44, 16);
  ctx.lineTo(-44, 16);
  ctx.closePath();
  ctx.fill();
  // Two masts and sails, ghostly in the fog.
  ctx.fillStyle = '#141a36';
  ctx.fillRect(-34, -52, 4, 52);
  ctx.fillRect(22, -44, 4, 44);
  ctx.fillStyle = 'rgba(220, 210, 190, 0.5)';
  ctx.beginPath();
  ctx.moveTo(-30, -50);
  ctx.lineTo(-30, -6);
  ctx.lineTo(-2, -6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(26, -42);
  ctx.lineTo(26, -6);
  ctx.lineTo(50, -6);
  ctx.closePath();
  ctx.fill();
  // Her lanterns: two warm dots that answer the lighthouse when it wakes.
  ctx.fillStyle = lit ? '#ffe9a8' : '#c98a4a';
  ctx.beginPath();
  ctx.arc(-34, -56, 3.5, 0, Math.PI * 2);
  ctx.arc(24, -48, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// --- the lighthouse ----------------------------------------------------------
function drawLighthouse(ctx, t, lit) {
  const baseX = 1010;
  const baseY = GROUND_Y;
  // Tower: tapered, brick courses, dusk-warm stone.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(baseX - 62, baseY);
  ctx.lineTo(baseX - 34, 150);
  ctx.lineTo(baseX + 34, 150);
  ctx.lineTo(baseX + 62, baseY);
  ctx.closePath();
  const g = ctx.createLinearGradient(baseX - 62, 0, baseX + 62, 0);
  g.addColorStop(0, '#8a6a52');
  g.addColorStop(0.5, '#c9a37e');
  g.addColorStop(1, '#6d4f3a');
  ctx.fillStyle = g;
  ctx.fill();
  // Brick courses.
  ctx.strokeStyle = 'rgba(60, 40, 26, 0.35)';
  ctx.lineWidth = 1.5;
  for (let y = baseY - 14; y > 160; y -= 22) {
    const half = lerp(62, 34, (baseY - y) / (baseY - 150));
    ctx.beginPath();
    ctx.moveTo(baseX - half, y);
    ctx.lineTo(baseX + half, y);
    ctx.stroke();
  }
  // Small windows up the tower, warm when the lamp is lit.
  for (const [wy, s] of [[470, 1], [360, 0.9], [255, 0.8]]) {
    ctx.fillStyle = lit ? '#ffd98a' : '#2a2118';
    ctx.beginPath();
    ctx.arc(baseX, wy, 7 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3d2c12';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Gallery railing and lamp room.
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(baseX - 52, 138, 104, 12);
  ctx.fillStyle = '#1c2438';
  ctx.fillRect(baseX - 40, 84, 80, 54);
  // The great lens: dark glass until lit, then a burning heart.
  const lensG = ctx.createRadialGradient(baseX, 112, 4, baseX, 112, 46);
  if (lit) {
    lensG.addColorStop(0, '#fff8dc');
    lensG.addColorStop(0.45, '#ffd76a');
    lensG.addColorStop(1, 'rgba(255, 180, 60, 0.15)');
  } else {
    lensG.addColorStop(0, '#3a4666');
    lensG.addColorStop(1, '#141a30');
  }
  ctx.fillStyle = lensG;
  ctx.beginPath();
  ctx.arc(baseX, 112, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0e1226';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(baseX, 112, 34, 0, Math.PI * 2);
  ctx.stroke();
  // Lens ribs.
  ctx.strokeStyle = lit ? 'rgba(255, 240, 190, 0.8)' : 'rgba(120, 140, 190, 0.4)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(baseX + Math.cos(a) * 8, 112 + Math.sin(a) * 8);
    ctx.lineTo(baseX + Math.cos(a) * 32, 112 + Math.sin(a) * 32);
    ctx.stroke();
  }
  // Roof cap.
  ctx.fillStyle = '#1c1420';
  ctx.beginPath();
  ctx.moveTo(baseX - 46, 84);
  ctx.lineTo(baseX, 52);
  ctx.lineTo(baseX + 46, 84);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // The lit beam sweeps the sky and sea.
  if (lit) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const angle = Math.sin(t * 0.5) * 0.5 - 0.35;
    ctx.translate(baseX, 112);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, -700, 0);
    beam.addColorStop(0, 'rgba(255, 220, 120, 0.55)');
    beam.addColorStop(1, 'rgba(255, 220, 120, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(-700, -90);
    ctx.lineTo(-700, 60);
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Halo over the whole tower top.
    const halo = ctx.createRadialGradient(baseX, 112, 10, baseX, 112, 190);
    halo.addColorStop(0, 'rgba(255, 214, 110, 0.5)');
    halo.addColorStop(1, 'rgba(255, 214, 110, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(baseX - 200, -80, 400, 400);
  }

  // Lamp-room door at the tower base.
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath();
  ctx.moveTo(baseX - 26, baseY);
  ctx.lineTo(baseX - 22, baseY - 74);
  ctx.quadraticCurveTo(baseX, baseY - 84, baseX + 22, baseY - 74);
  ctx.lineTo(baseX + 26, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(baseX + 14, baseY - 34, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

// --- the cottage --------------------------------------------------------------
function drawCottage(ctx, t, lit) {
  // Stone walls.
  ctx.fillStyle = '#7d7468';
  ctx.fillRect(60, 430, 300, 166);
  ctx.strokeStyle = 'rgba(40, 32, 22, 0.4)';
  ctx.lineWidth = 1.5;
  for (let y = 452; y < 596; y += 24) {
    ctx.beginPath();
    ctx.moveTo(60, y);
    ctx.lineTo(360, y);
    ctx.stroke();
  }
  // Thatch roof.
  ctx.fillStyle = '#a8845a';
  ctx.beginPath();
  ctx.moveTo(40, 436);
  ctx.lineTo(210, 330);
  ctx.lineTo(380, 436);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(90, 60, 30, 0.6)';
  for (let i = 0; i < 9; i++) {
    const x = 70 + i * 34;
    ctx.beginPath();
    ctx.moveTo(x, 428 - Math.abs(x - 210) * 0.28);
    ctx.lineTo(x + 12, 436 - Math.abs(x - 210) * 0.28);
    ctx.stroke();
  }
  // Warm window with a kettle silhouette.
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(96, 466, 74, 62);
  const winG = ctx.createLinearGradient(100, 470, 100, 524);
  winG.addColorStop(0, '#ffd98a');
  winG.addColorStop(1, '#e89a4a');
  ctx.fillStyle = winG;
  ctx.fillRect(101, 471, 64, 52);
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(133, 471);
  ctx.lineTo(133, 523);
  ctx.moveTo(101, 497);
  ctx.lineTo(165, 497);
  ctx.stroke();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.moveTo(118, 523);
  ctx.quadraticCurveTo(112, 505, 122, 502);
  ctx.lineTo(142, 502);
  ctx.quadraticCurveTo(150, 508, 144, 523);
  ctx.closePath();
  ctx.fill();
  // Door, ajar, with light spilling.
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(252, 470, 62, 126);
  ctx.fillStyle = 'rgba(255, 200, 110, 0.85)';
  ctx.fillRect(258, 476, 50, 120);
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(258, 476, 22, 120);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(300, 534, 3, 0, Math.PI * 2);
  ctx.fill();
  // Roof ledge where the gull nests.
  ctx.fillStyle = '#6d5a44';
  ctx.fillRect(330, 420, 90, 12);
}

// --- porch furniture and ground ----------------------------------------------
function drawPorch(ctx, t, flags) {
  // Rocky ground and path.
  const g = ctx.createLinearGradient(0, 560, 0, 720);
  g.addColorStop(0, '#4a4034');
  g.addColorStop(1, '#241f18');
  ctx.fillStyle = g;
  ctx.fillRect(0, 560, VIEW_W, 160);
  ctx.fillStyle = 'rgba(20, 16, 10, 0.5)';
  for (const [x, y, r] of [[80, 640, 26], [420, 668, 34], [760, 650, 22], [1180, 668, 30], [560, 690, 40]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Bench with the oil can.
  ctx.fillStyle = '#5a4026';
  ctx.fillRect(392, 540, 130, 12);
  ctx.fillRect(404, 552, 10, 44);
  ctx.fillRect(500, 552, 10, 44);
  if (!flags.tookOil) {
    ctx.fillStyle = '#7a5a28';
    ctx.fillRect(452, 508, 34, 32);
    ctx.fillStyle = '#8a6a30';
    ctx.beginPath();
    ctx.moveTo(486, 512);
    ctx.lineTo(506, 496);
    ctx.lineTo(510, 502);
    ctx.lineTo(492, 518);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(460, 524, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Tam's chair, by the cottage door.
  ctx.fillStyle = '#6d4a2c';
  ctx.fillRect(322, 500, 12, 96);
  ctx.fillRect(322, 500, 66, 12);
  ctx.fillRect(376, 512, 12, 84);
  ctx.fillRect(322, 546, 66, 10);
  // Matches on the cottage windowsill until taken.
  if (!flags.tookMatches) {
    ctx.fillStyle = '#8a3b2e';
    ctx.fillRect(176, 452, 30, 12);
    ctx.fillStyle = '#c9a45c';
    ctx.fillRect(176, 452, 30, 4);
    ctx.strokeStyle = '#f3e9d2';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(182, 460);
    ctx.lineTo(196, 456);
    ctx.stroke();
  }
  // Spectacles glinting on the ground until taken.
  if (!flags.tookSpectacles) {
    const tw = 0.5 + 0.5 * Math.sin(t * 2.4);
    ctx.strokeStyle = `rgba(255, 240, 190, ${0.5 + tw * 0.5})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(330, 592, 7, 0, Math.PI * 2);
    ctx.arc(348, 592, 7, 0, Math.PI * 2);
    ctx.moveTo(337, 592);
    ctx.lineTo(341, 592);
    ctx.stroke();
  }
  // Crank handle on the porch after the gull drops it.
  if (flags.crankDropped && !flags.tookCrank) {
    const tw = 0.5 + 0.5 * Math.sin(t * 2.4);
    ctx.strokeStyle = `rgba(255, 220, 130, ${0.5 + tw * 0.5})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(700, 606, 8, 0, Math.PI * 2);
    ctx.moveTo(708, 606);
    ctx.lineTo(726, 606);
    ctx.lineTo(726, 592);
    ctx.stroke();
  }
}

// --- characters ----------------------------------------------------------------
function drawWren(ctx, x, facing, walking, t, lampOn) {
  // Wren: small apprentice in a dark blue coat, red scarf, carrying a
  // hand lantern that throws a warm pool of light.
  const bob = walking ? Math.sin(t * 14) * 2.5 : Math.sin(t * 2) * 0.8;
  const legSwing = walking ? Math.sin(t * 14) * 7 : 0;
  ctx.save();
  ctx.translate(x, GROUND_Y + bob * 0.3);
  ctx.scale(facing, 1);
  // Lantern glow.
  const glow = ctx.createRadialGradient(26, -58, 4, 26, -58, 70);
  glow.addColorStop(0, 'rgba(255, 210, 120, 0.5)');
  glow.addColorStop(1, 'rgba(255, 210, 120, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-50, -130, 160, 150);
  // Legs.
  ctx.strokeStyle = '#1e2438';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(0, -34);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  // Coat.
  ctx.fillStyle = '#2c3a5e';
  ctx.beginPath();
  ctx.moveTo(-14, -72);
  ctx.quadraticCurveTo(0, -80, 14, -72);
  ctx.lineTo(11, -30);
  ctx.lineTo(-11, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1e2438';
  ctx.fillRect(-14, -52, 28, 4);
  // Arms: one holds the lantern out.
  ctx.strokeStyle = '#2c3a5e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(10, -66);
  ctx.lineTo(24, -58);
  ctx.stroke();
  // Lantern.
  ctx.fillStyle = '#3d2c12';
  ctx.fillRect(20, -66, 12, 16);
  ctx.fillStyle = lampOn ? '#ffe9a8' : '#ffd98a';
  ctx.fillRect(23, -63, 6, 10);
  // Head, hair, red scarf.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -84, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2c1c';
  ctx.beginPath();
  ctx.arc(0, -86, 11, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2c1c';
  ctx.fillRect(-11, -88, 6, 16);
  ctx.fillStyle = '#c23b2e';
  ctx.fillRect(-13, -76, 26, 7);
  ctx.beginPath();
  ctx.moveTo(-10, -70);
  ctx.lineTo(-18 + Math.sin(t * 3) * 3, -52);
  ctx.lineTo(-8, -52);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTam(ctx, t, flags) {
  // Old Tam, dozing in his chair, white beard, cap, blanket over his knees.
  const x = 352;
  const breathe = Math.sin(t * 1.2) * 1.5;
  ctx.save();
  ctx.translate(x, GROUND_Y);
  // Legs under a blanket.
  ctx.fillStyle = '#5a3a5a';
  ctx.beginPath();
  ctx.moveTo(-16, -46);
  ctx.lineTo(18, -46);
  ctx.lineTo(24, 0);
  ctx.lineTo(-22, 0);
  ctx.closePath();
  ctx.fill();
  // Body: heavy coat.
  ctx.fillStyle = '#3a4a3a';
  ctx.beginPath();
  ctx.moveTo(-20, -92 + breathe);
  ctx.quadraticCurveTo(0, -100 + breathe, 20, -92 + breathe);
  ctx.lineTo(16, -44);
  ctx.lineTo(-16, -44);
  ctx.closePath();
  ctx.fill();
  // White beard.
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.moveTo(-10, -108);
  ctx.quadraticCurveTo(0, -98, 10, -108);
  ctx.quadraticCurveTo(6, -82, 0, -78);
  ctx.quadraticCurveTo(-6, -82, -10, -108);
  ctx.closePath();
  ctx.fill();
  // Face and cap.
  ctx.fillStyle = '#d8a878';
  ctx.beginPath();
  ctx.arc(0, -110, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c3a5e';
  ctx.beginPath();
  ctx.arc(0, -114, 12, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13, -116, 26, 5);
  // Closed eyes (or open, once he has his spectacles).
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 1.5;
  if (flags.hasSpectacles) {
    ctx.fillStyle = '#2c2118';
    ctx.beginPath();
    ctx.arc(-4, -110, 1.6, 0, Math.PI * 2);
    ctx.arc(4, -110, 1.6, 0, Math.PI * 2);
    ctx.fill();
    // Spectacles on his face now.
    ctx.strokeStyle = '#d8c99e';
    ctx.beginPath();
    ctx.arc(-4, -110, 4, 0, Math.PI * 2);
    ctx.arc(4, -110, 4, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-7, -110);
    ctx.lineTo(-1, -110);
    ctx.moveTo(1, -110);
    ctx.lineTo(7, -110);
    ctx.stroke();
  }
  // One hand holds a mug; the other rests.
  ctx.fillStyle = '#d8a878';
  ctx.beginPath();
  ctx.arc(20, -62, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a3b2e';
  ctx.fillRect(16, -72, 10, 12);
  ctx.restore();
}

function drawCat(ctx, t, flags) {
  // Mackerel, curled on the warm step, tail wrapped round.
  const x = 285;
  const y = GROUND_Y - 2;
  const purr = flags.pettedCat ? Math.sin(t * 9) * 1.2 : 0;
  ctx.save();
  ctx.translate(x, y + purr * 0.3);
  ctx.fillStyle = '#c97e3a';
  // Curled body.
  ctx.beginPath();
  ctx.ellipse(0, -12, 26, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head tucked in.
  ctx.beginPath();
  ctx.arc(20, -16, 10, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(13, -24);
  ctx.lineTo(15, -32);
  ctx.lineTo(20, -25);
  ctx.moveTo(23, -25);
  ctx.lineTo(27, -32);
  ctx.lineTo(29, -23);
  ctx.fill();
  // Tail wrapped round the body.
  ctx.strokeStyle = '#a86428';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-4, -10, 22, Math.PI * 0.9, Math.PI * 2.05);
  ctx.stroke();
  // Stripes.
  ctx.strokeStyle = 'rgba(120, 70, 20, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, -24);
  ctx.lineTo(-10, -14);
  ctx.moveTo(-4, -26);
  ctx.lineTo(0, -15);
  ctx.stroke();
  // One sleepy eye.
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(17, -17);
  ctx.lineTo(22, -17);
  ctx.stroke();
  ctx.restore();
}

function drawGull(ctx, t, flags) {
  if (!flags.gullHere) return;
  // The thieving gull on the roof ledge, guarding its nest.
  const x = 372;
  const y = 414 + Math.sin(t * 1.6) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  // Nest: twigs.
  ctx.strokeStyle = '#6d4a2c';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 6, 22, 7, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Something brass glints in the nest.
  if (!flags.tookCrank && !flags.crankDropped) {
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(6, 2, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Body.
  ctx.fillStyle = '#e8e6e0';
  ctx.beginPath();
  ctx.ellipse(0, -8, 13, 9, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#b8bcc4';
  ctx.beginPath();
  ctx.ellipse(-2, -10, 10, 5, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Head and beak.
  ctx.fillStyle = '#f2f0ea';
  ctx.beginPath();
  ctx.arc(11, -18, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a83c';
  ctx.beginPath();
  ctx.moveTo(16, -19);
  ctx.lineTo(24, -16);
  ctx.lineTo(16, -15);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c2438';
  ctx.beginPath();
  ctx.arc(12, -19, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// --- hotspot glow -------------------------------------------------------------
export function drawHotspotGlow(ctx, t, hotspots, hoveredId, wrenX) {
  for (const hs of hotspots) {
    if (!hs.visible()) continue;
    const pulse = 0.55 + 0.45 * Math.sin(t * 2.6 + hs.x * 0.01);
    const isHovered = hs.id === hoveredId;
    const r = hs.r * (isHovered ? 1.15 : 1);
    ctx.save();
    ctx.strokeStyle = isHovered
      ? `rgba(255, 220, 130, ${0.95})`
      : `rgba(255, 210, 110, ${0.35 + pulse * 0.4})`;
    ctx.lineWidth = isHovered ? 3.5 : 2.5;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -t * 14;
    ctx.beginPath();
    ctx.arc(hs.x, hs.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // A small sparkle above the hotspot so it reads as usable at a glance.
    ctx.fillStyle = `rgba(255, 230, 160, ${0.5 + pulse * 0.5})`;
    ctx.beginPath();
    ctx.arc(hs.x, hs.y - r - 6, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Wren's destination marker.
  if (wrenX !== null && wrenX !== undefined) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 230, 160, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(wrenX, GROUND_Y + 4, 16, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

// --- scene composers ------------------------------------------------------------
export function drawPorchScene(ctx, t, state) {
  const lit = state.flags.lampLit;
  ctx.fillStyle = skyGradient(ctx, [
    [0, '#0b1026'],
    [0.45, '#2c2350'],
    [0.75, '#6d3a5e'],
    [1, '#c96a3a'],
  ]);
  ctx.fillRect(0, 0, VIEW_W, 400);
  drawStars(ctx, t, 90, 12345);
  drawMoon(ctx);
  drawSea(ctx, t, state.shipProgress, lit);
  drawLighthouse(ctx, t, lit);
  drawCottage(ctx, t, lit);
  drawGull(ctx, t, state.flags);
  drawPorch(ctx, t, state.flags);
  drawTam(ctx, t, state.flags);
  drawCat(ctx, t, state.flags);
  drawWren(ctx, state.wren.x, state.wren.facing, state.wren.walking, t, lit);
  // Vignette: the corners fall into night, the scene keeps its focal point.
  const v = ctx.createRadialGradient(640, 360, 300, 640, 360, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(4, 6, 18, 0.5)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

export function drawLampRoomScene(ctx, t, state) {
  const lit = state.flags.lampLit;
  const flags = state.flags;
  // Night sea through the round windows.
  ctx.fillStyle = skyGradient(ctx, [
    [0, '#0b1026'],
    [0.6, '#2c2350'],
    [1, '#6d3a5e'],
  ]);
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawStars(ctx, t, 60, 777);
  // The room: stone drum, brass fittings.
  ctx.fillStyle = '#3a3230';
  ctx.fillRect(0, 470, VIEW_W, 250);
  ctx.fillStyle = '#4a4038';
  ctx.fillRect(0, 470, VIEW_W, 14);
  // Arched windows.
  for (const wx of [180, 640, 1100]) {
    ctx.fillStyle = '#141a30';
    ctx.beginPath();
    ctx.moveTo(wx - 90, 470);
    ctx.lineTo(wx - 90, 200);
    ctx.quadraticCurveTo(wx, 120, wx + 90, 200);
    ctx.lineTo(wx + 90, 470);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1c2a4a';
    ctx.fillRect(wx - 70, 240, 140, 230);
    // Sea glimpsed through the glass.
    ctx.fillStyle = '#233a66';
    ctx.fillRect(wx - 70, 380, 140, 90);
    ctx.strokeStyle = 'rgba(150, 180, 230, 0.4)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(wx - 70, 400 + i * 26);
      ctx.lineTo(wx + 70, 396 + i * 26);
      ctx.stroke();
    }
    ctx.strokeStyle = '#6d5a33';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(wx - 90, 470);
    ctx.lineTo(wx - 90, 200);
    ctx.quadraticCurveTo(wx, 120, wx + 90, 200);
    ctx.lineTo(wx + 90, 470);
    ctx.closePath();
    ctx.stroke();
  }
  // The great lens on its pedestal, centre stage.
  const cx = 640;
  const cy = 330;
  if (lit) {
    const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, 420);
    halo.addColorStop(0, 'rgba(255, 214, 110, 0.75)');
    halo.addColorStop(1, 'rgba(255, 214, 110, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(cx - 60, 470, 120, 60);
  ctx.fillStyle = '#4a3a22';
  ctx.fillRect(cx - 90, 460, 180, 14);
  // Pedestal column.
  ctx.fillStyle = '#5a4a30';
  ctx.fillRect(cx - 26, 400, 52, 62);
  // The lens: concentric brass rings and glass.
  const lensG = ctx.createRadialGradient(cx, cy, 6, cx, cy, 130);
  if (lit) {
    lensG.addColorStop(0, '#fffbe8');
    lensG.addColorStop(0.4, '#ffe08a');
    lensG.addColorStop(1, 'rgba(255, 180, 60, 0.25)');
  } else {
    lensG.addColorStop(0, '#4a5878');
    lensG.addColorStop(1, '#1a2238');
  }
  ctx.fillStyle = lensG;
  ctx.beginPath();
  ctx.arc(cx, cy, 118, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6a30';
  ctx.lineWidth = 5;
  for (const r of [118, 88, 58, 30]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = lit ? 'rgba(255, 240, 190, 0.9)' : 'rgba(140, 160, 210, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30);
    ctx.lineTo(cx + Math.cos(a) * 116, cy + Math.sin(a) * 116);
    ctx.stroke();
  }
  // The wick, at the lens's heart.
  ctx.fillStyle = lit ? '#fff3c0' : '#14100c';
  ctx.beginPath();
  ctx.arc(cx, cy, lit ? 16 : 10, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    ctx.fillStyle = 'rgba(255, 200, 90, 0.85)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 34);
    ctx.quadraticCurveTo(cx + 12, cy - 6, cx, cy + 12);
    ctx.quadraticCurveTo(cx - 12, cy - 6, cx, cy - 34);
    ctx.fill();
  }
  // Oil reservoir, left, with a brass cap.
  ctx.fillStyle = '#6d4a2c';
  ctx.beginPath();
  ctx.moveTo(300, 560);
  ctx.lineTo(300, 500);
  ctx.quadraticCurveTo(340, 484, 380, 500);
  ctx.lineTo(380, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = flags.oilPoured ? '#3a5a7a' : '#2c2118';
  ctx.beginPath();
  ctx.ellipse(340, 500, 40, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(340, 486, 8, 0, Math.PI * 2);
  ctx.fill();
  // Crank on the wall, right — with or without its handle.
  ctx.strokeStyle = '#8a6a30';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(980, 420, 26, 0, Math.PI * 2);
  ctx.stroke();
  if (flags.crankFitted) {
    const a = flags.wickRaised ? 2.2 : 0.4;
    ctx.beginPath();
    ctx.moveTo(980, 420);
    ctx.lineTo(980 + Math.cos(a) * 44, 420 + Math.sin(a) * 44);
    ctx.stroke();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(980 + Math.cos(a) * 44, 420 + Math.sin(a) * 44, 7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#3a2c1c';
    ctx.beginPath();
    ctx.arc(980, 420, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Wren, small against the great lens.
  drawWren(ctx, state.wren.x, state.wren.facing, state.wren.walking, t, lit);
  // Stairs back down, bottom left, just above the satchel strip.
  ctx.fillStyle = '#241f18';
  ctx.fillRect(60, 600, 150, 42);
  ctx.fillStyle = '#8a6d3b';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('↓ back down the tower', 66, 628);
  const v = ctx.createRadialGradient(640, 360, 300, 640, 360, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(4, 6, 18, 0.55)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}
