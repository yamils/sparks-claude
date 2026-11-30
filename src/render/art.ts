import type { PartInstance } from '../core/simulation';
import { DEG, WATER_DROPS } from '../core/simulation';
import { beltPath, cableCurve } from '../core/links';
import type { Placement } from '../core/types';

export const INK = '#2d2347';
type C = CanvasRenderingContext2D;

function rr(c: C, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
}
function fillStroke(c: C, fill: string | CanvasGradient, lw = 3) {
  c.fillStyle = fill;
  c.fill();
  c.lineWidth = lw;
  c.strokeStyle = INK;
  c.stroke();
}
function circle(c: C, x: number, y: number, r: number) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
}
function shine(c: C, x: number, y: number, rx: number, ry: number, alpha = 0.55) {
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = '#fff';
  c.beginPath();
  c.ellipse(x, y, rx, ry, -0.6, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

const BALLOON_COLORS = ['#ff6fae', '#ffb703', '#8e7dff', '#33c3a0', '#ff7b54'];

export interface Pose { x: number; y: number; angle: number }

/**
 * Draws a part. `pose` is the body pose for dynamic parts (or the placement
 * for static ones); `inst` is present during simulation for live state.
 */
export function drawPart(c: C, p: Placement, pose: Pose, t: number, inst?: PartInstance) {
  c.save();
  c.translate(pose.x, pose.y);
  c.rotate(pose.angle);
  if (p.f) c.scale(-1, 1);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  // a conveyor or fan with a belt has no motor of its own: it is "on" while the belt turns it
  const on = inst ? (inst.s.belted ? Math.abs(inst.s.w ?? 0) > 0.005 : inst.on) : !p.off;
  const skin = partSkins[p.t];
  if (skin && drawSkin(c, p, skin, pose, t, inst)) { c.restore(); return; }

  switch (p.t) {
    case 'ball': {
      circle(c, 0, 0, 22);
      const g = c.createRadialGradient(-7, -8, 3, 0, 0, 24);
      g.addColorStop(0, '#ff8a80');
      g.addColorStop(1, '#e63946');
      fillStroke(c, g);
      c.beginPath();
      c.arc(0, 0, 22, -0.3, Math.PI - 0.3);
      c.moveTo(-21, 6);
      c.quadraticCurveTo(0, -6, 21, -6);
      c.strokeStyle = '#ffe066';
      c.lineWidth = 5;
      c.stroke();
      circle(c, 0, 0, 22);
      c.lineWidth = 3;
      c.strokeStyle = INK;
      c.stroke();
      shine(c, -8, -10, 6, 3.5);
      break;
    }
    case 'steelball': {
      circle(c, 0, 0, 20);
      const g = c.createRadialGradient(-7, -8, 2, 0, 0, 22);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.35, '#c9d3e0');
      g.addColorStop(1, '#6b7a90');
      fillStroke(c, g);
      shine(c, -7, -8, 5, 3, 0.9);
      break;
    }
    case 'balloon': {
      const col = BALLOON_COLORS[((inst?.id ?? 0) + Math.round(p.x)) % BALLOON_COLORS.length];
      c.rotate(-pose.angle); // balloons stay upright, the string wiggles
      const wob = Math.sin(t * 3 + p.x) * 4;
      c.beginPath();
      c.moveTo(0, 28);
      c.bezierCurveTo(wob, 40, -wob, 50, wob * 0.5, 62);
      c.strokeStyle = INK;
      c.lineWidth = 2;
      c.stroke();
      c.beginPath();
      c.ellipse(0, -2, 25, 29, 0, 0, Math.PI * 2);
      fillStroke(c, col);
      c.beginPath();
      c.moveTo(-5, 30);
      c.lineTo(5, 30);
      c.lineTo(0, 24);
      c.closePath();
      fillStroke(c, col, 2);
      shine(c, -9, -12, 6, 9, 0.5);
      break;
    }
    case 'crate': {
      rr(c, -28, -28, 56, 56, 5);
      fillStroke(c, '#d9a066');
      c.strokeStyle = '#a8703c';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(-22, -22); c.lineTo(22, 22);
      c.moveTo(-22, 22); c.lineTo(22, -22);
      c.stroke();
      rr(c, -28, -28, 56, 56, 5);
      c.lineWidth = 3;
      c.strokeStyle = INK;
      c.stroke();
      rr(c, -21, -21, 42, 42, 3);
      c.lineWidth = 2;
      c.stroke();
      break;
    }
    case 'domino': {
      rr(c, -7, -35, 14, 70, 4);
      fillStroke(c, '#fdf6e3', 2.5);
      c.fillStyle = INK;
      c.fillRect(-5, -1, 10, 2);
      for (const y of [-24, -12, 12, 24]) { circle(c, 0, y, 2.4); c.fill(); }
      break;
    }
    case 'plank': {
      const w = p.w ?? 200;
      rr(c, -w / 2, -9, w, 18, 6);
      const g = c.createLinearGradient(0, -9, 0, 9);
      g.addColorStop(0, '#f2c58a');
      g.addColorStop(1, '#d4934f');
      fillStroke(c, g);
      c.strokeStyle = 'rgba(140,80,30,.45)';
      c.lineWidth = 1.5;
      c.beginPath();
      for (let x = -w / 2 + 18; x < w / 2 - 10; x += 37) {
        c.moveTo(x, -3);
        c.quadraticCurveTo(x + 10, -6, x + 22, -2);
      }
      c.stroke();
      for (const x of [-w / 2 + 9, w / 2 - 9]) { circle(c, x, 0, 2.2); c.fillStyle = INK; c.fill(); }
      break;
    }
    case 'wall': {
      const w = p.w ?? 120;
      rr(c, -w / 2, -20, w, 40, 4);
      c.save();
      c.clip();
      c.fillStyle = '#c9553d';
      c.fillRect(-w / 2, -20, w, 40);
      c.fillStyle = '#e27058';
      for (let row = 0; row < 2; row++) {
        const off = row % 2 ? 0 : 15;
        for (let x = -w / 2 - 30 + off; x < w / 2; x += 30) {
          rr(c, x + 1.5, -20 + row * 20 + 1.5, 27, 17, 3);
          c.fill();
        }
      }
      c.restore();
      rr(c, -w / 2, -20, w, 40, 4);
      c.lineWidth = 3;
      c.strokeStyle = INK;
      c.stroke();
      break;
    }
    case 'seesaw': {
      // fulcrum is drawn in local placement frame, beam uses its own angle
      break;
    }
    case 'trampoline': {
      const sq = inst?.s.squash ?? 0;
      rr(c, -50, 0, 100, 18, 6);
      fillStroke(c, '#5b5f97');
      c.strokeStyle = '#c0c4d8';
      c.lineWidth = 3;
      const top = -10 + sq * 6;
      for (const sx of [-30, 0, 30]) {
        c.beginPath();
        c.moveTo(sx, 0);
        for (let i = 1; i <= 4; i++) c.lineTo(sx + (i % 2 ? 6 : -6), (top * i) / 4);
        c.stroke();
      }
      rr(c, -48, top - 7, 96, 12, 6);
      fillStroke(c, '#3fa9f5');
      shine(c, -24, top - 3, 14, 2, 0.5);
      break;
    }
    case 'cactus': {
      // pot
      c.beginPath();
      c.moveTo(-20, 16); c.lineTo(20, 16); c.lineTo(15, 31); c.lineTo(-15, 31); c.closePath();
      fillStroke(c, '#e07a3f');
      rr(c, -22, 12, 44, 7, 3);
      fillStroke(c, '#f09a5f', 2);
      // body
      rr(c, -12, -27, 24, 42, 12);
      fillStroke(c, '#4caf6a');
      rr(c, -22, -12, 10, 18, 5);
      fillStroke(c, '#4caf6a', 2.5);
      rr(c, 12, -18, 10, 16, 5);
      fillStroke(c, '#4caf6a', 2.5);
      c.strokeStyle = '#fff6d5';
      c.lineWidth = 1.6;
      c.beginPath();
      for (const [x, y, dx, dy] of [[0, -27, 0, -6], [-12, -16, -6, -3], [12, -10, 6, -2], [-12, 0, -6, 2], [12, 6, 6, 2], [-5, -20, -3, -5], [5, -6, 4, -4], [-4, 6, -4, 3], [-22, -11, -5, -3], [22, -17, 5, -3]]) {
        c.moveTo(x, y); c.lineTo(x + dx, y + dy);
      }
      c.stroke();
      c.fillStyle = '#ff7ab8';
      circle(c, 0, -29, 4); c.fill();
      break;
    }
    case 'fan': {
      // wind
      if (on) {
        c.save();
        c.strokeStyle = 'rgba(120,200,255,.55)';
        c.lineWidth = 3;
        for (let i = 0; i < 5; i++) {
          const ph = ((t * 1.6 + i * 0.23) % 1);
          const x0 = 40 + ph * 360;
          const y0 = -28 + i * 14;
          c.globalAlpha = (1 - ph) * 0.8;
          c.beginPath();
          c.moveTo(x0, y0);
          c.quadraticCurveTo(x0 + 18, y0 - 5, x0 + 36, y0);
          c.stroke();
        }
        c.restore();
      }
      // stand
      c.beginPath();
      c.moveTo(-8, 26); c.lineTo(8, 26); c.lineTo(14, 38); c.lineTo(-14, 38); c.closePath();
      fillStroke(c, '#8d99ae');
      rr(c, -27, -26, 50, 56, 10);
      fillStroke(c, on ? '#2ec4b6' : '#9aa5b1');
      // blades
      c.save();
      c.translate(18, 2);
      c.scale(0.35, 1);
      c.rotate((inst?.s.spin ?? 0) * 0.6);
      c.fillStyle = '#e8fbff';
      for (let i = 0; i < 3; i++) {
        c.rotate((Math.PI * 2) / 3);
        c.beginPath();
        c.ellipse(0, -12, 7, 12, 0, 0, Math.PI * 2);
        c.fill();
        c.lineWidth = 2;
        c.strokeStyle = INK;
        c.stroke();
      }
      c.restore();
      rr(c, 22, -24, 8, 52, 4);
      fillStroke(c, '#d8e2ec', 2.5);
      circle(c, -10, 2, 6);
      fillStroke(c, on ? '#ffe066' : '#5c677d', 2);
      break;
    }
    case 'conveyor': {
      const w = p.w ?? 240;
      rr(c, -w / 2, -13, w, 26, 13);
      fillStroke(c, '#3d405b');
      c.save();
      rr(c, -w / 2 + 3, -10, w - 6, 20, 10);
      c.clip();
      const roll = (inst?.s.roll ?? 0) * 0.85;
      c.fillStyle = on ? '#ffd166' : '#8d99ae';
      for (let x = -w / 2 - 40 + (roll % 28); x < w / 2 + 20; x += 28) {
        c.beginPath();
        c.moveTo(x, -10); c.lineTo(x + 10, -10); c.lineTo(x + 2, 10); c.lineTo(x - 8, 10); c.closePath();
        c.fill();
      }
      c.restore();
      for (let x = -w / 2 + 13; x <= w / 2 - 13; x += Math.max(40, (w - 26) / Math.round((w - 26) / 50))) {
        circle(c, x, 0, 6);
        fillStroke(c, '#c0c4d8', 2);
      }
      // direction arrow (a belted conveyor goes whichever way its belt turns it)
      const dir = inst?.s.belted ? Math.sign(inst.s.w ?? 0) * (p.f ? -1 : 1) : 1;
      if (dir !== 0 || !inst?.s.belted) {
        c.save();
        if (dir < 0) c.scale(-1, 1);
        c.fillStyle = on ? '#fff' : '#ccd';
        c.beginPath();
        c.moveTo(w / 2 - 6, -20); c.lineTo(w / 2 - 18, -26); c.lineTo(w / 2 - 18, -14); c.closePath();
        c.fill();
        c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
        c.restore();
      }
      break;
    }
    case 'magnet': {
      if (on) {
        c.save();
        c.strokeStyle = 'rgba(233,75,75,.35)';
        c.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
          const ph = (t * 0.8 + i / 3) % 1;
          c.globalAlpha = 1 - ph;
          circle(c, 0, -4, 30 + ph * 90);
          c.stroke();
        }
        c.restore();
      }
      c.beginPath();
      c.moveTo(-25, 25); c.lineTo(-25, -2); c.arc(0, -2, 25, Math.PI, 0); c.lineTo(25, 25);
      c.lineTo(11, 25); c.lineTo(11, -2); c.arc(0, -2, 11, 0, Math.PI, true); c.lineTo(-11, 25); c.closePath();
      fillStroke(c, on ? (p.f ? '#3a86ff' : '#e63946') : '#9aa5b1');
      c.save(); c.rotate(-pose.angle); c.fillStyle = '#fff'; c.font = 'bold 14px system-ui'; c.textAlign = 'center'; c.fillText(p.f ? 'S' : 'N', 0, -8); c.restore();
      rr(c, -25, 13, 14, 12, 2); fillStroke(c, '#dfe7f0', 2.5);
      rr(c, 11, 13, 14, 12, 2); fillStroke(c, '#dfe7f0', 2.5);
      shine(c, -12, -16, 7, 3, 0.4);
      break;
    }
    case 'button': {
      const pr = inst?.s.press ? 1 : 0;
      rr(c, -36, -1, 72, 14, 4);
      fillStroke(c, '#5b5f97');
      c.beginPath();
      c.ellipse(0, -1, 24, pr ? 4 : 11, 0, Math.PI, 0);
      c.closePath();
      fillStroke(c, pr ? '#2ec4b6' : '#ef476f');
      if (!pr) shine(c, -8, -6, 6, 2, 0.6);
      break;
    }
    case 'lamp': {
      if (on) {
        const g = c.createRadialGradient(0, -14, 4, 0, -14, 80);
        g.addColorStop(0, 'rgba(255,230,100,.85)');
        g.addColorStop(1, 'rgba(255,230,100,0)');
        c.fillStyle = g;
        circle(c, 0, -14, 80);
        c.fill();
      }
      rr(c, -18, 34, 36, 8, 3); fillStroke(c, '#5b5f97');
      rr(c, -4, 14, 8, 22, 2); fillStroke(c, '#8d99ae', 2.5);
      rr(c, -10, 6, 20, 12, 3); fillStroke(c, '#c0c4d8', 2.5);
      c.beginPath();
      c.arc(0, -14, 19, Math.PI * 0.8, Math.PI * 2.2);
      c.lineTo(8, 6); c.lineTo(-8, 6); c.closePath();
      fillStroke(c, on ? '#ffe066' : '#f1f5f9');
      c.strokeStyle = on ? '#ff9f1c' : '#94a3b8';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-5, 4); c.lineTo(-5, -10); c.lineTo(0, -16); c.lineTo(5, -10); c.lineTo(5, 4);
      c.stroke();
      shine(c, -8, -22, 4, 6, 0.7);
      break;
    }
    case 'basket': {
      c.beginPath();
      c.moveTo(-55, -32); c.lineTo(-45, -32); c.lineTo(-45, 22); c.lineTo(45, 22); c.lineTo(45, -32); c.lineTo(55, -32);
      c.lineTo(55, 32); c.lineTo(-55, 32); c.closePath();
      fillStroke(c, '#e9a23b');
      c.save();
      c.globalAlpha = 0.18;
      c.fillStyle = '#e9a23b';
      c.fillRect(-45, -32, 90, 54);
      c.restore();
      c.strokeStyle = '#b8741a';
      c.lineWidth = 2;
      c.beginPath();
      for (let y = -24; y < 30; y += 12) { c.moveTo(-54, y); c.lineTo(-46, y + 5); c.moveTo(46, y + 5); c.lineTo(54, y); }
      for (let x = -40; x <= 40; x += 14) { c.moveTo(x, 24); c.lineTo(x + 6, 31); }
      c.stroke();
      // flag
      c.beginPath(); c.moveTo(52, -32); c.lineTo(52, -64); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      c.beginPath(); c.moveTo(52, -64); c.lineTo(76, -56 + Math.sin(t * 4) * 2); c.lineTo(52, -48); c.closePath();
      fillStroke(c, '#06d6a0', 2.5);
      break;
    }
    case 'scissors': {
      // two crossed blades with round handles
      c.save();
      for (const sgn of [1, -1]) {
        c.save();
        c.rotate(sgn * 0.28);
        c.beginPath();
        c.moveTo(-4, -3); c.lineTo(22, -2); c.quadraticCurveTo(26, 0, 22, 2); c.lineTo(-4, 3); c.closePath();
        fillStroke(c, '#e5ecf4', 2.5);
        c.beginPath(); c.ellipse(-12, 0, 9, 6, 0, 0, Math.PI * 2);
        fillStroke(c, sgn > 0 ? '#ef476f' : '#ff8fab', 3);
        c.fillStyle = sgn > 0 ? '#fde2e8' : '#fff0f4';
        c.beginPath(); c.ellipse(-12, 0, 4.5, 2.6, 0, 0, Math.PI * 2); c.fill();
        c.restore();
      }
      circle(c, 0, 0, 3.5); fillStroke(c, '#ffd166', 2);
      c.restore();
      break;
    }
    case 'rocket': {
      const lit = inst ? inst.s.lit && inst.s.fuel > 0 : false;
      if (lit) {
        const fl = 14 + Math.random() * 10;
        c.beginPath(); c.moveTo(-8, 28); c.quadraticCurveTo(0, 28 + fl * 2, 8, 28); c.closePath();
        c.fillStyle = '#ffb703'; c.fill();
        c.beginPath(); c.moveTo(-4, 28); c.quadraticCurveTo(0, 28 + fl, 4, 28); c.closePath();
        c.fillStyle = '#fff3b0'; c.fill();
      }
      // fins
      c.beginPath(); c.moveTo(-11, 12); c.lineTo(-20, 30); c.lineTo(-11, 26); c.closePath(); fillStroke(c, '#ef476f', 2.5);
      c.beginPath(); c.moveTo(11, 12); c.lineTo(20, 30); c.lineTo(11, 26); c.closePath(); fillStroke(c, '#ef476f', 2.5);
      // body + nose
      c.beginPath();
      c.moveTo(-11, 28); c.lineTo(-11, -14); c.quadraticCurveTo(-11, -30, 0, -32); c.quadraticCurveTo(11, -30, 11, -14); c.lineTo(11, 28); c.closePath();
      fillStroke(c, on || lit ? '#f1f5f9' : '#cbd5e1');
      c.beginPath(); c.moveTo(-11, -14); c.quadraticCurveTo(-11, -30, 0, -32); c.quadraticCurveTo(11, -30, 11, -14); c.closePath();
      fillStroke(c, '#ef476f', 2.5);
      circle(c, 0, 0, 5.5); fillStroke(c, '#8ecae6', 2.5);
      rr(c, -8, 22, 16, 7, 2); fillStroke(c, '#5b5f97', 2);
      shine(c, -5, -8, 2.5, 8, 0.5);
      break;
    }
    case 'feather': {
      c.rotate(Math.sin(t * 2) * 0.05);
      c.beginPath();
      c.moveTo(-23, 0); c.quadraticCurveTo(-6, -11, 22, -2); c.quadraticCurveTo(-4, 9, -23, 0); c.closePath();
      fillStroke(c, '#c8b6ff', 2.5);
      c.strokeStyle = '#7b61c9'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-26, 1); c.quadraticCurveTo(0, -1, 22, -2); c.stroke();
      c.strokeStyle = 'rgba(123,97,201,.5)'; c.lineWidth = 1.2;
      c.beginPath();
      for (let x = -14; x < 18; x += 6) { c.moveTo(x, 0); c.lineTo(x + 4, -6); c.moveTo(x, 0); c.lineTo(x + 4, 5); }
      c.stroke();
      break;
    }
    case 'water': {
      const w = p.w ?? 240;
      const g = c.createLinearGradient(0, -70, 0, 70);
      g.addColorStop(0, 'rgba(72,202,228,.55)');
      g.addColorStop(1, 'rgba(0,119,182,.7)');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(-w / 2, -66);
      for (let x = -w / 2; x <= w / 2; x += 10) c.lineTo(x, -66 + Math.sin(x / 18 + t * 3) * 3);
      c.lineTo(w / 2, 70); c.lineTo(-w / 2, 70); c.closePath();
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.5;
      c.beginPath();
      for (let x = -w / 2; x <= w / 2; x += 10) { const y = -66 + Math.sin(x / 18 + t * 3) * 3; if (x === -w / 2) c.moveTo(x, y); else c.lineTo(x, y); }
      c.stroke();
      // tank walls
      c.strokeStyle = INK; c.lineWidth = 4;
      c.beginPath(); c.moveTo(-w / 2, -76); c.lineTo(-w / 2, 70); c.lineTo(w / 2, 70); c.lineTo(w / 2, -76); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.35)';
      for (let i = 0; i < 4; i++) { const bx = -w / 2 + ((i * 73 + t * 20) % w), by = 50 - ((t * 30 + i * 37) % 110); circle(c, bx, by, 3); c.fill(); }
      break;
    }
    case 'gear':
    case 'motor': {
      const r = p.t === 'motor' ? 40 : p.w ?? 50;
      if (p.t === 'motor') { c.save(); c.rotate(-pose.angle); rr(c, -34, -34, 68, 68, 12); fillStroke(c, on ? '#5b5f97' : '#9aa5b1'); c.restore(); }
      const teeth = Math.max(8, Math.round(r / 6));
      c.beginPath();
      for (let i = 0; i < teeth * 2; i++) {
        const a0 = (i / (teeth * 2)) * Math.PI * 2;
        const rad = i % 2 ? r - 2 : r + 6;
        c.lineTo(Math.cos(a0) * rad, Math.sin(a0) * rad);
        c.lineTo(Math.cos(a0 + Math.PI / teeth) * rad, Math.sin(a0 + Math.PI / teeth) * rad);
      }
      c.closePath();
      fillStroke(c, p.t === 'motor' ? '#ffd166' : '#e9c46a');
      circle(c, 0, 0, r * 0.55); fillStroke(c, '#f4a261', 2.5);
      if (p.t === 'gear') { rr(c, r * 0.4, -6, r - r * 0.4 + 38, 12, 5); fillStroke(c, '#ef476f', 2.5); }
      circle(c, 0, 0, 7); fillStroke(c, '#5b5f97', 2.5);
      if (p.t === 'motor') { c.rotate(-pose.angle); c.fillStyle = on ? '#06d6a0' : '#ef476f'; circle(c, 22, -22, 5); c.fill(); }
      break;
    }
    case 'wheel': {
      const r = p.w ?? 40;
      // rubber tyre, wooden disc, spokes that spin and a little crank knob
      circle(c, 0, 0, r + 3); fillStroke(c, '#3d405b');
      circle(c, 0, 0, r - 4); fillStroke(c, '#ffd166', 2.5);
      c.strokeStyle = '#d68c45'; c.lineWidth = Math.max(3, r / 9);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        c.beginPath(); c.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); c.lineTo(Math.cos(a) * (r - 7), Math.sin(a) * (r - 7)); c.stroke();
      }
      circle(c, 0, 0, r - 4); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
      circle(c, r * 0.62, 0, Math.max(4, r * 0.14)); fillStroke(c, '#ef476f', 2.5);
      circle(c, 0, 0, 8); fillStroke(c, '#5b5f97', 2.5);
      shine(c, -r * 0.4, -r * 0.45, r * 0.22, r * 0.1, 0.45);
      break;
    }
    case 'barmagnet': {
      rr(c, -32, -11, 32, 22, 6); fillStroke(c, '#ef476f');
      rr(c, 0, -11, 32, 22, 6); fillStroke(c, '#3a86ff');
      c.fillStyle = '#fff'; c.font = 'bold 15px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(p.f ? 'N' : 'S', -16, 1); c.fillText(p.f ? 'S' : 'N', 16, 1);
      break;
    }
    case 'flashlight': {
      rr(c, -28, -12, 40, 24, 8); fillStroke(c, '#3d405b');
      c.beginPath(); c.moveTo(12, -12); c.lineTo(28, -16); c.lineTo(28, 16); c.lineTo(12, 12); c.closePath(); fillStroke(c, '#8d99ae');
      rr(c, -16, -6, 10, 12, 3); fillStroke(c, on ? '#06d6a0' : '#ef476f', 2);
      c.fillStyle = on ? '#fff3b0' : '#cbd5e1'; c.fillRect(25, -13, 4, 26);
      break;
    }
    case 'mirror': {
      rr(c, -50, -4, 100, 8, 3);
      const g = c.createLinearGradient(-50, 0, 50, 0);
      g.addColorStop(0, '#e0f2fe'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, '#bae6fd');
      fillStroke(c, g, 2.5);
      c.strokeStyle = '#8d99ae'; c.lineWidth = 3; c.beginPath(); c.moveTo(-50, 6); c.lineTo(50, 6); c.stroke();
      break;
    }
    case 'solar': {
      const lit = inst?.s.lit;
      rr(c, -36, -10, 72, 20, 4); fillStroke(c, lit ? '#4cc9f0' : '#1d3557');
      c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.5; c.beginPath();
      for (let x = -24; x < 36; x += 12) { c.moveTo(x, -10); c.lineTo(x, 10); }
      c.moveTo(-36, 0); c.lineTo(36, 0); c.stroke();
      if (lit) { c.fillStyle = '#ffd60a'; star(c, 0, -20, 8, 3.5, 5); c.fill(); }
      break;
    }
    case 'generator': {
      // the box stays still while the rotor (drawn in the body's frame) turns
      const gen = !!inst?.s.gen;
      c.save(); c.rotate(-pose.angle);
      if (gen && inst) {
        const g = c.createRadialGradient(0, 30, 6, 0, 30, 58);
        g.addColorStop(0, 'rgba(255,214,10,.55)'); g.addColorStop(1, 'rgba(255,214,10,0)');
        c.fillStyle = g; circle(c, 0, 30, 58); c.fill();
      }
      rr(c, -36, 8, 72, 44, 9); fillStroke(c, gen ? '#ff9f1c' : '#5b5f97');
      rr(c, -28, 46, 12, 8, 2); fillStroke(c, '#3d405b', 2.5);
      rr(c, 16, 46, 12, 8, 2); fillStroke(c, '#3d405b', 2.5);
      // stand holding the axle
      c.beginPath(); c.moveTo(-10, 10); c.lineTo(0, -2); c.lineTo(10, 10); c.closePath(); fillStroke(c, '#8d99ae', 2.5);
      bolt(c, -19, 34, 10, gen ? '#ffe066' : '#c0c4d8');
      c.restore();
      // rotor: tyre, disc, spokes and a crank knob
      circle(c, 0, 0, 27); fillStroke(c, '#3d405b');
      circle(c, 0, 0, 21); fillStroke(c, '#4cc9f0', 2.5);
      c.strokeStyle = '#1d6fa5'; c.lineWidth = 3.5;
      for (let i = 0; i < 4; i++) { const a0 = (i / 4) * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a0) * 6, Math.sin(a0) * 6); c.lineTo(Math.cos(a0) * 17, Math.sin(a0) * 17); c.stroke(); }
      circle(c, 0, 0, 21); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
      circle(c, 15, 0, 4.5); fillStroke(c, '#ef476f', 2.5);
      circle(c, 0, 0, 6); fillStroke(c, '#5b5f97', 2.5);
      break;
    }
    case 'windmill': {
      // mast and base stay put; the blades turn with the hub
      c.save(); c.rotate(-pose.angle);
      c.beginPath(); c.moveTo(-6, 4); c.lineTo(6, 4); c.lineTo(13, 112); c.lineTo(-13, 112); c.closePath(); fillStroke(c, '#f4f1de');
      c.strokeStyle = '#d68c45'; c.lineWidth = 2;
      for (const y of [36, 66, 96]) { c.beginPath(); c.moveTo(-5 - y * 0.06, y); c.lineTo(5 + y * 0.06, y); c.stroke(); }
      rr(c, -24, 110, 48, 10, 4); fillStroke(c, '#8d99ae', 2.5);
      c.restore();
      for (let i = 0; i < 4; i++) {
        c.save(); c.rotate((i * Math.PI) / 2);
        c.beginPath(); c.moveTo(-3, -10); c.lineTo(-11, -54); c.quadraticCurveTo(0, -60, 11, -54); c.lineTo(3, -10); c.closePath();
        fillStroke(c, i % 2 ? '#ef476f' : '#ffd166', 2.5);
        c.strokeStyle = 'rgba(45,35,71,.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -14); c.lineTo(0, -52); c.stroke();
        c.restore();
      }
      circle(c, 0, 0, 16); fillStroke(c, '#06d6a0', 2.5);
      circle(c, 0, 0, 6); fillStroke(c, '#5b5f97', 2.5);
      break;
    }
    case 'switch': {
      const closed = !!inst?.s.closed;
      const live = !!inst?.s.power;
      rr(c, -32, 2, 64, 12, 4); fillStroke(c, '#5b5f97');
      // two contacts: the lever touches the right one when the switch is closed
      rr(c, -26, -6, 10, 9, 2); fillStroke(c, '#ffb703', 2.5);
      rr(c, 16, -6, 10, 9, 2); fillStroke(c, '#ffb703', 2.5);
      c.save();
      c.translate(-21, -4);
      c.rotate(closed ? 0.12 : -0.85);
      rr(c, 0, -4, 44, 8, 4); fillStroke(c, '#c0c4d8', 2.5);
      circle(c, 44, 0, 6.5); fillStroke(c, closed ? '#06d6a0' : '#ef476f', 2.5);
      c.restore();
      circle(c, -21, -4, 4); fillStroke(c, '#3d405b', 2);
      if (closed && live) { c.fillStyle = '#ffd60a'; star(c, 22, -16, 7, 3, 4); c.fill(); }
      break;
    }
    case 'battery': {
      rr(c, -30, -15, 44, 30, 6); fillStroke(c, '#3d405b');
      rr(c, 10, -15, 20, 30, 5); fillStroke(c, '#ff9f1c');
      rr(c, 29, -6, 6, 12, 2); fillStroke(c, '#c0c4d8', 2.5);
      bolt(c, -8, 0, 9, '#ffd60a');
      c.fillStyle = '#fff'; c.font = 'bold 13px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('+', 20, 1); c.fillText('−', -23, 0);
      shine(c, -16, -9, 8, 2.5, 0.35);
      break;
    }
    case 'bell': drawBell(c, t, inst); break;
    case 'bucket': drawBucket(c, inst); break;
    case 'tap': drawTap(c, on, t); break;
    case 'pipe': drawPipe(c, p, pose.angle); break;
    case 'plant': drawPlant(c, t, inst); break;
    case 'cannon': drawCannon(c, p, pose.angle, t, inst); break;
    case 'pin': drawPin(c); break;
    case 'zone': drawZone(c, p, t, inst); break;
    case 'spring': drawSpring(c, inst); break;
    case 'lens': drawLens(c); break;
    case 'puppy': drawPuppy(c, p, t, inst); break;
    case 'bone': drawBone(c); break;
    case 'hamster': drawHamster(c, p, pose.angle, t, inst); break;
    case 'bird': drawBird(c, p, t, inst); break;
    case 'spark': {
      const pulse = 1 + Math.sin(t * 5 + p.x) * 0.08;
      const g = c.createRadialGradient(0, 0, 2, 0, 0, 30);
      g.addColorStop(0, 'rgba(255,235,120,.9)');
      g.addColorStop(1, 'rgba(255,235,120,0)');
      c.fillStyle = g;
      circle(c, 0, 0, 30);
      c.fill();
      c.scale(pulse, pulse);
      c.rotate(t * 0.8);
      star(c, 0, 0, 16, 7, 5);
      fillStroke(c, '#ffd60a', 2.5);
      break;
    }
  }
  c.restore();
}

