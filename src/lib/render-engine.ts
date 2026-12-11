/* eslint-disable @typescript-eslint/no-explicit-any */
// Procedural, per-pixel compositing engine that paints the bag's initials
// (embroidery, leather patch) straight onto the product photograph.
// Ported from the original configurator; the maths is intentionally left
// loosely typed (`any`/`Float32Array` buffers) since it is numeric canvas
// work, not domain logic — the typed catalogue and pricing live elsewhere.
'use client';

import { THREADS, LEATHERS, MARKS, lettersOf, fontOf, type Initials } from './catalog';

function hexRGB(h: string): [number, number, number] {
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

function rMask(w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d')!;
  x.fillStyle = '#fff';
  x.strokeStyle = '#fff';
  draw(x);
  const d = x.getImageData(0, 0, w, h).data;
  const a = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3] / 255;
  return a;
}
function rDist(al: Float32Array, w: number, h: number) {
  const N = w * h;
  const dt = new Float32Array(N);
  for (let i = 0; i < N; i++) dt[i] = al[i] > 0.5 ? 1e9 : 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!dt[i]) continue;
      let v = dt[i];
      if (x > 0) v = Math.min(v, dt[i - 1] + 1);
      if (y > 0) {
        v = Math.min(v, dt[i - w] + 1);
        if (x > 0) v = Math.min(v, dt[i - w - 1] + 1.414);
        if (x < w - 1) v = Math.min(v, dt[i - w + 1] + 1.414);
      }
      dt[i] = v;
    }
  for (let y = h - 1; y >= 0; y--)
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      if (!dt[i]) continue;
      let v = dt[i];
      if (x < w - 1) v = Math.min(v, dt[i + 1] + 1);
      if (y < h - 1) {
        v = Math.min(v, dt[i + w] + 1);
        if (x < w - 1) v = Math.min(v, dt[i + w + 1] + 1.414);
        if (x > 0) v = Math.min(v, dt[i + w - 1] + 1.414);
      }
      dt[i] = v;
    }
  return dt;
}
function rBlur(src: Float32Array, w: number, h: number, r: number) {
  let a = Float32Array.from(src);
  const b = new Float32Array(w * h);
  const R = Math.max(1, Math.round(r));
  const P = r < 0.75 ? 1 : 3;
  for (let pass = 0; pass < P; pass++) {
    for (let y = 0; y < h; y++) {
      let s = 0;
      for (let x = -R; x <= R; x++) s += a[y * w + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) {
        b[y * w + x] = s / (2 * R + 1);
        s += a[y * w + Math.min(w - 1, x + R + 1)] - a[y * w + Math.max(0, x - R)];
      }
    }
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let y = -R; y <= R; y++) s += b[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) {
        a[y * w + x] = s / (2 * R + 1);
        s += b[Math.min(h - 1, y + R + 1) * w + x] - b[Math.max(0, y - R) * w + x];
      }
    }
  }
  return a;
}
function rNoise(w: number, h: number, cell: number, seed: number) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const gw = Math.ceil(w / cell) + 2,
    gh = Math.ceil(h / cell) + 2;
  const g = new Float32Array(gw * gh);
  for (let i = 0; i < g.length; i++) g[i] = rnd();
  const o = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const fy = y / cell,
      iy = fy | 0,
      ty = fy - iy,
      sy = ty * ty * (3 - 2 * ty);
    for (let x = 0; x < w; x++) {
      const fx = x / cell,
        ix = fx | 0,
        tx = fx - ix,
        sx = tx * tx * (3 - 2 * tx),
        j = iy * gw + ix;
      const top = g[j] + (g[j + 1] - g[j]) * sx,
        bot = g[j + gw] + (g[j + gw + 1] - g[j + gw]) * sx;
      o[y * w + x] = top + (bot - top) * sy;
    }
  }
  return o;
}
const rL = (() => {
  const v = [-0.45, -0.6, 0.66];
  const l = Math.hypot(...v);
  return v.map((c) => c / l);
})();
const rHalf = (() => {
  const v = [rL[0], rL[1], rL[2] + 1];
  const l = Math.hypot(...v);
  return v.map((c) => c / l);
})();
function rText(o: any, W: number, H: number) {
  return rMask(W, H, (x) => {
    x.font = `${o.fw} ${o.size}px ${o.ff}`;
    if ('letterSpacing' in x) (x as any).letterSpacing = (o.ls || 0) + 'px';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(o.text, W / 2 + (o.tx || 0), H / 2 + (o.ty || 0) + o.size * 0.04);
  });
}
function rPut(ctx: CanvasRenderingContext2D, W: number, H: number, px: Uint8ClampedArray, cx: number, cy: number, rot: number, shadows: any[]) {
  const T = document.createElement('canvas');
  T.width = W;
  T.height = H;
  const t = T.getContext('2d')!;
  const im = t.createImageData(W, H);
  im.data.set(px);
  t.putImageData(im, 0, 0);
  for (const s of shadows) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot || 0);
    ctx.shadowColor = s[0];
    ctx.shadowBlur = s[1];
    ctx.shadowOffsetX = s[2];
    ctx.shadowOffsetY = s[3];
    ctx.drawImage(T, -W / 2, -H / 2);
    ctx.restore();
  }
}

