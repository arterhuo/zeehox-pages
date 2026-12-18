// ZeehoX HUD theme renderers — a faithful JS/Canvas port of the ArkTS
// HudRenderer in harmony-shell/.../cast/HudRenderer.ets. The drawing logic is
// kept 1:1 so this web preview matches what the app streams to the dashboard.
// These meters are self-drawn by the app after ZEEWHO themes; they are not the
// dashboard's official themes. Values the app does not have are drawn as "--".

export const HUD_STYLES = ['classic', 'sport', 'minimal', 'lexus', 'ktm', 'rush'];

export const HUD_NAMES = {
  classic: { zh: '赛博运动', en: 'Cyber Sport' },
  sport: { zh: '竞速仪表', en: 'Moto Sport' },
  minimal: { zh: '极简日间', en: 'Daylight Clean' },
  lexus: { zh: '雷克萨斯 F', en: 'Lexus F Sport' },
  ktm: { zh: 'KTM 橙带', en: 'KTM Tape' },
  rush: { zh: '极速光轨', en: 'Light Rush' },
};

const MAX_SPEED = 120;
const SPEED_MARKS = [0, 20, 40, 60, 80, 100, 120];

function defaultPalette() {
  return {
    background: '#0A0E12',
    track: '#17333B',
    accent: '#2BE6E6',
    accent2: '#1FAFB5',
    alert: '#FF5A3C',
    primary: '#FFFFFF',
    secondary: '#8EA0A9',
  };
}

export function palette(style) {
  const p = defaultPalette();
  if (style === 'sport') {
    p.background = '#060608';
    p.track = '#1E2A22';
    p.accent = '#37D83B';
    p.accent2 = '#FF9F2E';
    p.alert = '#FF3B3B';
    p.primary = '#FFFFFF';
    p.secondary = '#9AA3AB';
  } else if (style === 'minimal') {
    p.background = '#EEF1F5';
    p.track = '#D2DAE4';
    p.accent = '#0A59F7';
    p.accent2 = '#0A59F7';
    p.alert = '#E8683C';
    p.primary = '#10131A';
    p.secondary = '#5C6773';
  } else if (style === 'lexus') {
    p.background = '#07080B';
    p.track = '#2A2D33';
    p.accent = '#F2F3F5';
    p.accent2 = '#9AA0A8';
    p.alert = '#FF2D2D';
    p.primary = '#FFFFFF';
    p.secondary = '#9298A2';
  } else if (style === 'ktm') {
    p.background = '#050506';
    p.track = '#17191D';
    p.accent = '#FF5A00';
    p.accent2 = '#B83A00';
    p.alert = '#FF5A00';
    p.primary = '#FFFFFF';
    p.secondary = '#8A8F98';
  } else if (style === 'rush') {
    p.background = '#020308';
    p.track = '#2A1208';
    p.accent = '#FF7A2A';
    p.accent2 = '#7A5CFF';
    p.alert = '#FF4A42';
    p.primary = '#F7FFE9';
    p.secondary = '#D0D6E4';
  }
  return p;
}

function clock(now) {
  return String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
}

function speedText(d) {
  return d.speedKmh === null ? '--' : String(Math.round(d.speedKmh));
}

function socText(d) {
  return d.soc === null ? '--%' : Math.round(d.soc) + '%';
}

function rangeText(d) {
  return d.rangeKm === null ? '-- km' : Math.round(d.rangeKm) + ' km';
}

function speedRatio(d) {
  return d.speedKmh === null ? 0 : Math.max(0, Math.min(1, d.speedKmh / MAX_SPEED));
}

// Canvas backing store is a fixed 1024x480 so unit() == 1 and the ArkTS
// constants translate unchanged. The page scales the element with CSS.
export const REF_W = 1024;
export const REF_H = 480;

function makeRenderer(style, ctx, w, h) {
  const unit = Math.min(w / 1024, h / 480);
  const font = (size, bold) => (bold ? 'bold ' : '') + Math.round(size * unit) + 'px sans-serif';
  return { style, ctx, w, h, unit, font };
}