/** a cartoon lightning bolt centred on (x, y) */
export function bolt(c: C, x: number, y: number, s: number, fill: string, lw = 2.5) {
  c.beginPath();
  c.moveTo(x + s * 0.25, y - s); c.lineTo(x - s * 0.55, y + s * 0.12); c.lineTo(x - s * 0.02, y + s * 0.12);
  c.lineTo(x - s * 0.3, y + s); c.lineTo(x + s * 0.6, y - s * 0.2); c.lineTo(x + s * 0.05, y - s * 0.2); c.closePath();
  fillStroke(c, fill, lw);
}

export function star(c: C, x: number, y: number, R: number, r: number, n: number) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const rad = i % 2 ? r : R;
    const a = (i * Math.PI) / n - Math.PI / 2;
    c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  c.closePath();
}

/** Cosmetic part variants bought in the star shop (part type -> skin id). Same shape, same physics. */
export const partSkins: Record<string, string> = {};

const RAINBOW = ['#ef476f', '#ff9f1c', '#ffd60a', '#06d6a0', '#4cc9f0', '#8e7dff'];
function rainbow(c: C, x0: number, y0: number, x1: number, y1: number) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  RAINBOW.forEach((col, i) => g.addColorStop(i / (RAINBOW.length - 1), col));
  return g;
}
function ink(c: C, lw = 3) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); }

