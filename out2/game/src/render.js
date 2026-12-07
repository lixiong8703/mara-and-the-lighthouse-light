// The painted scene: dusk sky, sea, cliff, lighthouse, cottage — every figure drawn with
// canvas vector shapes, no image files. One renderer, one draw() per frame.
import { FIELD, PALETTE, FONT, UI_FONT } from './config.js';
import { HOTSPOTS, ITEM_KEY, ITEM_OIL, ITEM_FLINT, ITEM_NAMES, objectiveLine } from './world.js';
import { HOTSPOT_TAGS } from './story.js';
import { createRandom } from './random.js';

const LAMP = { x: 1050, y: 140 };
const LIGHTHOUSE = { baseLeft: 960, baseRight: 1140, topLeft: 992, topRight: 1108, topY: 175 };
const COTTAGE = { x: 70, y: 500, width: 220, height: 100 };
const CHEST = { x: 310, y: 556, width: 82, height: 46 };
const TELESCOPE = { x: 470, y: 500 };
const CAPTAIN = { x: 255, feetY: 600 };

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const starRandom = createRandom(7);
  const stars = [];
  for (let i = 0; i < 70; i += 1) {
    stars.push({ x: starRandom() * FIELD.width, y: starRandom() * 330, size: 0.6 + starRandom() * 1.6, phase: starRandom() * Math.PI * 2 });
  }
  const clouds = [
    { x: 120, y: 90, scale: 1.1, speed: 3 },
    { x: 520, y: 150, scale: 0.8, speed: 2 },
    { x: 820, y: 70, scale: 1.3, speed: 4 },
    { x: 1120, y: 200, scale: 0.7, speed: 2.5 },
    { x: 640, y: 300, scale: 0.9, speed: 2.2 },
    { x: 900, y: 330, scale: 0.7, speed: 3 },
  ];

  function fitCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(canvas.clientWidth * dpr);
    const height = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    const offsetX = (canvas.width - FIELD.width * scale) / 2;
    const offsetY = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    ctx.fillStyle = '#14101f';
    ctx.fillRect(-offsetX / scale, -offsetY / scale, canvas.width / scale, canvas.height / scale);
  }

  function roundRect(x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.closePath();
  }

  function drawSky(state) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 470);
    gradient.addColorStop(0, PALETTE.skyTop);
    gradient.addColorStop(0.55, PALETTE.skyMid);
    gradient.addColorStop(0.85, PALETTE.skyLow);
    gradient.addColorStop(1, PALETTE.horizon);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, 470);
    // Stars fading in as dusk deepens.
    for (const star of stars) {
      const twinkle = 0.45 + 0.35 * Math.sin(state.time * 1.5 + star.phase);
      ctx.globalAlpha = twinkle * Math.max(0, (330 - star.y) / 330);
      ctx.fillStyle = '#fff6d8';
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
    ctx.globalAlpha = 1;
    // Low sun over the open sea, clear of the lighthouse.
    const sunGlow = ctx.createRadialGradient(700, 415, 8, 700, 415, 150);
    sunGlow.addColorStop(0, 'rgba(255, 210, 122, 0.85)');
    sunGlow.addColorStop(1, 'rgba(255, 210, 122, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(520, 250, 360, 330);
    ctx.fillStyle = PALETTE.sunCore;
    ctx.beginPath();
    ctx.arc(700, 418, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(700, 418, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.sunCore;
    ctx.beginPath();
    ctx.arc(700, 418, 34, 0, Math.PI * 2);
    ctx.fill();
    // Drifting clouds: soft clusters of circles, lit underneath by the sunset.
    for (const cloud of clouds) {
      const cx = ((cloud.x + state.time * cloud.speed) % 1400) - 60;
      ctx.fillStyle = 'rgba(226, 160, 180, 0.30)';
      ctx.beginPath();
      ctx.arc(cx, cloud.y, 34 * cloud.scale, 0, Math.PI * 2);
      ctx.arc(cx + 34 * cloud.scale, cloud.y + 4, 26 * cloud.scale, 0, Math.PI * 2);
      ctx.arc(cx - 32 * cloud.scale, cloud.y + 6, 22 * cloud.scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 190, 120, 0.20)';
      ctx.beginPath();
      ctx.ellipse(cx, cloud.y + 12 * cloud.scale, 52 * cloud.scale, 8 * cloud.scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // A distant ship on the horizon, answering the empty mid-sky band.
    ctx.fillStyle = '#2b2140';
    ctx.beginPath();
    ctx.moveTo(548, 428); ctx.lineTo(596, 428); ctx.lineTo(588, 420); ctx.lineTo(556, 420); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(572, 420); ctx.lineTo(572, 396); ctx.lineTo(590, 420); ctx.closePath(); ctx.fill();
    // Distant headland, dark against the sunset.
    ctx.fillStyle = '#3a2b55';
    ctx.beginPath();
    ctx.moveTo(0, 430);
    ctx.quadraticCurveTo(140, 380, 300, 425);
    ctx.quadraticCurveTo(380, 445, 430, 430);
    ctx.lineTo(430, 470);
    ctx.lineTo(0, 470);
    ctx.closePath();
    ctx.fill();
  }

  function drawSea(state) {
    const gradient = ctx.createLinearGradient(0, 430, 0, 565);
    gradient.addColorStop(0, PALETTE.seaLight);
    gradient.addColorStop(1, PALETTE.seaDeep);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 430, FIELD.width, 135);
    // Sun road: a shimmering column of light on the water, kept faint.
    ctx.fillStyle = 'rgba(255, 210, 122, 0.12)';
    ctx.beginPath();
    ctx.moveTo(655, 432);
    ctx.lineTo(745, 432);
    ctx.lineTo(790, 560);
    ctx.lineTo(610, 560);
    ctx.closePath();
    ctx.fill();
    // Wave strokes.
    ctx.strokeStyle = 'rgba(190, 220, 245, 0.35)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 4; row += 1) {
      const y = 455 + row * 28;
      ctx.beginPath();
      for (let x = 0; x <= FIELD.width; x += 32) {
        const wave = Math.sin(x * 0.02 + state.time * 1.2 + row * 1.7) * 3;
        if (x === 0) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
    // Sparkles riding the waves.
    for (const spark of state.sparkles) {
      const alpha = 0.25 + 0.45 * Math.abs(Math.sin(spark.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = PALETTE.seaSpark;
      ctx.fillRect(spark.x, spark.y, 3, 2);
    }
    ctx.globalAlpha = 1;
  }

  function drawCliff(state) {
    // Cliff top.
    ctx.fillStyle = PALETTE.cliffTop;
    ctx.fillRect(0, 560, FIELD.width, 80);
    // Cliff face falling to the sea.
    ctx.fillStyle = PALETTE.cliffFace;
    ctx.beginPath();
    ctx.moveTo(0, 600);
    ctx.lineTo(FIELD.width, 600);
    ctx.lineTo(FIELD.width, 640);
    ctx.lineTo(0, 640);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.cliffDark;
    ctx.beginPath();
    ctx.moveTo(0, 622);
    ctx.lineTo(420, 622);
    ctx.lineTo(380, 640);
    ctx.lineTo(0, 640);
    ctx.closePath();
    ctx.fill();
    // Grass tufts along the cliff edge.
    ctx.strokeStyle = PALETTE.grass;
    ctx.lineWidth = 2;
    for (let x = 20; x < FIELD.width; x += 46) {
      const sway = Math.sin(state.time + x) * 2;
      ctx.beginPath();
      ctx.moveTo(x, 562);
      ctx.lineTo(x - 4 + sway, 550);
      ctx.moveTo(x + 6, 562);
      ctx.lineTo(x + 9 + sway, 549);
      ctx.moveTo(x + 12, 562);
      ctx.lineTo(x + 15 + sway, 552);
      ctx.stroke();
    }
    // The worn dirt path from the cottage door to the lighthouse.
    ctx.fillStyle = PALETTE.path;
    ctx.beginPath();
    ctx.moveTo(150, 600);
    ctx.quadraticCurveTo(560, 584, 1000, 600);
    ctx.lineTo(1000, 616);
    ctx.quadraticCurveTo(560, 600, 150, 616);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.pathStone;
    for (let i = 0; i < 9; i += 1) {
      const x = 220 + i * 88;
      const y = 598 + Math.sin(i * 2.3) * 5;
      ctx.beginPath();
      ctx.ellipse(x, y, 16, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCottage(state) {
    const { x, y, width, height } = COTTAGE;
    // Chimney smoke, rising and fading.
    for (let i = 0; i < 4; i += 1) {
      const age = ((state.time * 0.35 + i * 0.25) % 1);
      const sx = x + 52 + age * 26 + Math.sin(age * 9) * 6;
      const sy = y - 58 - age * 70;
      ctx.globalAlpha = 0.35 * (1 - age);
      ctx.fillStyle = '#cfc4d8';
      ctx.beginPath();
      ctx.arc(sx, sy, 7 + age * 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Chimney.
    ctx.fillStyle = PALETTE.cottageTrim;
    ctx.fillRect(x + 42, y - 58, 20, 62);
    // Walls.
    ctx.fillStyle = PALETTE.cottageWall;
    ctx.fillRect(x, y, width, height);
    // Roof.
    ctx.fillStyle = PALETTE.cottageRoof;
    ctx.beginPath();
    ctx.moveTo(x - 14, y);
    ctx.lineTo(x + width / 2, y - 56);
    ctx.lineTo(x + width + 14, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.cottageTrim;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 14, y);
    ctx.lineTo(x + width / 2, y - 56);
    ctx.lineTo(x + width + 14, y);
    ctx.stroke();
    // Warm window.
    ctx.fillStyle = PALETTE.cottageTrim;
    ctx.fillRect(x + 148, y + 22, 46, 40);
    ctx.fillStyle = PALETTE.windowWarm;
    ctx.fillRect(x + 153, y + 27, 36, 30);
    ctx.strokeStyle = PALETTE.cottageTrim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 171, y + 27);
    ctx.lineTo(x + 171, y + 57);
    ctx.moveTo(x + 153, y + 42);
    ctx.lineTo(x + 189, y + 42);
    ctx.stroke();
    // Door.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 78, y + 30, 44, 70);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x + 114, y + 66, 3.5, 0, Math.PI * 2);
    ctx.fill();
    // Flower box under the window.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(x + 146, y + 60, 50, 10);
    ctx.fillStyle = '#d96a8b';
    ctx.beginPath();
    ctx.arc(x + 156, y + 56, 4, 0, Math.PI * 2);
    ctx.arc(x + 170, y + 55, 4, 0, Math.PI * 2);
    ctx.arc(x + 184, y + 56, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawChest(state) {
    const { x, y, width, height } = CHEST;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height + 3, width / 2 + 6, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (state.chestOpen) {
      // Open lid, swung back, with a warm glow from inside.
      const glow = ctx.createRadialGradient(x + width / 2, y + 6, 2, x + width / 2, y + 6, 46);
      glow.addColorStop(0, 'rgba(255, 210, 122, 0.7)');
      glow.addColorStop(1, 'rgba(255, 210, 122, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 20, y - 40, width + 40, 90);
      ctx.fillStyle = PALETTE.woodDark;
      ctx.beginPath();
      ctx.moveTo(x, y + 8);
      ctx.lineTo(x - 6, y - 26);
      ctx.lineTo(x + width + 6, y - 26);
      ctx.lineTo(x + width, y + 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.wood;
      ctx.fillRect(x, y + 8, width, height - 8);
      // The flint striker glints inside until taken (it is taken at once when opened).
      ctx.fillStyle = '#e8e4da';
      ctx.beginPath();
      ctx.arc(x + width / 2, y + 2, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Closed lid with a brass lock.
      ctx.fillStyle = PALETTE.wood;
      ctx.beginPath();
      ctx.moveTo(x, y + 12);
      ctx.quadraticCurveTo(x + width / 2, y - 14, x + width, y + 12);
      ctx.lineTo(x + width, y + height);
      ctx.lineTo(x, y + height);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.brassDark;
      ctx.fillRect(x + 4, y + 12, width - 8, 5);
      ctx.fillRect(x + width / 2 - 4, y - 2, 8, height - 4);
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.arc(x + width / 2, y + 22, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.woodDark;
      ctx.beginPath();
      ctx.arc(x + width / 2, y + 22, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTelescope() {
    const { x, y } = TELESCOPE;
    // Tripod, planted on the cliff edge.
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.lineTo(x - 18, y + 100);
    ctx.moveTo(x, y + 8);
    ctx.lineTo(x + 18, y + 100);
    ctx.moveTo(x, y + 8);
    ctx.lineTo(x, y + 100);
    ctx.stroke();
    // Brass tube, a straight cylinder pointing out to sea, with a dark eyepiece.
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.42);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(-50, -11, 96, 22);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-48, -9, 92, 18);
    ctx.fillStyle = '#2b3a4a';
    ctx.fillRect(-56, -7, 9, 14);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(40, -11, 8, 22);
    ctx.restore();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x, y + 6, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawLighthouse(state) {
    const { baseLeft, baseRight, topLeft, topRight, topY } = LIGHTHOUSE;
    // Tower with red and white stripes.
    const stripes = 5;
    const towerHeight = FIELD.groundY - topY;
    for (let i = 0; i < stripes; i += 1) {
      const y0 = topY + (towerHeight * i) / stripes;
      const y1 = topY + (towerHeight * (i + 1)) / stripes;
      const left0 = baseLeft + ((topLeft - baseLeft) * (y0 - FIELD.groundY)) / (topY - FIELD.groundY);
      const left1 = baseLeft + ((topLeft - baseLeft) * (y1 - FIELD.groundY)) / (topY - FIELD.groundY);
      const right0 = baseRight + ((topRight - baseRight) * (y0 - FIELD.groundY)) / (topY - FIELD.groundY);
      const right1 = baseRight + ((topRight - baseRight) * (y1 - FIELD.groundY)) / (topY - FIELD.groundY);
      ctx.fillStyle = i % 2 === 0 ? PALETTE.lighthouseWhite : PALETTE.lighthouseRed;
      ctx.beginPath();
      ctx.moveTo(left0, y0);
      ctx.lineTo(right0, y0);
      ctx.lineTo(right1, y1);
      ctx.lineTo(left1, y1);
      ctx.closePath();
      ctx.fill();
    }
    // Shading on the tower's right edge, kept faint.
    ctx.fillStyle = 'rgba(40, 20, 50, 0.10)';
    ctx.beginPath();
    ctx.moveTo(topRight, topY);
    ctx.lineTo(baseRight, FIELD.groundY);
    ctx.lineTo(baseRight - 26, FIELD.groundY);
    ctx.lineTo(topRight - 16, topY);
    ctx.closePath();
    ctx.fill();
    // Door at the base.
    ctx.fillStyle = PALETTE.lighthouseDark;
    ctx.beginPath();
    ctx.arc(LAMP.x, 566, 24, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(LAMP.x - 24, 566, 48, 34);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(LAMP.x + 14, 585, 3, 0, Math.PI * 2);
    ctx.fill();
    // Gallery rail.
    ctx.fillStyle = PALETTE.lighthouseDark;
    ctx.fillRect(topLeft - 12, topY - 14, topRight - topLeft + 24, 8);
    ctx.strokeStyle = PALETTE.lighthouseDark;
    ctx.lineWidth = 3;
    for (let x = topLeft - 8; x <= topRight + 8; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, topY - 14);
      ctx.lineTo(x, topY - 30);
      ctx.stroke();
    }
    ctx.fillRect(topLeft - 12, topY - 32, topRight - topLeft + 24, 4);
    // Lantern room.
    ctx.fillStyle = '#2b2b3a';
    ctx.fillRect(LAMP.x - 52, 96, 104, 80);
    ctx.fillStyle = state.lampLit ? PALETTE.lampGlass : '#3d4458';
    ctx.fillRect(LAMP.x - 42, 104, 84, 64);
    ctx.strokeStyle = '#2b2b3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(LAMP.x - 14, 104);
    ctx.lineTo(LAMP.x - 14, 168);
    ctx.moveTo(LAMP.x + 14, 104);
    ctx.lineTo(LAMP.x + 14, 168);
    ctx.stroke();
    // The lamp itself.
    if (state.lampLit) {
      const glow = ctx.createRadialGradient(LAMP.x, LAMP.y, 4, LAMP.x, LAMP.y, 130);
      glow.addColorStop(0, 'rgba(255, 207, 94, 0.9)');
      glow.addColorStop(1, 'rgba(255, 207, 94, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(LAMP.x - 130, LAMP.y - 130, 260, 260);
      ctx.fillStyle = '#fff6d8';
      ctx.beginPath();
      ctx.arc(LAMP.x, LAMP.y, 16, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = state.lampOiled ? '#8a7a4a' : '#4a4a58';
      ctx.beginPath();
      ctx.arc(LAMP.x, LAMP.y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2b2b3a';
      ctx.fillRect(LAMP.x - 3, LAMP.y + 8, 6, 22);
    }
    // Dome cap.
    ctx.fillStyle = PALETTE.lighthouseRed;
    ctx.beginPath();
    ctx.moveTo(LAMP.x - 56, 96);
    ctx.quadraticCurveTo(LAMP.x, 58, LAMP.x + 56, 96);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(LAMP.x, 60, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBeam(state) {
    if (!state.lampLit) return;
    const angle = state.beamAngle;
    const length = 900;
    const spread = 0.09;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = PALETTE.beam;
    ctx.beginPath();
    ctx.moveTo(LAMP.x, LAMP.y);
    ctx.lineTo(LAMP.x + Math.cos(angle - spread) * length, LAMP.y + Math.sin(angle - spread) * length);
    ctx.lineTo(LAMP.x + Math.cos(angle + spread) * length, LAMP.y + Math.sin(angle + spread) * length);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.moveTo(LAMP.x, LAMP.y);
    ctx.lineTo(LAMP.x + Math.cos(angle + Math.PI - spread) * length, LAMP.y + Math.sin(angle + Math.PI - spread) * length);
    ctx.lineTo(LAMP.x + Math.cos(angle + Math.PI + spread) * length, LAMP.y + Math.sin(angle + Math.PI + spread) * length);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawGulls(state) {
    ctx.strokeStyle = 'rgba(30, 25, 45, 0.8)';
    ctx.lineWidth = 2;
    for (const gull of state.gulls) {
      const flap = Math.sin(gull.phase) * 5;
      ctx.beginPath();
      ctx.moveTo(gull.x - 9, gull.y);
      ctx.quadraticCurveTo(gull.x - 4, gull.y - 5 - flap, gull.x, gull.y);
      ctx.quadraticCurveTo(gull.x + 4, gull.y - 5 - flap, gull.x + 9, gull.y);
      ctx.stroke();
    }
  }

  function drawFireflies(state) {
    for (const fly of state.fireflies) {
      const alpha = 0.35 + 0.55 * Math.abs(Math.sin(fly.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(fly.x, fly.y, fly.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawPerson(x, feetY, facing, walkPhase, walking, kind) {
    const bob = walking ? Math.abs(Math.sin(walkPhase)) * 3 : 0;
    const legSwing = walking ? Math.sin(walkPhase) * 7 : 0;
    const top = feetY - 88 + bob;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(x, feetY + 3, 22, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Legs and boots.
    ctx.strokeStyle = '#3a2a20';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 4, feetY - 34);
    ctx.lineTo(x - 6 + legSwing, feetY - 2);
    ctx.moveTo(x + 4, feetY - 34);
    ctx.lineTo(x + 6 - legSwing, feetY - 2);
    ctx.stroke();
    // Coat.
    ctx.fillStyle = kind === 'mara' ? PALETTE.maraCoat : PALETTE.captainCoat;
    ctx.beginPath();
    ctx.moveTo(x - 16, feetY - 32);
    ctx.lineTo(x - 12, top + 26);
    ctx.lineTo(x + 12, top + 26);
    ctx.lineTo(x + 16, feetY - 32);
    ctx.closePath();
    ctx.fill();
    // Arms.
    ctx.strokeStyle = kind === 'mara' ? PALETTE.maraCoat : PALETTE.captainCoat;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x - 11, top + 30);
    ctx.lineTo(x - 17, top + 52 - legSwing * 0.4);
    ctx.moveTo(x + 11, top + 30);
    ctx.lineTo(x + 17, top + 52 + legSwing * 0.4);
    ctx.stroke();
    // Head.
    ctx.fillStyle = PALETTE.maraSkin;
    ctx.beginPath();
    ctx.arc(x, top + 12, 12, 0, Math.PI * 2);
    ctx.fill();
    if (kind === 'mara') {
      // Brown hair with a bun, and her yellow scarf.
      ctx.fillStyle = PALETTE.maraHair;
      ctx.beginPath();
      ctx.arc(x, top + 8, 12.5, Math.PI, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x - 10 * facing, top + 2, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.maraScarf;
      ctx.fillRect(x - 12, top + 24, 24, 6);
      ctx.beginPath();
      ctx.moveTo(x + 8 * facing, top + 28);
      ctx.lineTo(x + 16 * facing, top + 40);
      ctx.lineTo(x + 10 * facing, top + 42);
      ctx.closePath();
      ctx.fill();
    } else {
      // White beard and navy cap.
      ctx.fillStyle = PALETTE.captainBeard;
      ctx.beginPath();
      ctx.moveTo(x - 11, top + 14);
      ctx.quadraticCurveTo(x, top + 40, x + 11, top + 14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.captainHat;
      ctx.beginPath();
      ctx.arc(x, top + 6, 12.5, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(x - 14, top + 2, 28, 5);
    }
  }

  function drawHotspotMarks(state, input) {
    ctx.font = `600 13px ${UI_FONT}`;
    for (const spot of HOTSPOTS) {
      const cx = spot.x + spot.width / 2;
      const cy = spot.y + spot.height / 2;
      const pulse = 0.4 + 0.25 * Math.sin(state.time * 2 + spot.x);
      const isHover = input && input.hoverHotspot && input.hoverHotspot.id === spot.id;
      // A soft golden ring that breathes, so the spot reads as usable even in a still frame.
      ctx.globalAlpha = isHover ? 0.9 : pulse;
      ctx.strokeStyle = PALETTE.hotspotRing;
      ctx.lineWidth = isHover ? 3 : 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, spot.width / 2 + 4, spot.height / 2 + 4, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = PALETTE.hotspotRing;
      ctx.beginPath();
      ctx.arc(cx, spot.y - 8, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      // A small name tag above the spot.
      const label = HOTSPOT_TAGS[spot.id];
      const textWidth = ctx.measureText(label).width;
      const TAG_DX = { chest: -30 };
      const TAG_DY = { chest: -28 };
      const tagX = Math.max(8, Math.min(FIELD.width - textWidth - 24, cx - textWidth / 2 - 8 + (TAG_DX[spot.id] ?? 0)));
      const tagY = spot.y - 30 + (TAG_DY[spot.id] ?? 0);
      ctx.fillStyle = 'rgba(20, 16, 31, 0.78)';
      roundRect(tagX, tagY, textWidth + 16, 20, 10);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.fillText(label, tagX + 8, tagY + 14);
    }
  }

  function drawItemIcon(item, x, y, size) {
    const s = size / 24;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (item === ITEM_KEY) {
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(7, 7, 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(11, 11);
      ctx.lineTo(20, 20);
      ctx.moveTo(17, 17);
      ctx.lineTo(20, 14);
      ctx.moveTo(19, 19);
      ctx.lineTo(22, 16);
      ctx.stroke();
    } else if (item === ITEM_OIL) {
      ctx.fillStyle = '#7a8a99';
      ctx.beginPath();
      ctx.moveTo(4, 10);
      ctx.lineTo(4, 20);
      ctx.lineTo(16, 20);
      ctx.lineTo(16, 10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#5d6b78';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(16, 12);
      ctx.lineTo(22, 6);
      ctx.moveTo(8, 10);
      ctx.lineTo(8, 5);
      ctx.lineTo(13, 5);
      ctx.stroke();
      ctx.fillStyle = PALETTE.brass;
      ctx.fillRect(7, 4, 7, 3);
    } else if (item === ITEM_FLINT) {
      ctx.fillStyle = '#9aa0a8';
      ctx.beginPath();
      ctx.moveTo(5, 16);
      ctx.lineTo(9, 7);
      ctx.lineTo(17, 6);
      ctx.lineTo(20, 15);
      ctx.lineTo(13, 20);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffe9a8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(18, 3);
      ctx.lineTo(20, 7);
      ctx.lineTo(23, 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawInventory(state, input) {
    // Bottom strip.
    ctx.fillStyle = PALETTE.uiPanel;
    ctx.fillRect(0, FIELD.uiTop, FIELD.width, FIELD.height - FIELD.uiTop);
    ctx.fillStyle = PALETTE.uiPanelEdge;
    ctx.fillRect(0, FIELD.uiTop, FIELD.width, 2);
    ctx.font = `600 12px ${UI_FONT}`;
    ctx.fillStyle = PALETTE.uiMuted;
    ctx.fillText('SATCHEL', 24, FIELD.uiTop + 46);
    const slots = [
      { item: ITEM_KEY, x: 100 },
      { item: ITEM_OIL, x: 228 },
      { item: ITEM_FLINT, x: 356 },
    ];
    for (const slot of slots) {
      const owned = state.inventory.includes(slot.item);
      const selected = state.selectedItem === slot.item;
      ctx.fillStyle = selected ? '#3d3358' : '#2e2742';
      roundRect(slot.x, 664, 120, 48, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.uiAccent : PALETTE.uiPanelEdge;
      ctx.lineWidth = selected ? 2.5 : 1.5;
      roundRect(slot.x, 664, 120, 48, 8);
      ctx.stroke();
      if (owned) {
        drawItemIcon(slot.item, slot.x + 12, 676, 26);
        ctx.font = `600 13px ${UI_FONT}`;
        ctx.fillStyle = PALETTE.uiText;
        ctx.fillText(ITEM_NAMES[slot.item], slot.x + 44, 693);
        ctx.font = `400 11px ${UI_FONT}`;
        ctx.fillStyle = PALETTE.uiMuted;
        ctx.fillText(selected ? 'picked — click a spot' : 'click to pick up', slot.x + 44, 708);
      } else {
        ctx.font = `400 13px ${UI_FONT}`;
        ctx.fillStyle = '#6b6285';
        ctx.fillText('— empty —', slot.x + 34, 693);
      }
    }
    // Controls hint, right side.
    ctx.font = `400 12px ${UI_FONT}`;
    ctx.fillStyle = PALETTE.uiMuted;
    ctx.textAlign = 'right';
    ctx.fillText('Click a glowing spot to walk there · 1/2/3 pick items · Tab cycles spots · Esc closes', FIELD.width - 24, 672);
    ctx.fillText(`Steps: ${state.steps}   ·   ${formatTime(state.elapsed)}`, FIELD.width - 24, 694);
    ctx.textAlign = 'left';
  }

  function formatTime(seconds) {
    const total = Math.floor(seconds);
    const minutes = Math.floor(total / 60);
    const rest = total % 60;
    return `${minutes}:${String(rest).padStart(2, '0')}`;
  }

  function drawTopBar(state) {
    ctx.fillStyle = 'rgba(20, 16, 31, 0.72)';
    roundRect(16, 12, 500, 58, 10);
    ctx.fill();
    ctx.font = `700 21px ${FONT}`;
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillText('Mara and the Lighthouse Light', 30, 36);
    ctx.font = `400 14px ${UI_FONT}`;
    ctx.fillStyle = PALETTE.uiAccent;
    ctx.fillText(objectiveLine(state), 30, 58);
  }

  function drawDialogue(state) {
    if (!state.dialogue) return;
    // Top-centre, over empty sky: the lighthouse lamp, the ground and the characters stay visible.
    const panel = { x: 560, y: 12, width: 390, height: 150 };
    ctx.fillStyle = 'rgba(20, 16, 31, 0.55)';
    roundRect(panel.x - 6, panel.y - 6, panel.width + 12, panel.height + 12, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.dialogueBg;
    roundRect(panel.x, panel.y, panel.width, panel.height, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.dialogueText;
    if (state.dialogue.speaker) {
      ctx.font = `700 15px ${UI_FONT}`;
      ctx.fillText(state.dialogue.speaker, panel.x + 18, panel.y + 26);
    }
    ctx.font = `400 19px ${FONT}`;
    wrapText(state.dialogue.text, panel.x + 18, panel.y + (state.dialogue.speaker ? 54 : 44), panel.width - 36, 26);
    ctx.font = `400 12px ${UI_FONT}`;
    ctx.fillStyle = '#8a7a5e';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▸', panel.x + panel.width - 14, panel.y + panel.height - 12);
    ctx.textAlign = 'left';
  }

  function wrapText(text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let lineY = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, lineY);
        line = word;
        lineY += lineHeight;
      } else {
        line = test;
      }
    }
    ctx.fillText(line, x, lineY);
  }

  function drawHoverLabel(input) {
    if (!input || input.mouseX < 0) return;
    const label = input.label;
    if (!label) return;
    ctx.font = `600 13px ${UI_FONT}`;
    const width = ctx.measureText(label).width + 18;
    let x = input.mouseX + 16;
    let y = input.mouseY - 12;
    if (x + width > FIELD.width - 8) x = input.mouseX - width - 10;
    if (y < 8) y = input.mouseY + 20;
    ctx.fillStyle = 'rgba(20, 16, 31, 0.88)';
    roundRect(x, y, width, 24, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.uiAccent;
    ctx.fillText(label, x + 9, y + 17);
  }

  function drawEnding(state) {
    if (!state.ended) return;
    ctx.fillStyle = 'rgba(20, 16, 31, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.uiTop);
    ctx.fillStyle = PALETTE.dialogueBg;
    roundRect(390, 220, 500, 190, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    roundRect(390, 220, 500, 190, 14);
    ctx.stroke();
    ctx.fillStyle = PALETTE.dialogueText;
    ctx.font = `700 34px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('The light is back!', FIELD.width / 2, 285);
    ctx.font = `400 18px ${FONT}`;
    ctx.fillText('The lamp burns, the ships are safe,', FIELD.width / 2, 325);
    ctx.fillText('and the storm can come.', FIELD.width / 2, 350);
    ctx.font = `400 15px ${UI_FONT}`;
    ctx.fillStyle = '#8a7a5e';
    ctx.fillText(`Finished in ${state.steps} steps · ${formatTime(state.elapsed)} — press R to play again`, FIELD.width / 2, 388);
    ctx.textAlign = 'left';
  }

  /** Paint one frame of `state`. `input` may be null for staged shots. */
  function draw(state, input) {
    fitCanvas();
    drawSky(state);
    drawSea(state);
    drawCliff(state);
    drawCottage(state);
    drawChest(state);
    drawTelescope();
    drawLighthouse(state);
    drawBeam(state);
    drawGulls(state);
    drawFireflies(state);
    drawPerson(CAPTAIN.x, CAPTAIN.feetY, 1, 0, false, 'captain');
    drawPerson(state.maraX, FIELD.groundY, state.maraFacing, state.walkPhase, state.maraWalking, 'mara');
    drawHotspotMarks(state, input);
    drawDialogue(state);
    drawInventory(state, input);
    drawTopBar(state);
    drawHoverLabel(input);
    drawEnding(state);
  }

  return { draw, drawItemIcon };
}
