import type { PartInstance } from '../core/simulation';
import { DEG, WATER_DROPS } from '../core/simulation';
import { beltPath, cableCurve } from '../core/links';
import type { Placement } from '../core/types';
import { drawBird, drawBone, drawHamster, drawPuppy } from './characters';
export { chispaLook, chispaSVG } from './characters';

export const INK = '#2d2347';
type C = CanvasRenderingContext2D;

export function rr(c: C, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
}
export function fillStroke(c: C, fill: string | CanvasGradient, lw = 3) {
  c.fillStyle = fill;
  c.fill();
  c.lineWidth = lw;
  c.strokeStyle = INK;
  c.stroke();
}
export function circle(c: C, x: number, y: number, r: number) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
}
export function shine(c: C, x: number, y: number, rx: number, ry: number, alpha = 0.55) {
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