/** Returns false when the variant is unknown, so the classic art is drawn instead. */
function drawSkin(c: C, p: Placement, skin: string, pose: Pose, t: number, inst?: PartInstance): boolean {
  switch (`${p.t}:${skin}`) {
    case 'ball:soccer': {
      circle(c, 0, 0, 22); fillStroke(c, '#fdfdfd');
      c.fillStyle = INK;
      const pent = (x: number, y: number, r: number, rot: number) => {
        c.beginPath();
        for (let i = 0; i < 5; i++) { const a = rot + (i / 5) * Math.PI * 2; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
        c.closePath(); c.fill();
      };
      c.save(); circle(c, 0, 0, 22); c.clip();
      pent(0, 0, 7.5, -Math.PI / 2);
      for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i / 5) * Math.PI * 2; pent(Math.cos(a) * 20, Math.sin(a) * 20, 7, a + Math.PI / 2); }
      c.restore();
      circle(c, 0, 0, 22); ink(c);
      shine(c, -8, -10, 6, 3.5, 0.6);
      return true;
    }
    case 'ball:basket': {
      circle(c, 0, 0, 22);
      const g = c.createRadialGradient(-7, -8, 3, 0, 0, 24); g.addColorStop(0, '#ffb26b'); g.addColorStop(1, '#e8730c');
      fillStroke(c, g);
      c.save(); circle(c, 0, 0, 22); c.clip();
      c.strokeStyle = INK; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(-22, 0); c.lineTo(22, 0); c.moveTo(0, -22); c.lineTo(0, 22); c.stroke();
      c.beginPath(); c.arc(-30, 0, 22, -1, 1); c.stroke();
      c.beginPath(); c.arc(30, 0, 22, Math.PI - 1, Math.PI + 1); c.stroke();
      c.restore();
      circle(c, 0, 0, 22); ink(c);
      shine(c, -8, -10, 6, 3.5, 0.45);
      return true;
    }
    case 'ball:tennis': {
      circle(c, 0, 0, 22);
      const g = c.createRadialGradient(-7, -8, 3, 0, 0, 24); g.addColorStop(0, '#f4ff8a'); g.addColorStop(1, '#b5d60f');
      fillStroke(c, g);
      c.save(); circle(c, 0, 0, 22); c.clip();
      c.strokeStyle = '#fff'; c.lineWidth = 3.5;
      c.beginPath(); c.arc(-26, 0, 18, -1.2, 1.2); c.stroke();
      c.beginPath(); c.arc(26, 0, 18, Math.PI - 1.2, Math.PI + 1.2); c.stroke();
      c.restore();
      circle(c, 0, 0, 22); ink(c);
      return true;
    }
    case 'ball:planet': {
      circle(c, 0, 0, 22);
      const g = c.createRadialGradient(-7, -8, 3, 0, 0, 24); g.addColorStop(0, '#8fd3ff'); g.addColorStop(1, '#1d6fb8');
      fillStroke(c, g);
      c.save(); circle(c, 0, 0, 22); c.clip();
      c.fillStyle = '#5cc46a';
      c.beginPath(); c.ellipse(-8, -6, 9, 6, 0.5, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(10, 9, 8, 5, -0.4, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(9, -13, 4, 3, 0, 0, Math.PI * 2); c.fill();
      c.restore();
      circle(c, 0, 0, 22); ink(c);
      shine(c, -8, -10, 6, 3.5, 0.5);
      return true;
    }
    case 'steelball:gold': {
      circle(c, 0, 0, 20);
      const g = c.createRadialGradient(-7, -8, 2, 0, 0, 22); g.addColorStop(0, '#fff6c2'); g.addColorStop(0.4, '#ffd23f'); g.addColorStop(1, '#b8860b');
      fillStroke(c, g);
      shine(c, -7, -8, 5, 3, 0.9);
      // a twinkle
      const tw = 0.5 + 0.5 * Math.sin(t * 4 + p.x);
      c.save(); c.rotate(-pose.angle); c.globalAlpha = tw; c.fillStyle = '#fff';
      c.beginPath(); c.moveTo(9, -14); c.lineTo(11, -9); c.lineTo(16, -7); c.lineTo(11, -5); c.lineTo(9, 0); c.lineTo(7, -5); c.lineTo(2, -7); c.lineTo(7, -9); c.closePath(); c.fill();
      c.restore();
      return true;
    }
    case 'steelball:marble': {
      circle(c, 0, 0, 20);
      const g = c.createRadialGradient(-6, -7, 2, 0, 0, 22); g.addColorStop(0, '#e9fbff'); g.addColorStop(1, '#7fd1e8');
      fillStroke(c, g);
      c.strokeStyle = '#ef476f'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(-14, 8); c.bezierCurveTo(-6, -8, 4, 12, 14, -6); c.stroke();
      c.strokeStyle = '#ffd60a'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(-12, -6); c.bezierCurveTo(-2, 4, 6, -10, 12, 6); c.stroke();
      circle(c, 0, 0, 20); ink(c);
      shine(c, -7, -8, 5, 3, 0.9);
      return true;
    }
    case 'balloon:dots':
    case 'balloon:rainbow': {
      c.rotate(-pose.angle);
      const wob = Math.sin(t * 3 + p.x) * 4;
      c.beginPath(); c.moveTo(0, 28); c.bezierCurveTo(wob, 40, -wob, 50, wob * 0.5, 62);
      c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
      const body = () => { c.beginPath(); c.ellipse(0, -2, 25, 29, 0, 0, Math.PI * 2); };
      const fill = skin === 'rainbow' ? rainbow(c, -25, -30, 25, 26) : '#4cc9f0';
      body(); fillStroke(c, fill);
      if (skin === 'dots') {
        c.save(); body(); c.clip(); c.fillStyle = '#fff';
        for (const [x, y] of [[-12, -14], [8, -18], [14, 2], [-4, 4], [-16, 10], [6, 18], [-2, -28]]) { circle(c, x, y, 4); c.fill(); }
        c.restore(); body(); ink(c);
      }
      c.beginPath(); c.moveTo(-5, 30); c.lineTo(5, 30); c.lineTo(0, 24); c.closePath();
      fillStroke(c, skin === 'rainbow' ? '#8e7dff' : '#4cc9f0', 2);
      shine(c, -9, -12, 6, 9, 0.5);
      return true;
    }
    case 'crate:chest': {
      rr(c, -28, -20, 56, 48, 5); fillStroke(c, '#a0522d');
      // lid
      c.beginPath(); c.moveTo(-28, -8); c.lineTo(-28, -16); c.quadraticCurveTo(0, -36, 28, -16); c.lineTo(28, -8); c.closePath(); fillStroke(c, '#c0703a');
      c.fillStyle = '#ffd23f';
      for (const x of [-20, 16]) { c.fillRect(x, -26, 5, 54); }
      rr(c, -28, -10, 56, 6, 2); fillStroke(c, '#ffd23f', 2);
      rr(c, -6, -8, 12, 12, 3); fillStroke(c, '#ffd23f', 2);
      circle(c, 0, -1, 2); c.fillStyle = INK; c.fill();
      rr(c, -28, -20, 56, 48, 5); ink(c);
      return true;
    }
    case 'crate:gift': {
      rr(c, -28, -28, 56, 56, 5); fillStroke(c, '#ef476f');
      c.fillStyle = '#ffd60a';
      c.fillRect(-5, -28, 10, 56); c.fillRect(-28, -5, 56, 10);
      rr(c, -28, -28, 56, 56, 5); ink(c);
      c.beginPath(); c.moveTo(0, -28); c.bezierCurveTo(-18, -44, -24, -26, 0, -28); c.moveTo(0, -28); c.bezierCurveTo(18, -44, 24, -26, 0, -28);
      fillStroke(c, '#ffd60a', 2.5);
      return true;
    }
    case 'domino:candy':
    case 'domino:night': {
      const cols = ['#ff6fae', '#4cc9f0', '#06d6a0', '#ffd60a', '#8e7dff'];
      const body = skin === 'night' ? '#2d2347' : cols[((inst?.id ?? 0) + Math.round(p.x / 10)) % cols.length];
      rr(c, -7, -35, 14, 70, 4); fillStroke(c, body, 2.5);
      c.fillStyle = skin === 'night' ? '#fdf6e3' : '#fff';
      c.fillRect(-5, -1, 10, 2);
      for (const y of [-24, -12, 12, 24]) { circle(c, 0, y, 2.4); c.fill(); }
      if (skin === 'candy') shine(c, -3, -20, 1.5, 9, 0.5);
      return true;
    }
    case 'plank:metal':
    case 'plank:rainbow': {
      const w = p.w ?? 200;
      rr(c, -w / 2, -9, w, 18, 6);
      let fill: CanvasGradient;
      if (skin === 'rainbow') fill = rainbow(c, -w / 2, 0, w / 2, 0);
      else { fill = c.createLinearGradient(0, -9, 0, 9); fill.addColorStop(0, '#e3e9f0'); fill.addColorStop(0.5, '#aab6c4'); fill.addColorStop(1, '#7d8a9b'); }
      fillStroke(c, fill);
      if (skin === 'metal') {
        for (let x = -w / 2 + 10; x <= w / 2 - 10; x += Math.max(30, (w - 20) / Math.max(1, Math.round((w - 20) / 40)))) {
          circle(c, x, 0, 2.4); c.fillStyle = '#5b6575'; c.fill();
        }
        shine(c, 0, -5, w / 3, 1.5, 0.5);
      } else {
        shine(c, -w / 4, -4, w / 5, 2, 0.4);
      }
      return true;
    }
    case 'trampoline:pink':
    case 'trampoline:jungle': {
      const [base, top, spring] = skin === 'pink' ? ['#c9184a', '#ff8fab', '#ffe5ec'] : ['#386641', '#a7c957', '#f2e8cf'];
      const sq = inst?.s.squash ?? 0;
      rr(c, -50, 0, 100, 18, 6); fillStroke(c, base);
      c.strokeStyle = spring; c.lineWidth = 3;
      const y0 = -10 + sq * 6;
      for (const sx of [-30, 0, 30]) {
        c.beginPath(); c.moveTo(sx, 0);
        for (let i = 1; i <= 4; i++) c.lineTo(sx + (i % 2 ? 6 : -6), (y0 * i) / 4);
        c.stroke();
      }
      rr(c, -48, y0 - 7, 96, 12, 6); fillStroke(c, top);
      if (skin === 'jungle') { c.fillStyle = '#386641'; for (const x of [-30, -10, 10, 30]) { c.beginPath(); c.ellipse(x, y0 - 1, 5, 2.5, 0.4, 0, Math.PI * 2); c.fill(); } }
      shine(c, -24, y0 - 3, 14, 2, 0.5);
      return true;
    }
  }
  return false;
}

/** The seesaw has two pieces with different frames: fulcrum (fixed) + beam (rotating). */
export function drawSeesaw(c: C, p: Placement, beamAngle: number, beamPos?: { x: number; y: number }) {
  c.save();
  c.lineJoin = 'round';
  c.translate(p.x, p.y);
  c.beginPath();
  c.moveTo(0, 4); c.lineTo(30, 54); c.lineTo(-30, 54); c.closePath();
  fillStroke(c, '#8e7dff');
  c.restore();
  c.save();
  c.translate(beamPos?.x ?? p.x, beamPos?.y ?? p.y);
  c.rotate(beamAngle);
  rr(c, -120, -8, 240, 16, 6);
  const g = c.createLinearGradient(0, -8, 0, 8);
  g.addColorStop(0, '#f2c58a');
  g.addColorStop(1, '#d4934f');
  fillStroke(c, g);
  for (const x of [-116, 116]) { rr(c, x - 4, -21, 8, 15, 2); fillStroke(c, '#ef476f', 2); }
  circle(c, 0, 0, 6);
  fillStroke(c, '#ffd166', 2.5);
  c.restore();
}

/** The friendly inventor mascot, Chispa (original character). */
/** Chispa's current look (body color + accessory), set from the player's saved choice. */
export const chispaLook = { color: '#ff8c42', hat: 'none' };

const HATS: Record<string, string> = {
  none: '',
  cap: `<path d="M30 48 Q60 22 90 48 Z" fill="#ef476f" stroke="#2d2347" stroke-width="3.5" stroke-linejoin="round"/><path d="M84 46 Q104 44 108 52 Q96 54 86 51 Z" fill="#ef476f" stroke="#2d2347" stroke-width="3"/><circle cx="60" cy="31" r="3.5" fill="#ffd60a" stroke="#2d2347" stroke-width="2"/>`,
  goggles: `<rect x="24" y="44" width="72" height="8" rx="4" fill="#5b5f97" stroke="#2d2347" stroke-width="2.5"/><circle cx="44" cy="45" r="9" fill="#bde0fe" stroke="#2d2347" stroke-width="3"/><circle cx="76" cy="45" r="9" fill="#bde0fe" stroke="#2d2347" stroke-width="3"/><circle cx="41" cy="42" r="2.5" fill="#fff"/><circle cx="73" cy="42" r="2.5" fill="#fff"/>`,
  bow: `<path d="M84 46 L72 38 L72 54 Z M84 46 L96 38 L96 54 Z" fill="#ff6fae" stroke="#2d2347" stroke-width="3" stroke-linejoin="round"/><circle cx="84" cy="46" r="4.5" fill="#ffd60a" stroke="#2d2347" stroke-width="2.5"/>`,
  helmet: `<circle cx="60" cy="74" r="50" fill="rgba(189,224,254,.28)" stroke="#2d2347" stroke-width="3.5"/><path d="M28 50 Q40 32 60 30" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`,
  propeller: `<path d="M34 46 Q60 26 86 46 Z" fill="#06d6a0" stroke="#2d2347" stroke-width="3.5" stroke-linejoin="round"/><rect x="58" y="22" width="4" height="12" fill="#8d99ae" stroke="#2d2347" stroke-width="1.5"/><ellipse cx="48" cy="22" rx="12" ry="4" fill="#ffd166" stroke="#2d2347" stroke-width="2.5"/><ellipse cx="72" cy="22" rx="12" ry="4" fill="#ef476f" stroke="#2d2347" stroke-width="2.5"/>`,
  wizard: `<path d="M34 48 L58 6 L86 48 Z" fill="#5b5f97" stroke="#2d2347" stroke-width="3.5" stroke-linejoin="round"/><path d="M28 48 Q60 56 92 48" stroke="#2d2347" stroke-width="4" fill="none"/><path d="M52 30 l2 5 5 1 -4 3 1 5 -4 -3 -4 3 1 -5 -4 -3 5 -1z" fill="#ffd60a"/><circle cx="70" cy="38" r="2.5" fill="#ffd60a"/><circle cx="60" cy="18" r="2" fill="#ffd60a"/>`,
  headphones: `<path d="M24 66 Q24 30 60 30 Q96 30 96 66" stroke="#2d2347" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M24 66 Q24 30 60 30 Q96 30 96 66" stroke="#ef476f" stroke-width="3.5" fill="none" stroke-linecap="round"/><rect x="12" y="56" width="16" height="24" rx="7" fill="#ef476f" stroke="#2d2347" stroke-width="3"/><rect x="92" y="56" width="16" height="24" rx="7" fill="#ef476f" stroke="#2d2347" stroke-width="3"/>`,
  miner: `<path d="M28 50 Q28 22 60 22 Q92 22 92 50 Z" fill="#ffd60a" stroke="#2d2347" stroke-width="3.5" stroke-linejoin="round"/><rect x="22" y="46" width="76" height="8" rx="4" fill="#f4a261" stroke="#2d2347" stroke-width="3"/><circle cx="60" cy="34" r="8" fill="#fff8b0" stroke="#2d2347" stroke-width="3"/><path d="M60 26 L44 4 L76 4 Z" fill="rgba(255,248,176,.45)"/>`,
  crown: `<path d="M36 46 L38 26 L50 38 L60 22 L70 38 L82 26 L84 46 Z" fill="#ffd60a" stroke="#2d2347" stroke-width="3.5" stroke-linejoin="round"/><circle cx="60" cy="36" r="3.5" fill="#ef476f"/><circle cx="46" cy="40" r="2.5" fill="#2ec4b6"/><circle cx="74" cy="40" r="2.5" fill="#2ec4b6"/>`,
};

export function chispaSVG(size = 120, mood: 'happy' | 'wow' = 'happy', look = chispaLook) {
  const mouth = mood === 'wow'
    ? '<ellipse cx="60" cy="80" rx="7" ry="8" fill="#2d2347"/>'
    : '<path d="M48 76 Q60 90 72 76" stroke="#2d2347" stroke-width="4" fill="none" stroke-linecap="round"/>';
  return `<svg class="chispa" width="${size}" height="${size}" viewBox="0 0 120 130" aria-hidden="true">
  <path class="ch-bolt" d="M60 4 L52 22 L62 22 L56 36" stroke="#ffb703" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  <circle cx="60" cy="4" r="0" />
  <rect x="56" y="34" width="8" height="10" rx="3" fill="#8d99ae" stroke="#2d2347" stroke-width="3"/>
  <ellipse cx="60" cy="118" rx="30" ry="6" fill="rgba(45,35,71,.15)"/>
  <rect x="22" y="42" width="76" height="66" rx="30" fill="${look.color}" stroke="#2d2347" stroke-width="4"/>
  <rect x="30" y="52" width="60" height="38" rx="18" fill="#fff8ec" stroke="#2d2347" stroke-width="3"/>
  <g class="ch-eyes">
  <circle cx="47" cy="68" r="10" fill="#fff" stroke="#2d2347" stroke-width="3"/>
  <circle cx="73" cy="68" r="10" fill="#fff" stroke="#2d2347" stroke-width="3"/>
  <circle cx="49" cy="69" r="4.5" fill="#2d2347"/><circle cx="75" cy="69" r="4.5" fill="#2d2347"/>
  <circle cx="50.5" cy="67" r="1.5" fill="#fff"/><circle cx="76.5" cy="67" r="1.5" fill="#fff"/>
  </g>
  <path d="M36 52 Q47 44 58 52" stroke="#2d2347" stroke-width="3" fill="none"/>
  <path d="M38 64 L56 62 M64 62 L84 64" stroke="#6b4f2a" stroke-width="0"/>
  <rect x="38" y="57" width="20" height="3" rx="1.5" fill="#2d2347" opacity=".0"/>
  ${mouth}
  <circle cx="36" cy="82" r="4" fill="#ff7ab8" opacity=".6"/><circle cx="84" cy="82" r="4" fill="#ff7ab8" opacity=".6"/>
  <rect x="10" y="66" width="14" height="22" rx="7" fill="${look.color}" stroke="#2d2347" stroke-width="3"/>
  <rect class="ch-arm" x="96" y="58" width="14" height="22" rx="7" fill="${look.color}" stroke="#2d2347" stroke-width="3" transform="rotate(-25 103 69)"/>
  <rect x="40" y="96" width="40" height="8" rx="4" fill="#2ec4b6" stroke="#2d2347" stroke-width="2.5"/>
  <circle cx="60" cy="100" r="2" fill="#ffd60a"/>
  ${HATS[look.hat] ?? ''}
</svg>`;
}

export const deg = (d: number | undefined) => (d ?? 0) * DEG;


/** Rope or pulley, drawn from their anchors to whatever hangs from them. */
export function drawTie(c: C, p: Placement, ends: { x: number; y: number }[], t: number, cut = false) {
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const line = (ax: number, ay: number, bx: number, by: number) => {
    c.strokeStyle = INK; c.lineWidth = 5;
    c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
    c.strokeStyle = '#d4a373'; c.lineWidth = 2.5;
    c.setLineDash([5, 4]);
    c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
    c.setLineDash([]);
  };
  const hook = (x: number, y: number) => {
    c.strokeStyle = '#8d99ae'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x, y - 2); c.lineTo(x, y + 4); c.arc(x + 4, y + 4, 4, Math.PI, 0.2, true); c.stroke();
  };
  if (p.t === 'rope') {
    if (!cut) line(p.x, p.y, ends[0].x, ends[0].y);
    // nail
    circle(c, p.x, p.y, 6); fillStroke(c, '#8d99ae', 2.5);
    circle(c, p.x - 1.5, p.y - 1.5, 2); c.fillStyle = '#fff'; c.fill();
    if (!cut) hook(ends[0].x, ends[0].y);
  } else {
    ends.forEach((e, i) => { line(p.x + (i ? 26 : -26), p.y, e.x, e.y); hook(e.x, e.y); });
    c.beginPath(); c.moveTo(p.x - 26, p.y); c.arc(p.x, p.y, 26, Math.PI, 0); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
    // wheel
    circle(c, p.x, p.y, 24); fillStroke(c, '#ffd166');
    c.save(); c.translate(p.x, p.y); c.rotate(t * 0); c.strokeStyle = '#b8741a'; c.lineWidth = 3;
    for (let i = 0; i < 3; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(-18, 0); c.lineTo(18, 0); c.stroke(); }
    c.restore();
    circle(c, p.x, p.y, 6); fillStroke(c, '#5b5f97', 2.5);
    // ceiling bracket
    c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x, p.y - 34); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
    rr(c, p.x - 16, p.y - 40, 32, 8, 3); fillStroke(c, '#8d99ae', 2.5);
  }
  c.restore();
}