export function render(style, ctx, w, h, data, now) {
  const p = palette(style);
  ctx.fillStyle = p.background;
  ctx.fillRect(0, 0, w, h);
  const r = makeRenderer(style, ctx, w, h);
  if (style === 'sport') drawSport(r, data, now, p);
  else if (style === 'minimal') drawMinimal(r, data, now, p);
  else if (style === 'lexus') drawLexus(r, data, now, p);
  else if (style === 'ktm') drawKtm(r, data, now, p);
  else if (style === 'rush') drawRush(r, data, now, p);
  else drawClassic(r, data, now, p);
}

function drawClassic(r, data, now, p) {
  const { ctx, w, h, unit, font } = r;
  const cx = w * 0.42;
  const cy = h * 0.56;
  const radius = Math.min(w * 0.30, h * 0.42);
  const start = Math.PI * 0.75;
  const sweep = Math.PI * 1.5;
  const ratio = speedRatio(data);
  const ticks = 44;
  for (let i = 0; i < ticks; i++) {
    const t = i / (ticks - 1);
    const ang = start + sweep * t;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    const major = i % 5 === 0;
    const r2 = radius - (major ? 24 : 15) * unit;
    ctx.beginPath();
    ctx.lineWidth = (major ? 5 : 3) * unit;
    ctx.strokeStyle = data.speedKmh !== null && t <= ratio ? (t > 0.84 ? p.alert : p.accent) : p.track;
    ctx.moveTo(cx + cos * r2, cy + sin * r2);
    ctx.lineTo(cx + cos * radius, cy + sin * radius);
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = p.primary;
  ctx.font = font(150, true);
  ctx.fillText(speedText(data), cx, cy - 6 * unit);
  ctx.fillStyle = p.secondary;
  ctx.font = font(24, false);
  ctx.fillText('KM / H', cx, cy + radius * 0.5);
  if (data.speedSource.length > 0) {
    ctx.font = font(18, false);
    ctx.fillText(data.speedSource, cx, cy + radius * 0.72);
  }

  const lx = w * 0.14;
  const ly = h * 0.44;
  const lr = Math.min(w * 0.085, h * 0.16);
  ctx.lineCap = 'round';
  ctx.lineWidth = 9 * unit;
  ctx.strokeStyle = p.track;
  ctx.beginPath();
  ctx.arc(lx, ly, lr, start, start + sweep);
  ctx.stroke();
  if (data.soc !== null) {
    ctx.strokeStyle = data.soc <= 20 ? p.alert : p.accent;
    ctx.beginPath();
    ctx.arc(lx, ly, lr, start, start + sweep * Math.max(0, Math.min(1, data.soc / 100)));
    ctx.stroke();
  }
  ctx.fillStyle = p.primary;
  ctx.font = font(30, true);
  ctx.fillText(socText(data), lx, ly);
  ctx.fillStyle = p.secondary;
  ctx.font = font(16, false);
  ctx.fillText('SOC', lx, ly + lr + 20 * unit);

  const rx = w * 0.80;
  ctx.textAlign = 'left';
  ctx.fillStyle = p.primary;
  ctx.font = font(40, true);
  ctx.fillText(clock(now), rx, h * 0.30);
  ctx.fillStyle = p.secondary;
  ctx.font = font(18, false);
  ctx.fillText('RANGE', rx, h * 0.58);
  ctx.fillStyle = p.primary;
  ctx.font = font(32, true);
  ctx.fillText(rangeText(data), rx, h * 0.66);
  if (data.vehicleName.length > 0) {
    ctx.fillStyle = p.secondary;
    ctx.font = font(18, false);
    ctx.fillText(data.vehicleName.substring(0, 20), rx, h * 0.80);
  }
}

function drawSport(r, data, now, p) {
  const { ctx, w, h, unit, font } = r;
  const ratio = speedRatio(data);

  const segs = 12;
  const bx = w * 0.06;
  const bw = w * 0.05;
  const gap = 5 * unit;
  const baseY = h * 0.70;
  const colH = h * 0.56;
  const segH = (colH - gap * (segs - 1)) / segs;
  const lit = data.soc === null ? 0 : Math.round(Math.max(0, Math.min(1, data.soc / 100)) * segs);
  for (let i = 0; i < segs; i++) {
    const y = baseY - i * (segH + gap) - segH;
    ctx.fillStyle = i < lit ? (i >= segs * 0.75 ? p.accent2 : p.accent) : p.track;
    ctx.fillRect(bx, y, bw, segH);
  }
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = p.secondary;
  ctx.font = font(18, false);
  ctx.fillText('SOC ' + socText(data), bx, baseY + 24 * unit);

  ctx.fillStyle = p.primary;
  ctx.font = font(205, true);
  ctx.fillText(speedText(data), w * 0.20, h * 0.54);
  ctx.fillStyle = p.secondary;
  ctx.font = font(28, false);
  ctx.fillText(data.speedSource.length > 0 ? 'km/h · ' + data.speedSource : 'km/h', w * 0.21, h * 0.64);

  const sx = w * 0.14;
  const sw = w * 0.80;
  const sy = h * 0.80;
  const sh = 16 * unit;
  const grad = ctx.createLinearGradient(sx, 0, sx + sw, 0);
  grad.addColorStop(0, '#2E6BFF');
  grad.addColorStop(0.5, '#27C7E6');
  grad.addColorStop(0.78, '#F2A02A');
  grad.addColorStop(1, '#FF3B3B');
  ctx.fillStyle = grad;
  ctx.fillRect(sx, sy, sw, sh);
  if (data.speedKmh !== null) {
    const mx = sx + sw * ratio;
    ctx.fillStyle = p.primary;
    ctx.fillRect(mx - 2 * unit, sy - 7 * unit, 4 * unit, sh + 14 * unit);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = p.secondary;
  ctx.font = font(15, false);
  for (let i = 0; i < SPEED_MARKS.length; i++) {
    const v = SPEED_MARKS[i];
    ctx.fillText(String(v), sx + sw * (v / MAX_SPEED), sy - 10 * unit);
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = p.primary;
  ctx.font = font(30, true);
  ctx.fillText(clock(now), w * 0.94, h * 0.18);
  ctx.fillStyle = p.secondary;
  ctx.font = font(20, false);
  ctx.fillText('RANGE ' + rangeText(data), w * 0.94, h * 0.27);
}

function drawMinimal(r, data, now, p) {
  const { ctx, w, h, unit, font } = r;
  const ratio = speedRatio(data);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = p.secondary;
  ctx.font = font(18, false);
  ctx.fillText(clock(now), w * 0.5, h * 0.14);

  ctx.fillStyle = p.primary;
  ctx.font = font(200, true);
  ctx.fillText(speedText(data), w * 0.5, h * 0.44);
  ctx.fillStyle = p.secondary;
  ctx.font = font(26, false);
  ctx.fillText(data.speedSource.length > 0 ? 'KM / H · ' + data.speedSource : 'KM / H', w * 0.5, h * 0.62);

  const bx = w * 0.22;
  const bw = w * 0.56;
  const by = h * 0.74;
  const bh = 12 * unit;
  ctx.fillStyle = p.track;
  ctx.fillRect(bx, by, bw, bh);
  if (data.speedKmh !== null) {
    ctx.fillStyle = p.accent;
    ctx.fillRect(bx, by, bw * ratio, bh);
  }
  ctx.fillStyle = p.secondary;
  ctx.font = font(14, false);
  ctx.textAlign = 'left';
  ctx.fillText('0', bx, by + 24 * unit);
  ctx.textAlign = 'right';
  ctx.fillText(String(MAX_SPEED), bx + bw, by + 24 * unit);

  ctx.textAlign = 'left';
  ctx.fillStyle = p.secondary;
  ctx.font = font(18, false);
  ctx.fillText('RANGE', w * 0.08, h * 0.34);
  ctx.fillStyle = p.primary;
  ctx.font = font(40, true);
  ctx.fillText(rangeText(data), w * 0.08, h * 0.45);

  ctx.textAlign = 'right';
  ctx.fillStyle = p.secondary;
  ctx.font = font(18, false);
  ctx.fillText('SOC', w * 0.92, h * 0.34);
  ctx.fillStyle = data.soc !== null && data.soc <= 20 ? p.alert : p.primary;
  ctx.font = font(40, true);
  ctx.fillText(socText(data), w * 0.92, h * 0.45);
}

function header(r, data, now, p, y) {
  const { ctx, w, font } = r;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = p.secondary;
  ctx.font = font(18, false);
  ctx.textAlign = 'left';
  if (data.vehicleName.length > 0) {
    ctx.fillText(data.vehicleName.substring(0, 20), w * 0.03, y);
  }
  ctx.textAlign = 'right';
  ctx.fillText(socText(data), w * 0.97, y);
  ctx.textAlign = 'center';
  ctx.fillStyle = p.primary;
  ctx.font = font(24, true);
  ctx.fillText(clock(now), w * 0.5, y);
}

function drawLexus(r, data, now, p) {
  const { ctx, w, h, unit, font } = r;
  header(r, data, now, p, h * 0.05);
  const cx = w * 0.5;
  const cy = h * 0.54;
  const radius = h * 0.40;
  const start = Math.PI * 0.75;
  const sweep = Math.PI * 1.5;
  const ratio = speedRatio(data);

  ctx.lineCap = 'butt';
  ctx.lineWidth = 12 * unit;
  ctx.strokeStyle = p.accent2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 14 * unit, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3 * unit;
  ctx.strokeStyle = p.alert;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 4 * unit, start + sweep * 0.75, start + sweep);
  ctx.stroke();

  const marks = 60;
  for (let i = 0; i <= marks; i++) {
    const t = i / marks;
    const ang = start + sweep * t;
    const major = i % 10 === 0;
    const r2 = radius - (major ? 22 : 10) * unit;
    ctx.beginPath();
    ctx.lineWidth = (major ? 5 : 2) * unit;
    ctx.strokeStyle = t >= 0.75 ? p.alert : p.accent;
    ctx.moveTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
    ctx.lineTo(cx + Math.cos(ang) * radius, cy + Math.sin(ang) * radius);
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font(24, true);
  for (let i = 0; i < SPEED_MARKS.length; i++) {
    const v = SPEED_MARKS[i];
    const ang = start + sweep * (v / MAX_SPEED);
    ctx.fillStyle = v / MAX_SPEED >= 0.75 ? p.alert : p.primary;
    ctx.fillText(String(v), cx + Math.cos(ang) * radius * 0.74, cy + Math.sin(ang) * radius * 0.74);
  }

  ctx.fillStyle = '#0B0C10';
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.52, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3 * unit;
  ctx.strokeStyle = '#3A3D44';
  ctx.stroke();
  if (data.speedKmh !== null) {
    const ang = start + sweep * ratio;
    ctx.lineCap = 'round';
    ctx.lineWidth = 6 * unit;
    ctx.strokeStyle = p.alert;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * radius * 0.55, cy + Math.sin(ang) * radius * 0.55);
    ctx.lineTo(cx + Math.cos(ang) * radius * 0.96, cy + Math.sin(ang) * radius * 0.96);
    ctx.stroke();
  }
  ctx.fillStyle = p.alert;
  ctx.font = font(18, true);
  ctx.fillText('F SPORT', cx, cy - radius * 0.30);
  ctx.fillStyle = p.primary;
  ctx.font = font(118, true);
  ctx.fillText(speedText(data), cx, cy + 4 * unit);
  ctx.fillStyle = p.secondary;
  ctx.font = font(20, false);
  ctx.fillText(data.speedSource.length > 0 ? 'km/h · ' + data.speedSource : 'km/h', cx, cy + radius * 0.30);

  const segs = 14;
  const sx = w * 0.235;
  const segW = 26 * unit;
  const top = h * 0.22;
  const bottom = h * 0.84;
  const gap = 4 * unit;
  const segH = (bottom - top - gap * (segs - 1)) / segs;
  const lit = data.soc === null ? 0 : Math.round(Math.max(0, Math.min(1, data.soc / 100)) * segs);
  for (let i = 0; i < segs; i++) {
    const y = bottom - i * (segH + gap) - segH;
    ctx.fillStyle = i < lit ? (data.soc !== null && data.soc <= 20 ? p.alert : p.accent) : p.track;
    ctx.fillRect(sx, y, segW, segH);
  }
  ctx.fillStyle = p.secondary;
  ctx.font = font(16, true);
  ctx.fillText('F', sx + segW / 2, top - 16 * unit);
  ctx.fillStyle = p.alert;
  ctx.fillText('E', sx + segW / 2, bottom + 16 * unit);

  ctx.textAlign = 'right';
  ctx.fillStyle = p.secondary;
  ctx.font = font(18, false);
  ctx.fillText('RANGE', w * 0.20, h * 0.36);
  ctx.fillStyle = p.primary;
  ctx.font = font(46, true);
  ctx.fillText(rangeText(data), w * 0.20, h * 0.46);
  ctx.fillStyle = p.secondary;
  ctx.font = font(18, false);
  ctx.fillText('SOC', w * 0.20, h * 0.60);
  ctx.fillStyle = p.primary;
  ctx.font = font(40, true);
  ctx.fillText(socText(data), w * 0.20, h * 0.70);
}

function drawKtm(r, data, now, p) {
  const { ctx, w, h, unit, font } = r;
  header(r, data, now, p, h * 0.05);
  const ratio = speedRatio(data);

  const tx = w * 0.03;
  const tw = w * 0.74;
  const ty = h * 0.17;
  const th = h * 0.24;
  ctx.fillStyle = p.track;
  ctx.fillRect(tx, ty, tw, th);
  if (data.speedKmh !== null && ratio > 0) {
    const grad = ctx.createLinearGradient(tx, 0, tx + tw * ratio, 0);
    grad.addColorStop(0, p.accent2);
    grad.addColorStop(1, p.accent);
    ctx.fillStyle = grad;
    ctx.fillRect(tx, ty, tw * ratio, th);
    ctx.fillStyle = p.primary;
    ctx.fillRect(tx + tw * ratio - 2 * unit, ty - 4 * unit, 4 * unit, th + 8 * unit);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font(44, true);
  for (let n = 1; n <= 12; n++) {
    const x = tx + tw * (n * 10 / MAX_SPEED) - tw / (MAX_SPEED / 10) / 2;
    const filled = data.speedKmh !== null && n * 10 <= data.speedKmh;
    ctx.fillStyle = filled ? '#1A0A00' : (n >= 10 ? p.accent : p.primary);
    ctx.fillText(String(n), x, ty + th / 2);
    ctx.fillStyle = filled ? '#5A2000' : p.secondary;
    ctx.fillRect(x, ty, 2 * unit, 12 * unit);
    ctx.fillRect(x, ty + th - 12 * unit, 2 * unit, 12 * unit);
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = p.secondary;
  ctx.font = font(14, true);
  ctx.fillText('X 10 KM/H', tx + tw - 8 * unit, ty + th + 16 * unit);

  ctx.fillStyle = p.accent;
  ctx.font = font(96, true);
  ctx.fillText(socText(data), w * 0.97, h * 0.29);

  const cx = w * 0.03;
  const cy = h * 0.55;
  const cw = w * 0.40;
  const ch = h * 0.34;
  ctx.fillStyle = '#0D0E11';
  ctx.fillRect(cx, cy, cw, ch);
  ctx.fillStyle = p.accent;
  ctx.fillRect(cx, cy, cw, 3 * unit);
  ctx.textAlign = 'left';
  ctx.fillStyle = p.secondary;
  ctx.font = font(16, true);
  ctx.fillText('RANGE', cx + 16 * unit, cy + 26 * unit);
  ctx.fillStyle = p.primary;
  ctx.font = font(48, true);
  ctx.fillText(rangeText(data), cx + 16 * unit, cy + ch * 0.42);
  const bx = cx + 16 * unit;
  const bw = cw - 32 * unit;
  const by = cy + ch * 0.66;
  const bh = 22 * unit;
  ctx.fillStyle = '#2A2C31';
  ctx.fillRect(bx, by, bw, bh);
  if (data.soc !== null) {
    ctx.fillStyle = '#E4E8EF';
    ctx.fillRect(bx, by, bw * Math.max(0, Math.min(1, data.soc / 100)), bh);
  }

  const digits = data.speedKmh === null ? '--' : String(Math.min(999, Math.round(data.speedKmh)));
  const ghost = data.speedKmh === null ? '' : '000'.substring(0, Math.max(0, 3 - digits.length));
  const rx = w * 0.97;
  const ry = h * 0.76;
  ctx.textAlign = 'right';
  ctx.font = font(190, true);
  ctx.fillStyle = p.primary;
  ctx.fillText(digits, rx, ry);
  if (ghost.length > 0) {
    ctx.fillStyle = '#24262B';
    ctx.fillText(ghost, rx - ctx.measureText(digits).width, ry);
  }
  ctx.fillStyle = p.secondary;
  ctx.font = font(20, true);
  ctx.fillText(data.speedSource.length > 0 ? 'km/h · ' + data.speedSource : 'km/h', rx, h * 0.52);
}

function drawRush(r, data, now, p) {
  const { ctx, w, h, unit, font } = r;
  const ratio = speedRatio(data);

  const glow = ctx.createRadialGradient(w * 0.5, h * 1.05, 0, w * 0.5, h * 1.05, h * 0.95);
  glow.addColorStop(0, 'rgba(255,90,20,0.55)');
  glow.addColorStop(1, 'rgba(255,90,20,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = p.primary;
  ctx.font = font(26, true);
  ctx.fillText(clock(now), w * 0.03, h * 0.05);
  ctx.textAlign = 'right';
  ctx.fillText(socText(data), w * 0.97, h * 0.05);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = font(230, false);
  ctx.fillText(speedText(data), w * 0.04, h * 0.42);
  const speedWidth = ctx.measureText(speedText(data)).width;
  ctx.fillStyle = p.secondary;
  ctx.font = font(38, false);
  ctx.fillText(data.speedSource.length > 0 ? 'KMH · ' + data.speedSource : 'KMH', w * 0.05 + speedWidth, h * 0.42);

  const cols = 40;
  const rows = 4;
  const mx = w * 0.04;
  const mw = w * 0.92;
  const my = h * 0.52;
  const gap = 4 * unit;
  const cell = (mw - gap * (cols - 1)) / cols;
  const litCols = Math.round(ratio * cols);
  for (let rr = 0; rr < rows; rr++) {
    for (let c = 0; c < cols; c++) {
      const on = data.speedKmh !== null && c < litCols;
      ctx.fillStyle = on ? (rr % 2 === 0 ? p.accent : '#FFA35C') : p.track;
      ctx.fillRect(mx + c * (cell + gap), my + rr * (cell * 0.7 + gap), cell, cell * 0.7);
    }
  }

  const ry = my + rows * (cell * 0.7 + gap) + 14 * unit;
  const rh = 12 * unit;
  ctx.fillStyle = '#1A1030';
  ctx.fillRect(mx, ry, mw, rh);
  if (data.soc !== null) {
    ctx.fillStyle = p.accent2;
    ctx.fillRect(mx, ry, mw * Math.max(0, Math.min(1, data.soc / 100)), rh);
  }
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = p.primary;
  ctx.font = font(30, false);
  ctx.fillText('SOC ' + socText(data), mx, ry + rh + 30 * unit);

  const cardY = h * 0.86;
  const cardH = h * 0.12;
  ctx.fillStyle = 'rgba(10,10,14,0.72)';
  ctx.fillRect(mx, cardY, mw, cardH);
  ctx.fillStyle = p.secondary;
  ctx.font = font(16, false);
  ctx.fillText('RANGE', mx + 16 * unit, cardY + cardH * 0.3);
  ctx.fillStyle = p.primary;
  ctx.font = font(30, true);
  ctx.fillText(rangeText(data), mx + 16 * unit, cardY + cardH * 0.7);
  if (data.vehicleName.length > 0) {
    ctx.textAlign = 'right';
    ctx.fillStyle = p.secondary;
    ctx.font = font(18, false);
    ctx.fillText(data.vehicleName.substring(0, 20), mx + mw - 16 * unit, cardY + cardH * 0.5);
  }
}
