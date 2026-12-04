/**
 * Send Me to the Moon — promotional video rendering, entirely in the browser.
 *
 * The templates are drawn scene by scene on a <canvas> (stars, moon, the customised can, a rocket launch, a landing, a title card)
 * using the campaign's own can, logo, colours and text. The same drawing code powers the live preview and the exported file,
 * so what you preview is what you download. The export is recorded with MediaRecorder at the chosen aspect ratio.
 * This is not AI video generation, and nothing is uploaded: files are created on this device.
 */
import type { VideoTemplateId } from '../app/store';

/** What the drawn can needs */
export type CanArt = {
  template: 'classic' | 'tall' | 'slim';
  color: string;
  finish: 'gloss' | 'matte' | 'metallic';
  usePhoto: boolean;
  showLogo: boolean;
  showName: boolean;
  brandName: string;
  tagline?: string;
  namePlacement: 'top' | 'center' | 'bottom';
};

/* ------------------------------------------------------------------ formats */

export type RatioId = '9:16' | '1:1' | '16:9' | '4:5';
export const RATIOS: Record<RatioId, { w: number; h: number; label: string; usage: string }> = {
  '9:16': { w: 720, h: 1280, label: 'Vertical', usage: 'Instagram Reels, TikTok, YouTube Shorts' },
  '1:1': { w: 720, h: 720, label: 'Square', usage: 'Instagram and Facebook feed' },
  '16:9': { w: 1280, h: 720, label: 'Landscape', usage: 'YouTube and landscape video posts' },
  '4:5': { w: 720, h: 900, label: 'Portrait', usage: 'Instagram and Facebook feed' },
};
export const RATIO_IDS = Object.keys(RATIOS) as RatioId[];

export type PlatformId = 'instagram' | 'facebook' | 'tiktok' | 'youtube' | 'linkedin' | 'x';
export const PLATFORMS: { id: PlatformId; name: string; ratios: RatioId[]; note: string }[] = [
  { id: 'instagram', name: 'Instagram', ratios: ['9:16', '4:5', '1:1'], note: 'Reels use 9:16; feed posts use 4:5 or 1:1.' },
  { id: 'facebook', name: 'Facebook', ratios: ['4:5', '1:1', '16:9'], note: 'Feed posts work best at 4:5 or 1:1.' },
  { id: 'tiktok', name: 'TikTok', ratios: ['9:16'], note: 'Vertical 9:16.' },
  { id: 'youtube', name: 'YouTube', ratios: ['16:9', '9:16'], note: '16:9 for videos, 9:16 for Shorts.' },
  { id: 'linkedin', name: 'LinkedIn', ratios: ['1:1', '16:9', '4:5'], note: 'Square or landscape perform best.' },
  { id: 'x', name: 'X', ratios: ['16:9', '1:1'], note: 'Landscape or square.' },
];

/* ------------------------------------------------------------------ templates & scenes */

export type SceneId = 'intro' | 'reveal' | 'launch' | 'flight' | 'landing' | 'title';
export const SCENES: Record<SceneId, { label: string; dur: number }> = {
  intro: { label: 'Moonrise', dur: 2 },
  reveal: { label: 'Can reveal', dur: 3 },
  launch: { label: 'Rocket launch', dur: 3 },
  flight: { label: 'Warp flight', dur: 3 },
  landing: { label: 'Moon landing', dur: 3 },
  title: { label: 'Title card', dur: 3 },
};

export type VideoTemplate = { id: VideoTemplateId; name: string; description: string; scenes: SceneId[] };
export const VIDEO_TEMPLATES: VideoTemplate[] = [
  { id: 'moon', name: '1 Send me to the moon', description: 'Moonrise, can reveal, rocket launch, moon landing and the title card.', scenes: ['intro', 'reveal', 'launch', 'landing', 'title'] },
  { id: 'cinematic', name: '2. Cinematic Launch', description: 'Ice close-up, launch platform, a flight over the city and Earth, then the closing logo.', scenes: ['launch', 'flight', 'title'] },
  { id: 'reveal', name: '3. Around the World.', description: 'The can travels from orbit to city skylines: one brand, every market.', scenes: ['reveal', 'title'] },
  { id: 'journey', name: '4 Global Distribution', description: 'Splash reveal, production line, shipping by road, sea and air, and shelves worldwide.', scenes: ['flight', 'landing', 'title'] },
];
export const templateById = (id: VideoTemplateId) => VIDEO_TEMPLATES.find((t) => t.id === id) ?? VIDEO_TEMPLATES[0];