type Wheel = { x: number; y: number; r: number };
type Pt = { x: number; y: number };

/** A belt: a rubber band wrapped around two pulleys, with dashes that travel as it runs. */
export function drawBelt(c: C, a: Wheel, b: Wheel, travel: number, hubs: [boolean, boolean] = [false, false], loose = false) {
  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';
  const A = { ...a, r: a.r + 4 }, B = { ...b, r: b.r + 4 };
  // little pulleys on parts that don't show one (conveyor roller, fan hub)
  [A, B].forEach((w, i) => {
    if (!hubs[i]) return;
    circle(c, w.x, w.y, w.r - 3); fillStroke(c, '#c0c4d8', 2.5);
    c.save(); c.translate(w.x, w.y); c.rotate(travel / Math.max(4, w.r)); c.strokeStyle = '#5b5f97'; c.lineWidth = 2.5;
    for (let k = 0; k < 3; k++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(-(w.r - 6), 0); c.lineTo(w.r - 6, 0); c.stroke(); }
    c.restore();
  });
  const { th, phi } = beltPath(A, B);
  const path = () => {
    c.beginPath();
    c.arc(A.x, A.y, A.r, th + phi, th - phi + Math.PI * 2);
    c.arc(B.x, B.y, B.r, th - phi, th + phi);
    c.closePath();
  };
  if (loose) c.globalAlpha = 0.45;
  path(); c.strokeStyle = INK; c.lineWidth = 10; c.stroke();
  path(); c.strokeStyle = '#7a4e2d'; c.lineWidth = 5.5; c.stroke();
  // the dashes follow the belt the way the first wheel turns it
  path(); c.strokeStyle = '#ffd166'; c.lineWidth = 2.5; c.setLineDash([9, 11]); c.lineDashOffset = -travel; c.stroke();
  c.restore();
}