/** Vegetable-tanned leather patch, saddle-stitched, initials debossed or hot-foil stamped. */
function leatherPatch(ctx: CanvasRenderingContext2D, o: any) {
  const pad = 18,
    W = Math.ceil(o.w + pad * 2),
    H = Math.ceil(o.h + pad * 2),
    N = W * H,
    r = o.r ?? 8,
    si = o.stitch ?? 9;
  const rr = (x: CanvasRenderingContext2D, ins: number) => {
    x.beginPath();
    (x as any).roundRect(pad + ins, pad + ins, o.w - 2 * ins, o.h - 2 * ins, Math.max(1.5, r - ins * 0.55));
  };
  const body = rMask(W, H, (x) => {
    rr(x, 0);
    x.fill();
  });
  const dt = rDist(body, W, H);
  const groove = si
    ? rBlur(
        rMask(W, H, (x) => {
          x.lineWidth = 2.6;
          rr(x, si);
          x.stroke();
        }),
        W,
        H,
        1
      )
    : null;
  const stM = si
    ? rMask(W, H, (x) => {
        x.lineWidth = 2.3;
        x.lineCap = 'round';
        x.setLineDash([5.2, 3.6]);
        rr(x, si);
        x.stroke();
      })
    : null;
  const sdt = si && stM ? rDist(stM, W, H) : null;
  const lm = o.text ? rBlur(rText(o, W, H), W, H, 0.6) : null;
  const g1 = rNoise(W, H, 1.8, 11),
    g2 = rNoise(W, H, 6, 23),
    g3 = rNoise(W, H, 34, 5),
    g4 = rNoise(W, H, 3.2, 41);
  const Hh = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    if (body[i] <= 0.02) continue;
    const d = Math.min(dt[i], 5.5) / 5.5;
    let h = Math.sqrt(Math.max(0, 1 - (1 - d) * (1 - d)));
    h += (g1[i] - 0.5) * 0.06 + (g4[i] - 0.5) * 0.05 + (g2[i] - 0.5) * 0.05;
    if (groove) h -= groove[i] * 0.3;
    if (stM && stM[i] > 0.4 && sdt) {
      const q = Math.min(sdt[i], 1.3) / 1.3;
      h += 0.16 + 0.22 * Math.sqrt(Math.max(0, 1 - (1 - q) * (1 - q)));
    }
    if (lm) h -= lm[i] * 0.6;
    Hh[i] = h;
  }
  const base = hexRGB(o.color),
    thr = hexRGB(o.thread),
    foil = o.mark === 'argent' ? [[252, 252, 250], [160, 160, 158]] : o.mark === 'dore' ? [[255, 236, 168], [184, 132, 44]] : null;
  const px = new Uint8ClampedArray(N * 4);
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x,
        A = body[i];
      if (A <= 0.02) continue;
      const k = 3.4,
        hx = (Hh[i + 1] - Hh[i - 1]) * k,
        hy = (Hh[i + W] - Hh[i - W]) * k,
        nl = Math.hypot(hx, hy, 1),
        nx = -hx / nl,
        ny = -hy / nl,
        nz = 1 / nl;
      const diff = Math.max(0, nx * rL[0] + ny * rL[1] + nz * rL[2]),
        sp = Math.max(0, nx * rHalf[0] + ny * rHalf[1] + nz * rHalf[2]);
      const mott = 1 + (g3[i] - 0.5) * 0.16 + (g2[i] - 0.5) * 0.06,
        edge = dt[i] < 2.6 ? 0.72 + (0.28 * dt[i]) / 2.6 : 1;
      let c = [base[0] * mott * edge, base[1] * mott * edge, base[2] * mott * edge],
        ks = 0.1,
        pw = 14;
      const isSt = stM && stM[i] > 0.4;
      if (isSt) {
        const t = 0.9 + (g1[i] - 0.5) * 0.2;
        c = [thr[0] * t, thr[1] * t, thr[2] * t];
        ks = 0.14;
        pw = 9;
      } else if (groove && groove[i] > 0.05) {
        const f = 1 - groove[i] * 0.25;
        c = c.map((v) => v * f);
      }
      let sh = 0.4 + 0.7 * diff;
      if (o.wrap) {
        const u = (x - pad) / o.w;
        sh *= 0.55 + 0.45 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, u)))), 0.6);
      }
      const lt = lm ? lm[i] : 0;
      if (lt > 0.02 && !isSt) {
        if (foil) {
          const g = Math.min(1, Math.max(0, 0.25 + 0.75 * diff + (g4[i] - 0.5) * 0.25));
          const fc = [0, 1, 2].map((j) => foil[1][j] + (foil[0][j] - foil[1][j]) * g);
          c = c.map((v, j) => v * (1 - lt) + (fc[j] * lt / Math.max(0.55, sh)) * 1.08);
          ks = ks + (0.7 - ks) * lt;
          pw = 26;
        } else {
          c = c.map((v) => v * (1 - 0.3 * lt));
        }
      }
      const glint = 255 * ks * Math.pow(sp, pw);
      px[i * 4] = c[0] * sh + glint;
      px[i * 4 + 1] = c[1] * sh + glint;
      px[i * 4 + 2] = c[2] * sh + glint;
      px[i * 4 + 3] = A * 255;
    }
  rPut(
    ctx,
    W,
    H,
    px,
    o.cx,
    o.cy,
    o.rot,
    o.shadows || [
      ['rgba(45,28,12,.26)', 12, 2, 5],
      ['rgba(30,18,8,.5)', 2, 0.6, 1.4],
    ]
  );
}