export type VideoParams = {
  template: VideoTemplateId;
  hidden: string[];
  headline: string;
  tagline: string;
  primary: string;
  accent: string;
  /** Total length in seconds; scenes are stretched or shortened to fit */
  duration?: number;
  logoPosition: 'top' | 'center' | 'bottom';
  brandName: string;
  can: CanvasImageSource | null;
  /** width / height of the can image */
  canAspect: number;
  logo: CanvasImageSource | null;
};

export function timeline(template: VideoTemplateId, hidden: string[], duration?: number) {
  let ids = templateById(template).scenes.filter((s) => !hidden.includes(s));
  if (!ids.length) ids = ['title'];
  const natural = ids.reduce((n, id) => n + SCENES[id].dur, 0);
  const k = duration ? duration / natural : 1;
  let at = 0;
  const scenes = ids.map((id) => {
    const s = { id, start: at, dur: SCENES[id].dur * k };
    at += s.dur;
    return s;
  });
  return { scenes, total: at };
}

/* ------------------------------------------------------------------ colour & drawing helpers */

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (p: number) => 1 - Math.pow(1 - clamp(p), 3);
const easeIn = (p: number) => Math.pow(clamp(p), 2.2);
const rand = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export function hexRgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const n = m ? parseInt(m[1], 16) : 0x2f6bff;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const mix = (a: string, b: string, t: number) => {
  const A = hexRgb(a);
  const B = hexRgb(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
};
const rgba = (hex: string, a: number) => {
  const [r, g, b] = hexRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
};
export const isLight = (hex: string) => {
  const [r, g, b] = hexRgb(hex);
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
};

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function stars(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, count = 140, speed = 0) {
  for (let i = 0; i < count; i++) {
    const x = rand(i + 1) * w;
    const y = ((rand(i + 91) * h + speed * (0.4 + rand(i + 7)) * h) % h + h) % h;
    const tw = 0.55 + 0.45 * Math.sin(t * (1 + rand(i + 3) * 2) + i);
    ctx.fillStyle = `rgba(255,255,255,${(0.25 + rand(i + 5) * 0.6) * tw})`;
    const r = 0.5 + rand(i + 11) * 1.4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function space(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, speed = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#01030c');
  g.addColorStop(1, '#06143a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  stars(ctx, w, h, t, 150, speed);
}

function moon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const glow = ctx.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 2.4);
  glow.addColorStop(0, 'rgba(150,190,255,0.35)');
  glow.addColorStop(1, 'rgba(150,190,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 2.4, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
  g.addColorStop(0, '#f7f9ff');
  g.addColorStop(1, '#a9b6d8');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = 'rgba(105,120,165,0.32)';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(cx + (rand(i + 40) - 0.5) * r * 1.5, cy + (rand(i + 60) - 0.5) * r * 1.5, r * (0.06 + rand(i + 80) * 0.14), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function ground(ctx: CanvasRenderingContext2D, w: number, h: number, top: number) {
  const g = ctx.createLinearGradient(0, top, 0, h);
  g.addColorStop(0, '#2a3148');
  g.addColorStop(1, '#05070f');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, top + h * 0.02);
  for (let x = 0; x <= w; x += w / 12) ctx.lineTo(x, top + Math.sin(x * 0.012) * h * 0.012 + rand(x) * h * 0.01);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.ellipse(rand(i + 200) * w, top + h * (0.04 + rand(i + 230) * (1 - top / h) * 0.9), w * (0.03 + rand(i + 260) * 0.07), h * 0.012, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Draws the can image standing on (cx, bottom) with the given height */
function drawCan(ctx: CanvasRenderingContext2D, P: VideoParams, cx: number, bottom: number, height: number, rot = 0) {
  if (!P.can) return;
  const w = height * P.canAspect;
  ctx.save();
  ctx.translate(cx, bottom);
  ctx.rotate(rot);
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = height * 0.08;
  ctx.shadowOffsetY = height * 0.03;
  ctx.drawImage(P.can, -w / 2, -height, w, height);
  ctx.restore();
}

function rocket(ctx: CanvasRenderingContext2D, P: VideoParams, x: number, y: number, s: number, t: number, flame = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // flame
  if (flame > 0) {
    const L = (70 + Math.sin(t * 40) * 10 + rand(Math.floor(t * 30)) * 12) * flame;
    const fg = ctx.createLinearGradient(0, 40, 0, 40 + L);
    fg.addColorStop(0, 'rgba(255,255,255,0.95)');
    fg.addColorStop(0.25, 'rgba(255,214,120,0.9)');
    fg.addColorStop(0.7, 'rgba(255,120,40,0.55)');
    fg.addColorStop(1, 'rgba(255,80,20,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-18, 40);
    ctx.quadraticCurveTo(0, 40 + L * 1.15, 18, 40);
    ctx.closePath();
    ctx.fill();
  }
  // fins
  ctx.fillStyle = P.primary;
  ctx.beginPath();
  ctx.moveTo(-28, 0);
  ctx.lineTo(-54, 62);
  ctx.lineTo(-28, 42);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(28, 0);
  ctx.lineTo(54, 62);
  ctx.lineTo(28, 42);
  ctx.closePath();
  ctx.fill();
  // body
  const bg = ctx.createLinearGradient(-30, 0, 30, 0);
  bg.addColorStop(0, '#9aa7c7');
  bg.addColorStop(0.45, '#ffffff');
  bg.addColorStop(1, '#8794b8');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(0, -122);
  ctx.bezierCurveTo(30, -84, 32, -20, 29, 42);
  ctx.lineTo(-29, 42);
  ctx.bezierCurveTo(-32, -20, -30, -84, 0, -122);
  ctx.closePath();
  ctx.fill();
  // nose
  ctx.fillStyle = P.accent;
  ctx.beginPath();
  ctx.moveTo(0, -122);
  ctx.bezierCurveTo(14, -106, 22, -96, 25, -82);
  ctx.lineTo(-25, -82);
  ctx.bezierCurveTo(-22, -96, -14, -106, 0, -122);
  ctx.closePath();
  ctx.fill();
  // window / logo
  ctx.fillStyle = '#0a1c46';
  ctx.beginPath();
  ctx.arc(0, -52, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c7d3f2';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (P.logo) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, -6, 15, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#fff';
    ctx.fillRect(-15, -21, 30, 30);
    ctx.drawImage(P.logo, -15, -21, 30, 30);
    ctx.restore();
  }
  ctx.fillStyle = '#1a2547';
  ctx.fillRect(-14, 42, 28, 8);
  ctx.restore();
}

function puffs(ctx: CanvasRenderingContext2D, cx: number, y: number, w: number, p: number, n: number, color = '255,236,214') {
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1;
    const k = clamp(p * 1.4 - rand(i + 300) * 0.3);
    const x = cx + side * (rand(i + 310) * w * 0.4 + k * w * 0.35);
    const r = (0.018 + rand(i + 320) * 0.03) * w * (0.4 + k * 1.1);
    ctx.fillStyle = `rgba(${color},${0.5 * (1 - k * 0.6)})`;
    ctx.beginPath();
    ctx.arc(x, y - rand(i + 330) * w * 0.05 * k, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function sparks(ctx: CanvasRenderingContext2D, x: number, y: number, p: number, scale: number, n = 36) {
  for (let i = 0; i < n; i++) {
    const a = rand(i + 400) * Math.PI * 2;
    const sp = (0.4 + rand(i + 410)) * scale;
    const px = x + Math.cos(a) * sp * p;
    const py = y - Math.abs(Math.sin(a)) * sp * p + p * p * scale * 0.35;
    ctx.fillStyle = `rgba(255,${170 + Math.floor(rand(i) * 60)},70,${1 - p})`;
    ctx.beginPath();
    ctx.arc(px, py, 1.5 + rand(i + 420) * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

/* ------------------------------------------------------------------ scenes */

type SceneArgs = { ctx: CanvasRenderingContext2D; w: number; h: number; p: number; t: number; P: VideoParams; s: number };

const SCENE_DRAW: Record<SceneId, (a: SceneArgs) => void> = {
  intro({ ctx, w, h, p, t }) {
    space(ctx, w, h, t);
    const z = 1 + p * 0.1;
    moon(ctx, w * 0.66, h * (0.34 - p * 0.04), Math.min(w, h) * 0.2 * z);
    ground(ctx, w, h, h * 0.78);
  },

  reveal({ ctx, w, h, p, t, P, s }) {
    space(ctx, w, h, t);
    const cx = w / 2;
    const cy = h * 0.47;
    const R = Math.min(w, h) * 0.3 * (0.8 + 0.2 * easeOut(p * 1.6));
    // electric ring
    ctx.save();
    ctx.lineWidth = 4 * s;
    ctx.strokeStyle = P.primary;
    ctx.shadowColor = P.primary;
    ctx.shadowBlur = 24 * s;
    ctx.globalAlpha = clamp(p * 3);
    ctx.beginPath();
    const seg = 90;
    const arc = Math.PI * 1.55;
    const start = -Math.PI / 2 - arc / 2 + Math.sin(t) * 0.05;
    for (let i = 0; i <= seg; i++) {
      const a = start + (i / seg) * arc;
      const jit = (rand(i + Math.floor(t * 14) * 7) - 0.5) * 9 * s;
      const x = cx + Math.cos(a) * (R + jit);
      const y = cy + Math.sin(a) * (R + jit) * 1.15;
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
    // floor glow
    const fg = ctx.createRadialGradient(cx, h * 0.82, 0, cx, h * 0.82, w * 0.4);
    fg.addColorStop(0, rgba(P.primary, 0.4));
    fg.addColorStop(1, rgba(P.primary, 0));
    ctx.fillStyle = fg;
    ctx.fillRect(0, h * 0.6, w, h * 0.4);
    const rise = easeOut(p * 1.5);
    const canH = Math.min(h * 0.5, w * 0.55 / Math.max(0.3, P.canAspect)) * (0.85 + 0.15 * rise);
    drawCan(ctx, P, cx, h * 0.78 + (1 - rise) * h * 0.08 + Math.sin(t * 2) * 4 * s, canH);
    // sparkles
    for (let i = 0; i < 26; i++) {
      const a = rand(i + 500) * Math.PI * 2;
      const rr = R * (0.7 + rand(i + 510) * 0.7);
      const tw = 0.5 + 0.5 * Math.sin(t * 3 + i);
      ctx.fillStyle = `rgba(255,255,255,${0.5 * tw})`;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 1.1, 1.2 + rand(i) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  launch({ ctx, w, h, p, t, P, s }) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#01030c');
    g.addColorStop(0.7, '#0a1840');
    g.addColorStop(1, '#2a1b2c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    stars(ctx, w, h, t, 110);
    moon(ctx, w * 0.7, h * 0.22, Math.min(w, h) * 0.12);
    // pad & tower
    ctx.fillStyle = '#10142a';
    ctx.fillRect(0, h * 0.9, w, h * 0.1);
    ctx.strokeStyle = 'rgba(180,170,150,0.45)';
    ctx.lineWidth = 3 * s;
    for (const dx of [-0.2, 0.2]) {
      ctx.beginPath();
      ctx.moveTo(w / 2 + dx * w, h * 0.9);
      ctx.lineTo(w / 2 + dx * w, h * 0.55);
      ctx.stroke();
    }
    const y = h * 0.84 - easeIn(p) * h * 0.95;
    // exhaust glow
    const fg = ctx.createRadialGradient(w / 2, h * 0.9, 0, w / 2, h * 0.9, w * 0.5);
    fg.addColorStop(0, `rgba(255,170,80,${0.55 * (1 - p * 0.6)})`);
    fg.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = fg;
    ctx.fillRect(0, h * 0.5, w, h * 0.5);
    puffs(ctx, w / 2, h * 0.92, w, p, 18);
    rocket(ctx, P, w / 2, y, Math.min(w, h) / 420, t, 1);
  },

  flight({ ctx, w, h, p, t, P, s }) {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.7);
    g.addColorStop(0, '#0b1f55');
    g.addColorStop(1, '#01030c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    const R = Math.hypot(w, h) / 2;
    for (let i = 0; i < 110; i++) {
      const a = rand(i + 600) * Math.PI * 2;
      const k = (p * 1.6 + rand(i + 610)) % 1;
      const r0 = k * k * R;
      const r1 = r0 + (0.04 + k * 0.18) * R;
      ctx.strokeStyle = `rgba(${i % 3 ? '190,215,255' : '255,255,255'},${0.15 + k * 0.7})`;
      ctx.lineWidth = (0.6 + k * 2) * s;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();
    }
    const canH = Math.min(h * 0.42, w * 0.5 / Math.max(0.3, P.canAspect));
    ctx.save();
    ctx.translate(cx, cy + Math.sin(t * 2.2) * 8 * s);
    drawCan(ctx, P, 0, canH / 2, canH, Math.sin(t * 1.3) * 0.18 + (p - 0.5) * 0.3);
    ctx.restore();
    // glow behind can
    const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, canH);
    cg.addColorStop(0, rgba(P.primary, 0.25));
    cg.addColorStop(1, rgba(P.primary, 0));
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = cg;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  },

  landing({ ctx, w, h, p, t, P, s }) {
    space(ctx, w, h, t);
    moon(ctx, w * 0.72, h * 0.22, Math.min(w, h) * 0.13);
    const gTop = h * 0.74;
    ground(ctx, w, h, gTop);
    const canH = Math.min(h * 0.3, w * 0.4 / Math.max(0.3, P.canAspect));
    const hit = 0.55;
    const base = gTop + h * 0.1;
    const y = p < hit ? -canH + easeIn(p / hit) * (base + canH) : base - Math.sin(clamp((p - hit) / 0.2) * Math.PI) * 6 * s;
    if (p < hit) {
      // blue thruster trail
      const tg = ctx.createLinearGradient(0, y - canH * 2, 0, y - canH);
      tg.addColorStop(0, 'rgba(120,180,255,0)');
      tg.addColorStop(1, 'rgba(120,180,255,0.55)');
      ctx.fillStyle = tg;
      ctx.fillRect(w / 2 - 6 * s, y - canH * 2, 12 * s, canH);
    }
    if (p >= hit) {
      const k = (p - hit) / (1 - hit);
      puffs(ctx, w / 2, base, w * 0.9, k, 16, '170,176,196');
      sparks(ctx, w / 2, base - canH * 0.1, k, Math.min(w, h) * 0.5);
    }
    drawCan(ctx, P, w / 2, y, canH);
  },

  title({ ctx, w, h, p, t, P, s }) {
    space(ctx, w, h, t);
    moon(ctx, w * 0.78, h * 0.2, Math.min(w, h) * 0.11);
    ground(ctx, w, h, h * 0.84);
    const a = easeOut(p * 2.2);
    const portrait = h > w;
    // logo
    const logoSize = Math.min(w, h) * (portrait ? 0.2 : 0.22);
    const logoY = { top: h * 0.1, center: h * 0.3, bottom: h * 0.62 }[P.logoPosition];
    // headline
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    const fs = Math.min(w * 0.085, h * 0.075) * (portrait ? 1.05 : 1);
    ctx.font = `800 ${fs}px Inter, system-ui, sans-serif`;
    const lines = wrap(ctx, P.headline.toUpperCase(), w * 0.84);
    const headTop = P.logoPosition === 'top' ? logoY + logoSize + h * 0.07 : P.logoPosition === 'center' ? logoY + logoSize + h * 0.06 : h * 0.2;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(0, (1 - a) * 18 * s);
    if (P.logo) {
      const lg = ctx.createRadialGradient(w / 2, logoY + logoSize / 2, 0, w / 2, logoY + logoSize / 2, logoSize);
      lg.addColorStop(0, rgba(P.accent, 0.35));
      lg.addColorStop(1, rgba(P.accent, 0));
      ctx.fillStyle = lg;
      ctx.fillRect(0, logoY - logoSize / 2, w, logoSize * 2);
      ctx.save();
      ctx.beginPath();
      ctx.arc(w / 2, logoY + logoSize / 2, logoSize / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.96)';
      ctx.fillRect(w / 2 - logoSize / 2, logoY, logoSize, logoSize);
      ctx.drawImage(P.logo, w / 2 - logoSize / 2, logoY, logoSize, logoSize);
      ctx.restore();
    } else {
      ctx.fillStyle = '#fff';
      ctx.font = `800 ${fs * 0.8}px Inter, system-ui, sans-serif`;
      ctx.fillText(P.brandName.toUpperCase(), w / 2, logoY + logoSize * 0.6);
      ctx.font = `800 ${fs}px Inter, system-ui, sans-serif`;
    }
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = rgba(P.primary, 0.8);
    ctx.shadowBlur = 18 * s;
    lines.forEach((l, i) => ctx.fillText(l, w / 2, headTop + fs + i * fs * 1.15));
    ctx.shadowBlur = 0;
    const ty = headTop + fs + lines.length * fs * 1.15 + fs * 0.45;
    ctx.fillStyle = 'rgba(214,226,255,0.92)';
    const tfs = Math.max(13 * s, fs * 0.36);
    ctx.font = `500 ${tfs}px Inter, system-ui, sans-serif`;
    wrap(ctx, P.tagline, w * 0.8).forEach((l, i) => ctx.fillText(l, w / 2, ty + i * tfs * 1.35));
    ctx.restore();
    const canH = Math.min(h * 0.22, w * 0.28 / Math.max(0.3, P.canAspect));
    drawCan(ctx, P, w / 2, h * 0.95, canH);
  },
};

/** Draws one frame of the video at time `t` seconds */
export function drawFrame(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, P: VideoParams) {
  const tl = timeline(P.template, P.hidden, P.duration);
  const time = clamp(t, 0, tl.total - 0.001);
  const sc = tl.scenes.find((s) => time >= s.start && time < s.start + s.dur) ?? tl.scenes[tl.scenes.length - 1];
  const p = clamp((time - sc.start) / sc.dur);
  const s = Math.min(w, h) / 720;
  ctx.save();
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.shadowBlur = 0;
  SCENE_DRAW[sc.id]({ ctx, w, h, p, t: time, P, s });
  // fade in from black at each scene change (and out at the very end)
  const local = time - sc.start;
  const fadeIn = sc.start > 0 ? clamp(1 - local / 0.3) : clamp(1 - local / 0.5);
  const fadeOut = clamp((time - (tl.total - 0.5)) / 0.5);
  const black = Math.max(fadeIn, fadeOut);
  if (black > 0) {
    ctx.fillStyle = `rgba(0,0,0,${black})`;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ can artwork */

export const CAN_COLORS: { name: string; hex: string }[] = [
  { name: 'Red', hex: '#d71920' },
  { name: 'Blue', hex: '#2f6bff' },
  { name: 'Green', hex: '#18a957' },
  { name: 'Purple', hex: '#7b3fe4' },
  { name: 'Silver', hex: '#b8c0cc' },
  { name: 'Black', hex: '#15181f' },
];

const CAN_SIZE: Record<CanArt['template'], [number, number]> = { classic: [200, 360], tall: [180, 410], slim: [150, 400] };
export const CAN_TEMPLATES: { id: CanArt['template']; name: string }[] = [
  { id: 'classic', name: 'Classic 355 ml' },
  { id: 'tall', name: 'Tall 473 ml' },
  { id: 'slim', name: 'Slim 250 ml' },
];

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c] as string);

/** SVG markup of the drawn can template. `logoData` must be a data URL (an SVG image cannot load other files). */
export function canSvg(d: CanArt, logoData: string | null) {
  const [W, H] = CAN_SIZE[d.template];
  const c = d.color;
  const dark = mix(c, '#000000', 0.5);
  const light = mix(c, '#ffffff', 0.38);
  const stops =
    d.finish === 'metallic'
      ? [[0, dark], [0.12, light], [0.28, c], [0.5, mix(c, '#ffffff', 0.18)], [0.7, c], [0.88, light], [1, dark]]
      : d.finish === 'matte'
        ? [[0, mix(c, '#000000', 0.25)], [0.5, c], [1, mix(c, '#000000', 0.3)]]
        : [[0, dark], [0.18, c], [0.32, light], [0.5, c], [0.85, mix(c, '#000000', 0.2)], [1, dark]];
  const txt = isLight(c) ? '#10131c' : '#ffffff';
  const bodyX = 14;
  const bodyW = W - 28;
  const centerY = { top: H * 0.34, center: H * 0.52, bottom: H * 0.72 }[d.namePlacement];
  const logoS = Math.min(bodyW * 0.55, 74);
  const name = d.brandName.trim();
  const fs = Math.max(10, Math.min(26, (bodyW - 16) / Math.max(4, name.length * 0.62)));
  let y = centerY;
  const parts: string[] = [];
  const both = d.showLogo && !!logoData && d.showName && !!name;
  if (d.showLogo && logoData) {
    const ly = both ? centerY - logoS / 2 - fs * 0.5 : centerY - logoS / 2;
    parts.push(`<circle cx="${W / 2}" cy="${ly + logoS / 2}" r="${logoS / 2 + 3}" fill="rgba(255,255,255,0.92)"/><clipPath id="lc"><circle cx="${W / 2}" cy="${ly + logoS / 2}" r="${logoS / 2}"/></clipPath><image href="${logoData}" x="${W / 2 - logoS / 2}" y="${ly}" width="${logoS}" height="${logoS}" clip-path="url(#lc)" preserveAspectRatio="xMidYMid slice"/>`);
    y = ly + logoS + fs * 1.2;
  }
  if (d.tagline?.trim()) {
    const tg = d.tagline.trim();
    const tfs = Math.max(6, Math.min(11, (bodyW - 14) / Math.max(8, tg.length * 0.55)));
    parts.push(`<text x="${W / 2}" y="${Math.min(H - 56, centerY + logoS / 2 + fs * 1.6 + 16)}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="600" font-size="${tfs}" fill="${txt}" opacity="0.85">${esc(tg)}</text>`);
  }
  if (d.showName && name) parts.push(`<text x="${W / 2}" y="${both ? y : centerY + fs * 0.35}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="800" font-style="italic" font-size="${fs}" fill="${txt}" stroke="${isLight(c) ? 'none' : 'rgba(0,0,0,0.25)'}" stroke-width="0.6">${esc(name.toUpperCase())}</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W * 2}" height="${H * 2}" viewBox="0 0 ${W} ${H}">
<defs><linearGradient id="b" x1="0" x2="1" y1="0" y2="0">${stops.map(([o, col]) => `<stop offset="${o}" stop-color="${col}"/>`).join('')}</linearGradient>
<linearGradient id="r" x1="0" x2="1"><stop offset="0" stop-color="#7d8696"/><stop offset="0.4" stop-color="#f4f6fa"/><stop offset="1" stop-color="#7d8696"/></linearGradient></defs>
<rect x="${bodyX}" y="38" width="${bodyW}" height="${H - 72}" rx="14" fill="url(#b)"/>
<path d="M${bodyX} 52 Q${bodyX} 30 ${W / 2} 26 Q${W - bodyX} 30 ${W - bodyX} 52 Z" fill="url(#b)"/>
<ellipse cx="${W / 2}" cy="28" rx="${bodyW / 2 - 14}" ry="7" fill="url(#r)"/>
<ellipse cx="${W / 2}" cy="27" rx="${bodyW / 2 - 22}" ry="4" fill="#3a4152"/>
<rect x="${bodyX}" y="${H - 44}" width="${bodyW}" height="12" fill="url(#r)" opacity="0.9"/>
<rect x="${bodyX + 12}" y="48" width="9" height="${H - 110}" rx="4.5" fill="#fff" opacity="${d.finish === 'matte' ? 0.05 : 0.2}"/>
${parts.join('')}
</svg>`;
}

async function toDataUrl(src: string): Promise<string> {
  if (src.startsWith('data:')) return src;
  const res = await fetch(src);
  const blob = await res.blob();
  return await new Promise((ok, fail) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = () => fail(new Error('read failed'));
    r.readAsDataURL(blob);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, fail) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => fail(new Error('image failed to load'));
    img.src = src;
  });
}

export type CanSource = { image: CanvasImageSource; aspect: number };

/** The can as an image: the drawn template, or the product photo with the colour applied as a tint */
export async function buildCan(d: CanArt, logoSrc: string | null, productSrc: string | null): Promise<CanSource> {
  if (d.usePhoto && productSrc) {
    const img = await loadImage(await toDataUrl(productSrc));
    const cv = document.createElement('canvas');
    cv.width = img.naturalWidth;
    cv.height = img.naturalHeight;
    const cx = cv.getContext('2d')!;
    cx.drawImage(img, 0, 0);
    cx.globalCompositeOperation = 'source-atop';
    cx.fillStyle = rgba(d.color, 0.42);
    cx.fillRect(0, 0, cv.width, cv.height);
    return { image: cv, aspect: cv.width / cv.height };
  }
  const logoData = logoSrc ? await toDataUrl(logoSrc).catch(() => null) : null;
  const svg = canSvg(d, logoData);
  const img = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
  const [W, H] = CAN_SIZE[d.template];
  return { image: img, aspect: W / H };
}

export async function buildLogo(src: string | null): Promise<HTMLImageElement | null> {
  if (!src) return null;
  try {
    return await loadImage(await toDataUrl(src));
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ recording */

export function pickMime() {
  if (typeof MediaRecorder === 'undefined') return null;
  const list = ['video/mp4;codecs=avc1.42E01E', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  const found = list.find((m) => MediaRecorder.isTypeSupported(m));
  return found ? { mime: found, ext: found.startsWith('video/mp4') ? 'mp4' : 'webm' } : null;
}

export type RenderedVideo = { blob: Blob; url: string; ext: string; duration: number; ratio: RatioId };

/** Records the video in real time at the ratio's resolution. Keep the tab visible while it runs. */
export function recordVideo(P: VideoParams, ratio: RatioId, onProgress: (p: number) => void, signal?: AbortSignal): Promise<RenderedVideo> {
  return new Promise((resolve, reject) => {
    const fmt = pickMime();
    if (!fmt || !HTMLCanvasElement.prototype.captureStream) return reject(new Error('This browser cannot record video. Use a current version of Chrome, Edge or Firefox.'));
    const { w, h } = RATIOS[ratio];
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return reject(new Error('Canvas is not available.'));
    const total = timeline(P.template, P.hidden, P.duration).total;
    const stream = canvas.captureStream(30);
    const rec = new MediaRecorder(stream, { mimeType: fmt.mime, videoBitsPerSecond: 5_000_000 });
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onerror = () => reject(new Error('Recording failed.'));
    rec.onstop = () => {
      stream.getTracks().forEach((tr) => tr.stop());
      if (signal?.aborted) return reject(new DOMException('Cancelled', 'AbortError'));
      const blob = new Blob(chunks, { type: fmt.mime.split(';')[0] });
      resolve({ blob, url: URL.createObjectURL(blob), ext: fmt.ext, duration: total, ratio });
    };
    drawFrame(ctx, w, h, 0, P);
    rec.start(200);
    const t0 = performance.now();
    const tick = () => {
      if (signal?.aborted) return rec.state !== 'inactive' && rec.stop();
      const t = (performance.now() - t0) / 1000;
      drawFrame(ctx, w, h, Math.min(t, total), P);
      onProgress(clamp(t / total));
      if (t >= total) {
        // hold the last frame briefly so the recorder flushes it
        window.setTimeout(() => rec.state !== 'inactive' && rec.stop(), 150);
        return;
      }
      window.setTimeout(tick, 1000 / 30);
    };
    tick();
  });
}