function ropeLine(c: C, pts: Pt[]) {
  if (pts.length < 2) return;
  const trace = () => { c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); };
  trace(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
  trace(); c.strokeStyle = '#d4a373'; c.lineWidth = 2.5; c.setLineDash([5, 4]); c.stroke(); c.setLineDash([]);
}
function knot(c: C, q: Pt) { circle(c, q.x, q.y, 5); fillStroke(c, '#d4a373', 2.5); }

/**
 * A tied cord: straight spans between its ends, or over the top of a wheel
 * (`over`: wheel centre and the rim points where each side leaves it).
 */
export function drawCord(c: C, a: Pt, b: Pt, over?: { x: number; y: number; r: number; rim: Pt[] }, loose = false) {
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  if (loose) c.globalAlpha = 0.45;
  if (over) {
    const [r0, r1] = over.rim;
    const pts: Pt[] = [a, r0];
    // over the top of the wheel, from one rim point to the other
    const a0 = Math.atan2(r0.y - over.y, r0.x - over.x), a1 = Math.atan2(r1.y - over.y, r1.x - over.x);
    const ccw = r0.x > r1.x;
    let span = ccw ? a0 - a1 : a1 - a0;
    while (span < 0) span += Math.PI * 2;
    const R = over.r + 2;
    for (let i = 1; i < 16; i++) { const t = a0 + (ccw ? -1 : 1) * span * (i / 16); pts.push({ x: over.x + Math.cos(t) * R, y: over.y + Math.sin(t) * R }); }
    pts.push(r1, b);
    ropeLine(c, pts);
  } else ropeLine(c, [a, b]);
  knot(c, a); knot(c, b);
  c.restore();
}

function plug(c: C, q: Pt, toward: Pt, live: boolean) {
  const ang = Math.atan2(toward.y - q.y, toward.x - q.x);
  c.save();
  c.translate(q.x, q.y); c.rotate(ang);
  // the prongs point into the part, the body points along the wire
  c.fillStyle = '#c0c4d8'; c.strokeStyle = INK; c.lineWidth = 2;
  for (const y of [-3.5, 3.5]) { c.beginPath(); c.rect(-7, y - 1.5, 7, 3); c.fill(); c.stroke(); }
  rr(c, 0, -6.5, 14, 13, 4); fillStroke(c, live ? '#ffd60a' : '#ef476f', 2.5);
  c.restore();
}

/**
 * An electric cable: a thick rounded wire with a plug at each end. While current flows,
 * it glows and little sparks travel along it (from the source side, `flow` 1 = a → b).
 */
export function drawCable(c: C, a: Pt, b: Pt, t: number, live = false, flow = 1, loose = false) {
  c.save();
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (loose) c.globalAlpha = 0.45;
  const pts = cableCurve(a, b);
  const trace = () => { c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); };
  if (live) { trace(); c.strokeStyle = 'rgba(255,214,10,.45)'; c.lineWidth = 16; c.stroke(); }
  trace(); c.strokeStyle = INK; c.lineWidth = 9; c.stroke();
  trace(); c.strokeStyle = live ? '#ff9f1c' : '#e63946'; c.lineWidth = 4.5; c.stroke();
  trace(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.5; c.setLineDash([2, 10]); c.stroke(); c.setLineDash([]);
  plug(c, pts[0], pts[2], live);
  plug(c, pts[pts.length - 1], pts[pts.length - 3], live);
  if (live) {
    // sparks run along the wire in the direction the current flows
    for (let s = 0; s < 3; s++) {
      let k = ((t * 0.9 + s / 3) % 1);
      if (flow < 0) k = 1 - k;
      const f = k * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), r = f - i;
      const q = { x: pts[i].x + (pts[i + 1].x - pts[i].x) * r, y: pts[i].y + (pts[i + 1].y - pts[i].y) * r };
      const g = c.createRadialGradient(q.x, q.y, 1, q.x, q.y, 12);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,224,102,.95)'); g.addColorStop(1, 'rgba(255,214,10,0)');
      c.fillStyle = g; circle(c, q.x, q.y, 12); c.fill();
    }
  }
  c.restore();
}

/** Toolbox icons for the links. */
export function drawLinkIcon(c: C, t: 'belt' | 'cord' | 'cable') {
  c.save();
  c.lineJoin = 'round';
  if (t === 'cable') {
    drawCable(c, { x: -28, y: -14 }, { x: 28, y: -2 }, 0.15, true);
  } else if (t === 'belt') {
    for (const [x, r] of [[-24, 18], [26, 12]] as const) {
      circle(c, x, 4, r); fillStroke(c, '#ffd166', 2.5);
      circle(c, x, 4, 4); fillStroke(c, '#5b5f97', 2);
    }
    drawBelt(c, { x: -24, y: 4, r: 18 }, { x: 26, y: 4, r: 12 }, 0);
  } else {
    rr(c, -30, -26, 22, 18, 3); fillStroke(c, '#d9a066', 2.5);
    rr(c, 10, 8, 22, 18, 3); fillStroke(c, '#d9a066', 2.5);
    c.lineCap = 'round';
    const pts: Pt[] = [];
    for (let i = 0; i <= 12; i++) { const k = i / 12; pts.push({ x: -19 + k * 40, y: -17 + k * 34 + Math.sin(k * Math.PI) * 10 }); }
    ropeLine(c, pts);
    knot(c, pts[0]); knot(c, pts[pts.length - 1]);
  }
  c.restore();
}

// ------------------------------------------------------------------ animal friends
/**
 * Tornillo (puppy), Rulo (hamster) and Pipa (bird). Big heads, bold outlines and
 * simple poses so they read at phone size. Their state comes from core/creatures.ts
 * (s.mode: 0 idle, 1 walk, 2 happy, 3 scared, 4 fly, 5 perch).
 */
const FUR = '#f2a65a', FUR_D = '#b86b34', CREAM = '#fff1d6', PINK = '#ff8fab';

/** blinking: a short, regular blink, offset per animal so they don't blink together */
const blinking = (t: number, seed: number) => ((t + seed * 0.73) % 3.4) < 0.13;

/** a big cartoon eye: white, pupil looking (lx, ly), shine; closed = a line; happy = an arch */
function eye(c: C, x: number, y: number, r: number, o: { look?: [number, number]; closed?: boolean; happy?: boolean; wide?: boolean } = {}) {
  if (o.happy) {
    c.beginPath(); c.arc(x, y + r * 0.35, r * 0.75, Math.PI * 1.1, Math.PI * 1.9);
    c.lineWidth = Math.max(2.5, r * 0.45); c.strokeStyle = INK; c.stroke();
    return;
  }
  if (o.closed) {
    c.beginPath(); c.moveTo(x - r * 0.8, y + r * 0.1); c.quadraticCurveTo(x, y + r * 0.55, x + r * 0.8, y + r * 0.1);
    c.lineWidth = Math.max(2.5, r * 0.4); c.strokeStyle = INK; c.stroke();
    return;
  }
  circle(c, x, y, r); fillStroke(c, '#fff', Math.max(2, r * 0.32));
  const [lx, ly] = o.look ?? [0.25, 0];
  const pr = o.wide ? r * 0.36 : r * 0.58;
  circle(c, x + lx * r * 0.4, y + ly * r * 0.4, pr); c.fillStyle = INK; c.fill();
  circle(c, x + lx * r * 0.4 - pr * 0.35, y + ly * r * 0.4 - pr * 0.4, pr * 0.38); c.fillStyle = '#fff'; c.fill();
}