let fitSizeCanvas: CanvasRenderingContext2D | null = null;
function fitSize(text: string, ff: string, fw: number, size: number, ls: number, maxW: number) {
  if (!fitSizeCanvas) fitSizeCanvas = document.createElement('canvas').getContext('2d');
  const c = fitSizeCanvas!;
  c.font = `${fw} ${size}px ${ff}`;
  if ('letterSpacing' in c) (c as any).letterSpacing = (ls || 0) + 'px';
  const w = c.measureText(text).width;
  return w > maxW ? (size * maxW) / w : size;
}

/** Raised satin-stitch embroidery, computed per pixel (thread direction, relief and sheen). */
function embroider(cv: HTMLCanvasElement, o: any) {
  const ctx = cv.getContext('2d')!;
  if (!o.keep) ctx.clearRect(0, 0, cv.width, cv.height);
  if (!o.text) return;
  const pad = 24,
    ring = o.ring || 0;
  const m0 = document.createElement('canvas').getContext('2d')!;
  m0.font = `${o.fw} ${o.size}px ${o.ff}`;
  if ('letterSpacing' in m0) (m0 as any).letterSpacing = (o.ls || 0) + 'px';
  let tw = m0.measureText(o.text).width;
  if (o.maxW && tw > o.maxW) {
    o = { ...o, size: (o.size * o.maxW) / tw };
    m0.font = `${o.fw} ${o.size}px ${o.ff}`;
    tw = m0.measureText(o.text).width;
  }
  const rw = o.ringW || 0,
    w = Math.ceil(Math.max(tw, ring * 2 + rw * 2) + pad * 2),
    h = Math.ceil(Math.max(o.size * 1.5, ring * 2 + rw * 2) + pad * 2);
  const M = document.createElement('canvas');
  M.width = w;
  M.height = h;
  const m = M.getContext('2d')!;
  m.fillStyle = '#fff';
  m.font = m0.font;
  if ('letterSpacing' in m) (m as any).letterSpacing = (o.ls || 0) + 'px';
  m.textAlign = 'center';
  m.textBaseline = 'middle';
  m.fillText(o.text, w / 2, h / 2 + o.size * 0.04);
  if (ring) {
    m.lineWidth = o.ringW;
    m.strokeStyle = '#fff';
    m.beginPath();
    m.arc(w / 2, h / 2, ring, 0, Math.PI * 2);
    m.stroke();
  }
  const md = m.getImageData(0, 0, w, h).data,
    N = w * h,
    al = new Float32Array(N);
  for (let i = 0; i < N; i++) al[i] = md[i * 4 + 3] / 255;
  const INF = 1e9,
    dt = new Float32Array(N);
  for (let i = 0; i < N; i++) dt[i] = al[i] > 0.5 ? INF : 0;
  const a = 1,
    b2 = 1.4142;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!dt[i]) continue;
      let v = dt[i];
      if (x > 0) v = Math.min(v, dt[i - 1] + a);
      if (y > 0) {
        v = Math.min(v, dt[i - w] + a);
        if (x > 0) v = Math.min(v, dt[i - w - 1] + b2);
        if (x < w - 1) v = Math.min(v, dt[i - w + 1] + b2);
      }
      dt[i] = v;
    }
  for (let y = h - 1; y >= 0; y--)
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      if (!dt[i]) continue;
      let v = dt[i];
      if (x < w - 1) v = Math.min(v, dt[i + 1] + a);
      if (y < h - 1) {
        v = Math.min(v, dt[i + w] + a);
        if (x < w - 1) v = Math.min(v, dt[i + w + 1] + b2);
        if (x > 0) v = Math.min(v, dt[i + w - 1] + b2);
      }
      dt[i] = v;
    }
  const R = o.relief || 3.2,
    H = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const d = Math.min(dt[i], R) / R;
    H[i] = Math.sqrt(Math.max(0, 1 - (1 - d) * (1 - d)));
  }
  const gx = new Float32Array(N),
    gy = new Float32Array(N);
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!dt[i]) continue;
      let dx = Math.min(dt[i + 1], 8) - Math.min(dt[i - 1], 8),
        dy = Math.min(dt[i + w], 8) - Math.min(dt[i - w], 8);
      const l = Math.hypot(dx, dy);
      if (l < 1e-3) {
        dx = Math.cos(-1.1);
        dy = Math.sin(-1.1);
      } else {
        dx /= l;
        dy /= l;
      }
      gx[i] = dx;
      gy[i] = dy;
    }
  const sx = new Float32Array(N),
    sy = new Float32Array(N);
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!dt[i]) continue;
      let ax = 0,
        ay = 0;
      for (let k = -1; k <= 1; k++)
        for (let j = -1; j <= 1; j++) {
          const q = i + k * w + j;
          if (dt[q]) {
            const s = gx[q] * gx[i] + gy[q] * gy[i] < 0 ? -1 : 1;
            ax += gx[q] * s;
            ay += gy[q] * s;
          }
        }
      const l = Math.hypot(ax, ay) || 1;
      sx[i] = ax / l;
      sy[i] = ay / l;
    }
  let seed = 9;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const nz = new Float32Array(N);
  for (let i = 0; i < N; i++) nz[i] = rnd();
  const tex = new Float32Array(N),
    L = 7;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!dt[i]) continue;
      let s = 0,
        c = 0,
        px = x,
        py = y;
      for (let k = 0; k < L; k++) {
        const q = (py | 0) * w + (px | 0);
        if (q < 0 || q >= N || !dt[q]) break;
        s += nz[q];
        c++;
        px += sx[i];
        py += sy[i];
      }
      px = x - sx[i];
      py = y - sy[i];
      for (let k = 0; k < L; k++) {
        const q = (py | 0) * w + (px | 0);
        if (q < 0 || q >= N || !dt[q]) break;
        s += nz[q];
        c++;
        px -= sx[i];
        py -= sy[i];
      }
      tex[i] = c ? s / c : 0.5;
    }
  const lx = -0.45,
    ly = -0.6,
    lz = 0.66,
    col = hexRGB(o.color),
    shine = o.shine || 0.5;
  const out = ctx.createImageData(w, h),
    od = out.data;
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const A = al[i];
      if (A <= 0) continue;
      const hx = (H[i + 1] - H[i - 1]) * 1.6,
        hy = (H[i + w] - H[i - w]) * 1.6;
      let nx = -hx,
        ny = -hy,
        nzv = 1;
      const nl = Math.hypot(nx, ny, nzv);
      nx /= nl;
      ny /= nl;
      nzv /= nl;
      const diff = Math.max(0, nx * lx + ny * ly + nzv * lz);
      const hvx = lx,
        hvy = ly,
        hvz = lz + 1,
        hl = Math.hypot(hvx, hvy, hvz);
      const spec = Math.pow(Math.max(0, (nx * hvx + ny * hvy + nzv * hvz) / hl), 18);
      const aniso = Math.abs(sx[i] * 0.6 - sy[i] * 0.8);
      const t = (tex[i] - 0.5) * 2.6;
      const shade = 0.52 + 0.62 * diff + t * 0.13;
      for (let c = 0; c < 3; c++) {
        od[i * 4 + c] = Math.max(0, Math.min(255, col[c] * shade + 255 * spec * shine * (0.5 + 0.5 * aniso) + t * 10));
      }
      od[i * 4 + 3] = Math.round(A * 255);
    }
  const T = document.createElement('canvas');
  T.width = w;
  T.height = h;
  T.getContext('2d')!.putImageData(out, 0, 0);
  const X = o.cx - w / 2,
    Y = o.cy - h / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(60,40,20,.20)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetX = 1;
  ctx.shadowOffsetY = 2.5;
  ctx.drawImage(T, X, Y);
  ctx.shadowColor = 'rgba(35,22,10,.5)';
  ctx.shadowBlur = 1.6;
  ctx.shadowOffsetX = 0.6;
  ctx.shadowOffsetY = 1.3;
  ctx.drawImage(T, X, Y);
  ctx.restore();
}