/** a little floating symbol over a head ("?" when puzzled, "z" when asleep) */
function bubbleMark(c: C, x: number, y: number, txt: string, size: number, col = '#fff') {
  c.save();
  c.font = `900 ${size}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = size * 0.22; c.strokeStyle = INK; c.lineJoin = 'round';
  c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y);
  c.restore();
}

/** which way an animal looks: its live direction, or the placement's flip */
function faceFlip(c: C, p: Placement, inst?: PartInstance) {
  const face = inst?.s.dir ?? (p.f ? -1 : 1);
  const k = face * (p.f ? -1 : 1);
  if (k < 0) c.scale(-1, 1);
}

export function drawPuppy(c: C, p: Placement, t: number, inst?: PartInstance) {
  const s = inst?.s ?? {};
  const mode = s.mode ?? 0;
  const air = !!s.air && mode !== 3;
  const seed = inst?.id ?? Math.round(p.x);
  faceFlip(c, p, inst);
  // drawn a little bigger than his body so he reads on a phone (feet stay on the ground)
  c.translate(0, 20); c.scale(1.14, 1.14); c.translate(0, -20);
  const walking = mode === 1 && !air && !(s.stuck > 20);
  const ph = (s.walkT ?? 0) * 1.0;
  const happy = mode === 2, scared = mode === 3;
  // body bob: walking bounce, happy little hops, idle breathing, scared shiver
  const bob = walking ? -Math.abs(Math.sin(ph)) * 3 : happy ? -Math.abs(Math.sin(t * 9)) * 4 : scared ? Math.sin(t * 60) * 1 : Math.sin(t * 2.2) * 0.8;
  c.translate(scared ? Math.sin(t * 55) * 1.2 : 0, bob);

  // tail: wags fast when happy, up and swinging while walking, low when scared
  const wag = happy ? Math.sin(t * 22) * 0.7 : walking ? Math.sin(ph * 0.5) * 0.35 : scared ? 0.9 : Math.sin(t * 2) * 0.2;
  c.save(); c.translate(-26, -2); c.rotate(-0.9 + wag + (scared ? 1.4 : 0));
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-4, -12, 2, -20);
  c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
  c.lineWidth = 5; c.strokeStyle = FUR; c.stroke();
  circle(c, 2, -21, 4); fillStroke(c, CREAM, 2.5);
  c.restore();

  // legs (back pair darker, behind the body)
  const leg = (x: number, swing: number, col: string) => {
    c.save(); c.translate(x, 8); c.rotate(swing);
    rr(c, -4.5, 0, 9, air ? 13 : 12, 4); fillStroke(c, col, 2.5);
    c.beginPath(); c.ellipse(1, air ? 13 : 12, 6, 3.6, 0, 0, Math.PI * 2); fillStroke(c, CREAM, 2.5);
    c.restore();
  };
  const sw = walking ? Math.sin(ph) * 0.6 : air ? 0.5 : 0;
  leg(-16, -sw, FUR_D); leg(10, sw, FUR_D);
  // body: a chunky bean
  c.beginPath(); c.ellipse(-4, 2, 26, 15, 0, 0, Math.PI * 2); fillStroke(c, FUR);
  c.beginPath(); c.ellipse(-2, 8, 15, 6, 0, 0, Math.PI * 2); c.fillStyle = CREAM; c.fill();
  // a brown patch on the back
  c.beginPath(); c.ellipse(-12, -6, 9, 6, -0.3, 0, Math.PI * 2); c.fillStyle = FUR_D; c.fill();
  leg(-10, sw, FUR); leg(16, -sw, FUR);

  // collar with a little nut tag (he's the workshop dog: "Tornillo" means "screw")
  c.save(); c.translate(8, -2);
  c.beginPath(); c.moveTo(-2, -9); c.quadraticCurveTo(6, -2, 3, 8); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.lineWidth = 4.5; c.strokeStyle = '#3a86ff'; c.stroke();
  c.beginPath();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; c.lineTo(5 + Math.cos(a) * 5, 9 + Math.sin(a) * 5); }
  c.closePath(); fillStroke(c, '#ffd166', 2);
  circle(c, 5, 9, 1.8); c.fillStyle = INK; c.fill();
  c.restore();

  // head (big!) — tilts down sniffing when idle, up when the bone is out of reach
  const tilt = scared ? -0.12 : s.lookUp ? -0.35 : mode === 0 && !air ? Math.max(0, Math.sin(t * 0.9 + seed)) * 0.18 : happy ? -0.1 : 0;
  c.save(); c.translate(18, -14); c.rotate(tilt);
  // back ear
  const earLift = air ? -0.9 : scared ? -1.3 : walking ? Math.sin(ph * 1) * 0.15 : 0;
  c.save(); c.translate(-4, -15); c.rotate(0.9 + earLift * 0.6);
  c.beginPath(); c.ellipse(0, 10, 6, 12, 0.15, 0, Math.PI * 2); fillStroke(c, FUR_D);
  c.restore();
  circle(c, 0, 0, 19); fillStroke(c, FUR);
  // snout
  c.beginPath(); c.ellipse(13, 6, 11, 8, 0, 0, Math.PI * 2); fillStroke(c, CREAM, 2.5);
  c.beginPath(); c.ellipse(22, 2, 5, 4, 0, 0, Math.PI * 2); fillStroke(c, INK, 2);
  shine(c, 21, 0.5, 1.8, 1.1, 0.8);
  // mouth: open with tongue when happy, wobbly when scared, small smile otherwise
  c.lineWidth = 2.5; c.strokeStyle = INK;
  if (happy || walking) {
    c.beginPath(); c.moveTo(9, 10); c.quadraticCurveTo(15, 19, 21, 9); c.closePath(); fillStroke(c, '#7a2e3c', 2.5);
    c.beginPath(); c.ellipse(15, 15, 3.6, 3.2 + (happy ? Math.abs(Math.sin(t * 9)) * 1.5 : 0), 0, 0, Math.PI * 2); fillStroke(c, PINK, 2);
  } else if (scared) {
    c.beginPath(); c.moveTo(8, 12); for (let i = 1; i <= 4; i++) c.lineTo(8 + i * 3, 12 + (i % 2 ? -2 : 1)); c.stroke();
  } else { c.beginPath(); c.moveTo(10, 11); c.quadraticCurveTo(15, 14, 19, 9); c.stroke(); }
  // eye patch + eye
  c.beginPath(); c.ellipse(5, -6, 9.5, 10, 0, 0, Math.PI * 2); c.fillStyle = FUR_D; c.fill();
  const look: [number, number] = s.lookUp ? [0.4, -0.8] : mode === 0 && !air ? [0.5, 0.5] : [0.6, 0];
  eye(c, 6, -5, 7.5, { happy, wide: scared || air, closed: !happy && !scared && blinking(t, seed), look });
  // brow when stuck or puzzled
  if (s.stuck > 20 || s.lookUp) { c.beginPath(); c.moveTo(0, -15); c.lineTo(10, -13); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
  // front ear (floppy)
  c.save(); c.translate(-9, -11); c.rotate(0.15 + earLift);
  c.beginPath(); c.ellipse(-3, 11, 7, 13, 0.3, 0, Math.PI * 2); fillStroke(c, FUR_D);
  c.restore();
  // blush
  c.globalAlpha = 0.45; c.fillStyle = '#ff6b6b'; c.beginPath(); c.ellipse(2, 7, 4, 2.6, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
  c.restore();
  // floating marks (drawn upright: undo the flip so text reads)
  if (inst) {
    const k = (inst.s.dir ?? 1) * (p.f ? -1 : 1);
    c.save(); if (k < 0) c.scale(-1, 1);
    if (s.stuck > 40 && mode === 1) bubbleMark(c, 0, -48 + Math.sin(t * 4) * 2, '?', 20);
    else if (s.lookUp) bubbleMark(c, 0, -50 + Math.sin(t * 4) * 2, '?', 18);
    else if (scared) bubbleMark(c, 0, -50, '!', 22, '#ffd166');
    c.restore();
  }
}

export function drawBone(c: C) {
  const end = (x: number) => { circle(c, x, -5, 6.5); c.fill(); circle(c, x, 5, 6.5); c.fill(); };
  c.save();
  // outline pass, then fill pass: one clean silhouette
  c.fillStyle = INK;
  c.translate(0, 0);
  for (const pass of [0, 1]) {
    c.fillStyle = pass ? '#fffaf0' : INK;
    const g = pass ? 0 : 3;
    rr(c, -17 - g, -5 - g, 34 + g * 2, 10 + g * 2, 4); c.fill();
    for (const x of [-18, 18]) { circle(c, x, -5, 6.5 + g); c.fill(); circle(c, x, 5, 6.5 + g); c.fill(); }
  }
  void end;
  c.fillStyle = 'rgba(214,190,150,.7)';
  rr(c, -12, 1, 24, 3, 1.5); c.fill();
  shine(c, -18, -7, 2.5, 1.5, 0.9);
  c.restore();
}

export function drawHamster(c: C, p: Placement, angle: number, t: number, inst?: PartInstance) {
  const s = inst?.s ?? {};
  const R = 42;
  const running = (s.run ?? 0) > 0 && !(s.wake > 0);
  const waking = s.wake > 0;
  const tired = !running && !waking && s.tired > 0;
  const seed = inst?.id ?? Math.round(p.x);
  if (p.f) c.scale(-1, 1); // undo drawPart's flip: we flip only the still parts, after un-rotating
  // --- in the still frame: stand, back of the wheel
  c.save(); c.rotate(-angle);
  if (p.f) c.scale(-1, 1); // drawPart flipped us: the stand and Rulo face his running direction
  c.beginPath(); c.moveTo(-6, 0); c.lineTo(-30, 58); c.moveTo(6, 0); c.lineTo(30, 58);
  c.lineWidth = 10; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5.5; c.strokeStyle = '#8d99ae'; c.stroke();
  rr(c, -42, 55, 84, 14, 5); fillStroke(c, '#5b5f97');
  rr(c, -34, 58, 18, 5, 2); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill();
  circle(c, 0, 0, R); c.fillStyle = 'rgba(190,230,255,.35)'; c.fill();
  c.restore();
  // --- the wheel turns: rungs between two rims
  c.save();
  c.lineWidth = 3; c.strokeStyle = '#c0c4d8';
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * (R - 2), Math.sin(a) * (R - 2)); c.stroke(); }
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    circle(c, Math.cos(a) * (R - 3), Math.sin(a) * (R - 3), 2.3); c.fillStyle = '#ff9f1c'; c.fill();
  }
  circle(c, 0, 0, 7); fillStroke(c, '#5b5f97', 2.5);
  c.restore();
  // --- Rulo, in the still frame at the bottom of the wheel
  c.save(); c.rotate(-angle);
  if (p.f) c.scale(-1, 1);
  const legPh = angle * 6;
  if (running) {
    c.translate(0, 19 + Math.abs(Math.sin(legPh)) * -2.5); c.scale(1.35, 1.35);
    // speed lines behind him
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3;
    for (const y of [-6, 2]) { c.beginPath(); c.moveTo(-24, y); c.lineTo(-34, y); c.stroke(); }
    // legs blur
    for (const [x, k] of [[-8, 0], [8, Math.PI]] as const) {
      c.save(); c.translate(x, 8); c.rotate(Math.sin(legPh + k) * 0.9);
      rr(c, -2.5, 0, 5, 9, 2.5); fillStroke(c, PINK, 2);
      c.restore();
    }
    c.save(); c.rotate(0.12);
    c.beginPath(); c.ellipse(0, 0, 19, 12, 0, 0, Math.PI * 2); fillStroke(c, '#f6bd60');
    c.beginPath(); c.ellipse(3, 4, 11, 6, 0, 0, Math.PI * 2); c.fillStyle = CREAM; c.fill();
    c.restore();
    hamsterHead(c, 16, -6, t, { look: [1, 0], ears: -0.5, mouth: 'open' }, seed);
  } else if (waking) {
    // a startled jump: eyes wide, paws up, "!"
    c.translate(0, 8); c.scale(1.35, 1.35);
    c.beginPath(); c.ellipse(0, 2, 15, 16, 0, 0, Math.PI * 2); fillStroke(c, '#f6bd60');
    c.beginPath(); c.ellipse(0, 6, 9, 10, 0, 0, Math.PI * 2); c.fillStyle = CREAM; c.fill();
    for (const x of [-10, 10]) { rr(c, x - 3, -12, 6, 10, 3); fillStroke(c, PINK, 2); }
    hamsterHead(c, 0, -12, t, { wide: true, ears: 0.3, mouth: 'o' }, seed);
  } else if (tired) {
    c.translate(0, 19); c.scale(1.35, 1.35);
    c.beginPath(); c.ellipse(0, 2, 18, 13, 0, 0, Math.PI * 2); fillStroke(c, '#f6bd60');
    c.beginPath(); c.ellipse(2, 5, 10, 6, 0, 0, Math.PI * 2); c.fillStyle = CREAM; c.fill();
    hamsterHead(c, 12, -6, t, { closed: true, ears: 0, mouth: 'pant' }, seed);
  } else {
    // asleep: curled up in a ball, breathing slowly
    const br = 1 + Math.sin(t * 2) * 0.04;
    c.translate(0, 22); c.scale(1.35 * br, 1.35 / br);
    c.beginPath(); c.ellipse(0, 0, 20, 13, 0, 0, Math.PI * 2); fillStroke(c, '#f6bd60');
    c.beginPath(); c.ellipse(4, 3, 10, 6, 0, 0, Math.PI * 2); c.fillStyle = CREAM; c.fill();
    hamsterHead(c, 12, -3, t, { closed: true, ears: 0.1, mouth: 'none', sleepy: true }, seed);
  }
  c.restore();
  // --- front rim over him (he is inside the wheel)
  circle(c, 0, 0, R); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.lineWidth = 4; c.strokeStyle = running ? '#06d6a0' : '#4cc9f0'; c.stroke();
  circle(c, 0, 0, R - 6); c.lineWidth = 2.5; c.strokeStyle = 'rgba(45,35,71,.55)'; c.stroke();
  // marks
  {
    c.save(); c.rotate(-angle);
    if (!running && !waking && !tired) {
      const z = (t * 0.6) % 1;
      c.globalAlpha = 1 - z;
      bubbleMark(c, 18 + z * 14, -28 - z * 24, 'z', 13 + z * 6);
      c.globalAlpha = 1;
    } else if (waking) bubbleMark(c, 0, -58, '!', 24, '#ffd166');
    c.restore();
  }
}

function hamsterHead(c: C, x: number, y: number, t: number, o: { look?: [number, number]; wide?: boolean; closed?: boolean; ears: number; mouth: 'open' | 'o' | 'pant' | 'none'; sleepy?: boolean }, seed: number) {
  c.save(); c.translate(x, y);
  // ears
  for (const [ex, k] of [[-7, -1], [5, 1]] as const) {
    c.save(); c.translate(ex, -9); c.rotate(o.ears * k * 0.4 + o.ears);
    circle(c, 0, -2, 5.5); fillStroke(c, '#f6bd60', 2.5);
    circle(c, 0, -2, 2.8); c.fillStyle = PINK; c.fill();
    c.restore();
  }
  circle(c, 0, 0, 12.5); fillStroke(c, '#f6bd60');
  // the curl on top ("Rulo" means "curl")
  c.beginPath(); c.arc(-1, -12, 4.5, Math.PI * 0.9, Math.PI * 2.4); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  c.lineWidth = 3; c.strokeStyle = '#e09f3e'; c.stroke();
  // chubby cheeks
  c.beginPath(); c.ellipse(5, 5, 7, 5.5, 0, 0, Math.PI * 2); c.fillStyle = CREAM; c.fill();
  c.globalAlpha = 0.5; c.fillStyle = '#ff6b6b'; c.beginPath(); c.ellipse(2, 5, 3.4, 2.2, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
  // nose + whiskers
  circle(c, 12, 1, 2.6); fillStroke(c, PINK, 2);
  c.strokeStyle = INK; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(11, 3); c.lineTo(19, 1); c.moveTo(11, 4); c.lineTo(19, 6); c.stroke();
  // eye
  eye(c, 4, -3, 4.6, { closed: o.closed || (!o.wide && blinking(t, seed)), wide: o.wide, look: o.look ?? [0.6, 0] });
  // mouth
  c.lineWidth = 2; c.strokeStyle = INK;
  if (o.mouth === 'open' || o.mouth === 'pant') {
    c.beginPath(); c.ellipse(9, 8, 2.6, o.mouth === 'pant' ? 2.4 + Math.abs(Math.sin(t * 10)) * 1.2 : 2, 0, 0, Math.PI * 2); fillStroke(c, '#7a2e3c', 2);
  } else if (o.mouth === 'o') { circle(c, 9, 8, 2.4); fillStroke(c, '#7a2e3c', 2); }
  // teeth peeking
  if (o.mouth !== 'none') { c.fillStyle = '#fff'; c.fillRect(10, 4.5, 2.4, 2.6); }
  c.restore();
}

export function drawBird(c: C, p: Placement, t: number, inst?: PartInstance) {
  const s = inst?.s ?? {};
  const mode = s.mode ?? 0;
  const seed = inst?.id ?? Math.round(p.x);
  faceFlip(c, p, inst);
  c.translate(0, 16); c.scale(1.18, 1.18); c.translate(0, -16);
  const flying = mode === 4, scared = mode === 3, perched = mode === 5;
  const flap = Math.sin((s.flap ?? t * 0.4) * (scared ? 1.6 : 1));
  // idle: little hops in place and a peck now and then
  const idleBob = mode === 0 ? -Math.max(0, Math.sin(t * 3 + seed)) * 2.5 : 0;
  const peck = mode === 0 ? Math.max(0, Math.sin(t * 1.3 + seed * 0.5) - 0.7) * 2.2 : 0;
  c.translate(0, idleBob + (perched ? Math.sin(t * 3) * 0.6 : 0));
  // legs (tucked while flying)
  if (!flying && !scared) {
    c.strokeStyle = INK; c.lineWidth = 3;
    for (const x of [-4, 4]) { c.beginPath(); c.moveTo(x, 12); c.lineTo(x, 18); c.lineTo(x + 4, 19); c.stroke(); }
    c.strokeStyle = '#ff9f1c'; c.lineWidth = 1.4;
    for (const x of [-4, 4]) { c.beginPath(); c.moveTo(x, 13); c.lineTo(x, 18); c.stroke(); }
  }
  // tail feathers
  c.save(); c.translate(-14, 2); c.rotate(-0.3 + (mode === 0 ? Math.sin(t * 5) * 0.12 : 0));
  c.beginPath(); c.moveTo(0, -4); c.lineTo(-13, -10); c.lineTo(-11, -2); c.lineTo(-14, 4); c.lineTo(0, 4); c.closePath(); fillStroke(c, '#d64550', 2.5);
  c.restore();
  // round body
  c.save(); if (scared) c.rotate(Math.sin(t * 50) * 0.06);
  circle(c, 0, 0, 16); fillStroke(c, '#ff6b6b');
  c.beginPath(); c.ellipse(3, 6, 10, 8.5, 0, 0, Math.PI * 2); c.fillStyle = '#ffd166'; c.fill();
  // ruffled feathers when scared
  if (scared) {
    c.strokeStyle = INK; c.lineWidth = 2.5;
    for (const a of [-2.6, -2.0, 2.3, 2.8]) { c.beginPath(); c.moveTo(Math.cos(a) * 15, Math.sin(a) * 15); c.lineTo(Math.cos(a) * 21, Math.sin(a) * 21); c.stroke(); }
  }
  // crest (three little feathers)
  for (const [x, a] of [[-2, -0.5], [2, 0], [6, 0.5]] as const) {
    c.save(); c.translate(x, -14); c.rotate(a + (scared ? 0 : Math.sin(t * 4 + x) * 0.08));
    c.beginPath(); c.ellipse(0, -5, 2.6, 6, 0, 0, Math.PI * 2); fillStroke(c, '#d64550', 2);
    c.restore();
  }
  // beak (opens to sing when perched)
  const sing = perched && Math.sin(t * 8) > 0.3;
  c.save(); c.translate(14, -2 + peck * 3); c.rotate(peck * 0.5);
  c.beginPath(); c.moveTo(-1, -5); c.lineTo(10, sing ? -3 : -0.5); c.lineTo(-1, 1); c.closePath(); fillStroke(c, '#ff9f1c', 2.5);
  if (sing) { c.beginPath(); c.moveTo(-1, 1); c.lineTo(8, 4); c.lineTo(-1, 4); c.closePath(); fillStroke(c, '#ff9f1c', 2.5); }
  c.restore();
  // eye + blush
  eye(c, 6, -5, 6, { happy: perched, wide: scared || flying, closed: mode === 0 && blinking(t, seed), look: flying ? [0.8, 0] : [0.4, 0.2] });
  c.globalAlpha = 0.45; c.fillStyle = '#c9184a'; c.beginPath(); c.ellipse(7, 4, 3.6, 2.2, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
  // wing: folded at rest, big flaps in the air
  c.save(); c.translate(-4, -1);
  const wa = flying || scared ? -0.4 - flap * 0.9 : perched ? -0.15 + Math.sin(t * 2) * 0.05 : 0.15;
  c.rotate(wa);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-6, flying || scared ? -20 : -4, -16, flying || scared ? -14 : 4); c.quadraticCurveTo(-6, 10, 0, 0); c.closePath();
  fillStroke(c, '#e5383b', 2.5);
  c.restore();
  c.restore();
  if (inst && scared) {
    const k = (inst.s.dir ?? 1) * (p.f ? -1 : 1);
    c.save(); if (k < 0) c.scale(-1, 1); bubbleMark(c, 0, -36, '!', 20, '#ffd166'); c.restore();
  }
}

// ------------------------------------------------------------------ party & garden parts
const WATER_FULL = WATER_DROPS.bucketFull, PLANT_NEED = WATER_DROPS.plantNeed;

function drawBell(c: C, t: number, inst?: PartInstance) {
  // the bracket it hangs from
  rr(c, -24, -44, 48, 9, 4); fillStroke(c, '#a0522d', 2.5);
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-18, -41); c.lineTo(18, -41); c.stroke();
  const ring = inst?.s.ring ?? 0;
  const sw = Math.sin((inst?.s.ph ?? 0)) * ring * 0.32;
  c.save();
  c.translate(0, -35);
  c.rotate(sw);
  circle(c, 0, 0, 5); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
  c.translate(0, 35);
  // clapper
  c.beginPath(); c.moveTo(0, 20); c.lineTo(Math.sin(sw * 3) * 6, 34); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  circle(c, Math.sin(sw * 3) * 6, 37, 6); fillStroke(c, '#b08900', 2.5);
  // the bell itself
  c.beginPath();
  c.moveTo(-8, -30);
  c.bezierCurveTo(-22, -28, -20, 4, -24, 22);
  c.quadraticCurveTo(-30, 30, -26, 34);
  c.lineTo(26, 34);
  c.quadraticCurveTo(30, 30, 24, 22);
  c.bezierCurveTo(20, 4, 22, -28, 8, -30);
  c.closePath();
  const g = c.createLinearGradient(-26, 0, 26, 0);
  g.addColorStop(0, '#e9a800'); g.addColorStop(0.35, '#ffe066'); g.addColorStop(1, '#d08c00');
  fillStroke(c, g);
  c.strokeStyle = '#b07a00'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-23, 22); c.quadraticCurveTo(0, 27, 23, 22); c.stroke();
  shine(c, -9, -10, 4, 11, 0.6);
  c.restore();
  // sound lines while it rings
  if (ring > 0.08) {
    c.save();
    c.globalAlpha = Math.min(1, ring * 2);
    c.strokeStyle = '#ff9f1c'; c.lineWidth = 3.5;
    for (const k of [1, 2]) {
      const r = 30 + k * 9 + ((t * 30) % 9);
      for (const sgn of [-1, 1]) { c.beginPath(); c.arc(0, 4, r, sgn > 0 ? -0.5 : Math.PI - 0.5, sgn > 0 ? 0.5 : Math.PI + 0.5); c.stroke(); }
    }
    c.restore();
  }
}

function drawBucket(c: C, inst?: PartInstance) {
  const fill = Math.min(1, (inst?.s.water ?? 0) / WATER_FULL);
  // handle
  c.beginPath(); c.arc(0, -26, 34, Math.PI * 1.08, Math.PI * 1.92); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.arc(0, -26, 34, Math.PI * 1.08, Math.PI * 1.92); c.lineWidth = 2; c.strokeStyle = '#c0c4d8'; c.stroke();
  const pail = () => { c.beginPath(); c.moveTo(-37, -32); c.lineTo(37, -32); c.lineTo(31, 33); c.lineTo(-31, 33); c.closePath(); };
  pail();
  const g = c.createLinearGradient(-37, 0, 37, 0);
  g.addColorStop(0, '#ff8fab'); g.addColorStop(0.4, '#ffc2d1'); g.addColorStop(1, '#ef476f');
  fillStroke(c, g);
  // the water level rising inside (a see-through plastic pail)
  if (fill > 0) {
    c.save(); pail(); c.clip();
    const top = 31 - fill * 60;
    c.fillStyle = 'rgba(76,201,240,.92)'; c.fillRect(-40, top, 80, 70);
    c.strokeStyle = '#e0fbfc'; c.lineWidth = 3; c.beginPath();
    for (let x = -38; x <= 38; x += 4) c.lineTo(x, top + Math.sin(x * 0.35) * 1.5);
    c.stroke();
    c.restore();
    pail(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  }
  c.strokeStyle = 'rgba(45,35,71,.45)'; c.lineWidth = 3;
  for (const y of [-18, 20]) { c.beginPath(); c.moveTo(-36 + (y + 32) * 0.09, y); c.lineTo(36 - (y + 32) * 0.09, y); c.stroke(); }
  rr(c, -40, -36, 80, 8, 4); fillStroke(c, '#ffd166', 2.5);
  circle(c, -34, -26, 3); fillStroke(c, '#8d99ae', 2); circle(c, 34, -26, 3); fillStroke(c, '#8d99ae', 2);
  shine(c, -22, -6, 3, 12, 0.45);
  if (fill >= 1) { c.fillStyle = '#ffd60a'; star(c, 0, -2, 11, 5, 5); fillStroke(c, '#ffd60a', 2); }
}

function drawTap(c: C, on: boolean, t: number) {
  rr(c, -33, -28, 10, 36, 3); fillStroke(c, '#8d99ae', 2.5);
  rr(c, -26, -18, 46, 16, 6); fillStroke(c, '#c0c4d8');
  // spout bending down
  c.beginPath(); c.moveTo(12, -18); c.quadraticCurveTo(32, -18, 31, 4); c.lineTo(31, 16); c.lineTo(17, 16); c.lineTo(17, 6); c.quadraticCurveTo(17, -2, 12, -2); c.closePath();
  fillStroke(c, '#c0c4d8');
  rr(c, 15, 14, 18, 6, 2); fillStroke(c, '#8d99ae', 2);
  shine(c, -6, -14, 10, 2, 0.6);
  // the valve: a little wheel on a stem
  rr(c, -4, -27, 8, 10, 2); fillStroke(c, '#8d99ae', 2);
  c.save(); c.translate(0, -30); c.rotate(on ? t * 0.6 : 0);
  for (let i = 0; i < 4; i++) { c.save(); c.rotate((i * Math.PI) / 2); rr(c, -3, -13, 6, 11, 3); fillStroke(c, on ? '#4cc9f0' : '#ef476f', 2); c.restore(); }
  circle(c, 0, 0, 5); fillStroke(c, '#fff', 2);
  c.restore();
  if (on) { // a drop forming at the spout
    const k = (t * 3) % 1;
    c.beginPath(); c.ellipse(24, 21 + k * 3, 3 + k, 3 + k * 1.5, 0, 0, 7); c.fillStyle = '#4cc9f0'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke();
  }
}

function drawPipe(c: C, p: Placement, angle: number) {
  const w = p.w ?? 160;
  // a clear tube (you can see the water travel inside) with rings at the joints
  rr(c, -w / 2, -11, w, 22, 9);
  c.fillStyle = 'rgba(202,240,248,.75)'; c.fill();
  c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-w / 2 + 10, -5); c.lineTo(w / 2 - 10, -5); c.stroke();
  for (let x = -w / 2 + 40; x < w / 2 - 20; x += 60) { rr(c, x - 4, -13, 8, 26, 3); fillStroke(c, '#8ecae6', 2.5); }
  rr(c, w / 2 - 6, -14, 10, 28, 3); fillStroke(c, '#219ebc', 2.5);
  // the funnel at the inlet always opens upward
  c.save();
  c.translate(-w / 2 + 2, 0);
  c.rotate(-angle);
  c.beginPath(); c.moveTo(-22, -38); c.lineTo(22, -38); c.lineTo(9, -10); c.lineTo(-9, -10); c.closePath();
  const g = c.createLinearGradient(-22, 0, 22, 0); g.addColorStop(0, '#ffb703'); g.addColorStop(0.5, '#ffe066'); g.addColorStop(1, '#fb8500');
  fillStroke(c, g);
  rr(c, -24, -42, 48, 7, 3); fillStroke(c, '#fb8500', 2.5);
  rr(c, -9, -12, 18, 14, 3); fillStroke(c, '#ffb703', 2.5);
  c.restore();
}

function drawPlant(c: C, t: number, inst?: PartInstance) {
  // (an icon or a hint, with no simulation behind it, shows the plant in bloom)
  const w = inst ? inst.s.water ?? 0 : PLANT_NEED;
  const g = Math.min(1, w / PLANT_NEED);
  const bloom = g >= 1;
  const sway = Math.sin(t * 2) * 0.04;
  // stem and leaves grow with the water (droopy while thirsty)
  const h = 16 + g * 30;
  c.save();
  c.translate(0, 12); c.rotate(sway);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-4, -h / 2, 0, -h);
  c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#43aa8b'; c.stroke();
  const droop = (1 - g) * 0.7;
  for (const [side, y, sz] of [[-1, -h * 0.35, 1], [1, -h * 0.6, 0.85]] as const) {
    c.save(); c.translate(0, y); c.rotate(side * (0.5 + droop)); c.scale(side, 1);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(10 * sz, -12 * sz, 22 * sz, -2 * sz); c.quadraticCurveTo(10 * sz, 6 * sz, 0, 0);
    fillStroke(c, '#90be6d', 2.5); c.restore();
  }
  c.translate(0, -h);
  if (bloom) {
    for (let i = 0; i < 6; i++) { c.save(); c.rotate((i / 6) * Math.PI * 2 + t * 0.3); c.beginPath(); c.ellipse(0, -10, 6, 9, 0, 0, 7); fillStroke(c, i % 2 ? '#ff6fae' : '#ff8fab', 2); c.restore(); }
    circle(c, 0, 0, 7); fillStroke(c, '#ffd166', 2);
  } else {
    c.beginPath(); c.ellipse(0, -4, 5 + g * 3, 7 + g * 3, 0, 0, 7); fillStroke(c, '#06d6a0', 2.5); // a bud
  }
  c.restore();
  // pot with a little face
  c.beginPath(); c.moveTo(-26, 12); c.lineTo(26, 12); c.lineTo(20, 44); c.lineTo(-20, 44); c.closePath(); fillStroke(c, '#e07a5f');
  rr(c, -29, 8, 58, 10, 4); fillStroke(c, '#c8553d', 2.5);
  c.fillStyle = '#6b4226'; c.fillRect(-24, 9, 48, 3);
  c.fillStyle = INK;
  if (bloom) {
    c.lineWidth = 2.5; c.strokeStyle = INK;
    for (const x of [-8, 8]) { c.beginPath(); c.arc(x, 26, 3, Math.PI, 0); c.stroke(); }
    c.beginPath(); c.arc(0, 30, 6, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    c.fillStyle = 'rgba(255,111,174,.5)'; circle(c, -14, 32, 3); c.fill(); circle(c, 14, 32, 3); c.fill();
  } else {
    circle(c, -8, 26, 2.4); c.fill(); circle(c, 8, 26, 2.4); c.fill();
    c.lineWidth = 2.5; c.strokeStyle = INK; c.beginPath(); c.arc(0, 37, 5, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke();
    if (w === 0) { c.fillStyle = '#4cc9f0'; c.beginPath(); c.moveTo(20, 16); c.quadraticCurveTo(25, 24, 20, 27); c.quadraticCurveTo(15, 24, 20, 16); c.fill(); }
  }
}

const CONFETTI = ['#ff6fae', '#ffd166', '#06d6a0', '#3fa9f5', '#8e7dff'];
function drawCannon(c: C, p: Placement, angle: number, t: number, inst?: PartInstance) {
  // the cart never turns (only the barrel aims): undo the part's rotation
  c.rotate(p.f ? angle : -angle);
  const fired = !!inst?.s.fired;
  const kick = inst?.s.kick ?? 0;
  // lever at the back
  c.save(); c.translate(-30, 18); c.rotate(fired ? -0.2 : -0.9);
  rr(c, -3, -26, 6, 26, 3); fillStroke(c, '#8d99ae', 2.5);
  circle(c, 0, -27, 6); fillStroke(c, fired ? '#06d6a0' : '#ef476f', 2.5);
  c.restore();
  // barrel: a striped party tube
  const a = (-45 + (p.a ?? 0)) * DEG;
  c.save();
  c.rotate(a);
  c.translate(-kick * 8, 0);
  c.beginPath(); c.moveTo(-10, -11); c.lineTo(46, -15); c.lineTo(46, 15); c.lineTo(-10, 11); c.closePath();
  c.save(); c.clip();
  for (let i = -2; i < 8; i++) { c.fillStyle = CONFETTI[(i + 10) % 5]; c.beginPath(); c.moveTo(i * 9, -20); c.lineTo(i * 9 + 9, -20); c.lineTo(i * 9 - 3, 20); c.lineTo(i * 9 - 12, 20); c.closePath(); c.fill(); }
  c.restore();
  c.beginPath(); c.moveTo(-10, -11); c.lineTo(46, -15); c.lineTo(46, 15); c.lineTo(-10, 11); c.closePath();
  c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  rr(c, 42, -18, 9, 36, 4); fillStroke(c, '#fff', 2.5);
  if (!fired) {
    // the pompom ball, ready to go
    circle(c, 50, 0, 10); fillStroke(c, '#ffd166', 2.5);
    c.fillStyle = '#ff6fae'; for (const [x, y] of [[47, -4], [53, 3], [49, 5]]) { circle(c, x, y, 2); c.fill(); }
  } else {
    // streamers left hanging out of the barrel
    c.lineWidth = 3;
    for (let i = 0; i < 3; i++) { c.strokeStyle = CONFETTI[i + 1]; c.beginPath(); c.moveTo(49, -8 + i * 8); c.bezierCurveTo(58, -10 + i * 8 + Math.sin(t * 5 + i) * 4, 62, 2 + i * 8, 66, -4 + i * 10); c.stroke(); }
  }
  c.restore();
  // the cart
  rr(c, -34, 16, 68, 20, 7); fillStroke(c, '#8e7dff');
  c.fillStyle = '#ffd166'; star(c, 0, 26, 6, 2.6, 5); c.fill();
  circle(c, -6, 0, 9); fillStroke(c, '#5b5f97', 2.5);
  for (const x of [-22, 22]) { circle(c, x, 38, 8); fillStroke(c, '#3d405b', 2.5); circle(c, x, 38, 3); fillStroke(c, '#c0c4d8', 2); }
}

function drawPin(c: C) {
  c.beginPath();
  c.moveTo(-6, 31);
  c.bezierCurveTo(-13, 18, -12, 6, -8, -4);
  c.bezierCurveTo(-4, -12, -4, -16, -5, -20);
  c.bezierCurveTo(-9, -26, -6, -33, 0, -33);
  c.bezierCurveTo(6, -33, 9, -26, 5, -20);
  c.bezierCurveTo(4, -16, 4, -12, 8, -4);
  c.bezierCurveTo(12, 6, 13, 18, 6, 31);
  c.closePath();
  fillStroke(c, '#fdfdfd');
  c.fillStyle = '#ef233c';
  c.fillRect(-5, -15, 10, 3); c.fillRect(-5, -10, 10, 3);
  shine(c, -4, 8, 2.5, 9, 0.5);
}

function drawZone(c: C, p: Placement, t: number, inst?: PartInstance) {
  const w = p.w ?? 160, h = Math.round(w * 0.7);
  const inside = !!inst?.s.in;
  rr(c, -w / 2, -h / 2, w, h, 18);
  c.fillStyle = inside ? 'rgba(6,214,160,.22)' : 'rgba(255,214,10,.14)'; c.fill();
  c.setLineDash([12, 9]); c.lineDashOffset = -t * 20;
  c.lineWidth = 5; c.strokeStyle = 'rgba(45,35,71,.55)'; c.stroke();
  c.lineWidth = 3; c.strokeStyle = inside ? '#06d6a0' : '#ffd60a'; c.stroke();
  c.setLineDash([]);
  // a big faint star in the middle and little ones in the corners
  c.save(); c.globalAlpha = 0.35; c.fillStyle = inside ? '#06d6a0' : '#ffd60a';
  star(c, 0, 0, Math.min(w, h) * 0.32, Math.min(w, h) * 0.14, 5); c.fill(); c.restore();
  c.fillStyle = '#ffd60a';
  for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { star(c, x * (w / 2 - 14), y * (h / 2 - 14), 7, 3, 5); fillStroke(c, '#ffd60a', 2); }
}

function drawSpring(c: C, inst?: PartInstance) {
  const sq = inst?.s.c ?? 0;
  const plateY = -18 + sq;
  rr(c, -48, 16, 96, 12, 4); fillStroke(c, '#5b5f97');
  // the coil: tighter the more it is squashed
  const top = plateY + 6, bot = 16, n = 5;
  c.beginPath();
  for (let i = 0; i <= n * 2; i++) {
    const y = bot - ((bot - top) * i) / (n * 2);
    const x = i === 0 || i === n * 2 ? 0 : i % 2 ? -30 : 30;
    if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
  }
  c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.lineWidth = 4.5; c.strokeStyle = sq > 18 ? '#ff9f1c' : '#c0c4d8'; c.stroke();
  // plate with a rubber top
  rr(c, -42, plateY - 6, 84, 12, 5); fillStroke(c, '#ef476f');
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-34, plateY - 2); c.lineTo(34, plateY - 2); c.stroke();
}

function drawLens(c: C) {
  // handle below, then the round glass seen from the side (thick in the middle: it bends light)
  rr(c, -5, 36, 10, 24, 4); fillStroke(c, '#a0522d', 2.5);
  rr(c, -7, 32, 14, 8, 3); fillStroke(c, '#5b5f97', 2.5);
  c.beginPath(); c.ellipse(0, 0, 11, 40, 0, 0, Math.PI * 2); fillStroke(c, '#5b5f97');
  c.beginPath(); c.ellipse(0, 0, 7, 36, 0, 0, Math.PI * 2);
  const g = c.createLinearGradient(-7, 0, 7, 0); g.addColorStop(0, 'rgba(173,232,244,.9)'); g.addColorStop(0.5, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(144,224,239,.9)');
  fillStroke(c, g, 2);
  shine(c, -2, -16, 1.5, 9, 0.9);
}