function engrave(ctx: CanvasRenderingContext2D, o: any) {
  ctx.save();
  ctx.font = `${o.fw} ${o.size}px ${o.ff}`;
  if ('letterSpacing' in ctx) (ctx as any).letterSpacing = (o.ls || 0) + 'px';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = o.hi;
  ctx.fillText(o.text, o.cx + 0.9, o.cy + 1.2);
  ctx.fillStyle = o.lo;
  ctx.fillText(o.text, o.cx - 0.6, o.cy - 0.8);
  ctx.fillStyle = o.col;
  ctx.fillText(o.text, o.cx, o.cy);
  ctx.restore();
}

/**
 * Paints the chosen initials (embroidery or leather patch) directly onto the
 * 1600×1600 overlay canvas that sits above the product photograph, plus the
 * small "marked yoga mat" engraving when applicable.
 */
export function paintInitials(cv: HTMLCanvasElement, ini: Initials, sel: Set<string>, carry: string, isLive?: () => boolean) {
  const ctx = cv.getContext('2d')!;
  if (!ini.text) {
    ctx.clearRect(0, 0, 1600, 1600);
    return Promise.resolve();
  }
  const f = fontOf(ini.font),
    pal = ini.style === 'cuir' ? LEATHERS : THREADS,
    ce = pal.find((c) => c[0] === ini.color) ?? pal[0],
    pocket = sel.has('telephone');
  const F = "'Cormorant Garamond',Georgia,serif",
    t2 = lettersOf(ini.text, 'classique', true);
  let fw: number, size: number, main: () => void;
  if (ini.style === 'cuir') {
    fw = f.id === 'classique' ? 600 : f.fw;
    const text = lettersOf(ini.text, ini.font, true),
      pw = Math.min(96 + ini.text.length * 48, pocket ? 196 : 260),
      ph = pocket ? 92 : 100;
    size = fitSize(text, f.ff, fw, f.sz * 0.72, f.ls, pw - 56);
    main = () =>
      leatherPatch(ctx, {
        cx: 722,
        cy: 860,
        w: pw,
        h: ph,
        r: 7,
        color: ce[2],
        thread: '#EADCC2',
        text,
        ff: f.ff,
        fw,
        size,
        ls: f.ls,
        mark: ini.mark,
      });
  } else {
    fw = f.id === 'classique' ? 700 : f.id === 'capitales' ? 600 : f.fw;
    const text = lettersOf(ini.text, ini.font, true);
    size = f.sz;
    main = () =>
      embroider(cv, {
        text,
        ff: f.ff,
        fw,
        size,
        ls: f.ls,
        color: ce[2],
        cx: 722,
        cy: 858,
        maxW: pocket ? 168 : 290,
        relief: f.id === 'script' ? 2.6 : 3.2,
        shine: 0.5,
        keep: 1,
      });
  }
  const perso = () => {
    if (sel.has('sangles') && carry === 'tapis' && sel.has('tapis'))
      engrave(ctx, {
        text: t2,
        ff: F,
        fw: 700,
        size: fitSize(t2, F, 700, 48, 5, 200),
        ls: 5,
        cx: 650,
        cy: 1182,
        col: 'rgba(36,56,38,.40)',
        hi: 'rgba(255,255,255,.16)',
        lo: 'rgba(0,0,0,.26)',
      });
  };
  const go = () => {
    if (isLive && !isLive()) return;
    ctx.clearRect(0, 0, 1600, 1600);
    main();
    perso();
  };
  const fonts = (document as any).fonts;
  return (fonts && fonts.load
    ? Promise.all([fonts.load(fw + ' ' + Math.round(size) + 'px ' + f.ff), fonts.load('700 36px ' + F)])
    : Promise.resolve()
  ).then(go, go);
}

export { MARKS };
