const DPGfx = (() => {
  'use strict';
  const KEY = 'dpGfx';
  let want = true;
  try { want = localStorage.getItem(KEY) !== '0'; } catch (e) {}
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y, s) => {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0;
    n = Math.imul(n ^ n >>> 13, 1274126177);
    return ((n ^ n >>> 16) >>> 0) / 4294967296;
  };
  const noise = (x, y, s, p) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const w = p ? n => (n % p + p) % p : n => n;
    const a = hash(w(xi), w(yi), s), b = hash(w(xi + 1), w(yi), s), c = hash(w(xi), w(yi + 1), s), d = hash(w(xi + 1), w(yi + 1), s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y, s, oct, p) => {
    let v = 0, a = .5, t = 0;
    for (let i = 0; i < oct; i++) { v += a * noise(x, y, s + i, p); t += a; a *= .5; x *= 2; y *= 2; if (p) p *= 2; }
    return v / t;
  };
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };

  const sky = (o) => {
    const w = 64, h = 64, c = mk(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
    const top = rgb(o.top), low = rgb(o.low), sun = rgb(o.sun || '#fff2c8'), sx = o.x, sy = o.y, ar = o.aspect || 1.6, mie = o.mie === undefined ? .55 : o.mie;
    for (let y = 0; y < h; y++) {
      const depth = Math.exp(-(1 - y / (h - 1)) * 2.6);
      for (let x = 0; x < w; x++) {
        const dx = (x / (w - 1) - sx) * ar, dy = y / (h - 1) - sy, r = Math.sqrt(dx * dx + dy * dy);
        const cs = 1 / Math.sqrt(1 + r * r * 5), gg = .8;
        const hg = (1 - gg * gg) / Math.pow(1 + gg * gg - 2 * gg * cs, 1.5) / 45;
        const m = clamp01(hg * mie * (1 + depth)), ray = .92 + .08 * cs * cs, i = (y * w + x) * 4, n = hash(x, y, 9) * 2 - 1;
        for (let k = 0; k < 3; k++) {
          const b = (top[k] + (low[k] - top[k]) * depth) * ray;
          d[i + k] = b + (sun[k] - b) * m + n;
        }
        d[i + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0);
    return c;
  };

  const cloud = (seed, light, shade, lx, ly) => {
    const w = 128, h = 64, c = mk(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, D = new Float32Array(w * h);
    const L = rgb(light), S = rgb(shade), ux = lx === undefined ? .55 : lx, uy = ly === undefined ? -.83 : ly;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const nx = (x / w - .5) * 2, ny = (y / h - .62) * 2;
      const body = 1 - Math.pow(Math.abs(nx), 2.4) - (ny > 0 ? ny * ny * 5.5 : ny * ny * .95);
      const n = fbm(x / 19, y / 16, seed, 5);
      D[y * w + x] = clamp01((body * .72 + (n - .5) * 1.5 - .16) * 2.4);
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const q = y * w + x, a = D[q];
      if (a <= 0) continue;
      let od = 0;
      for (let k = 1; k <= 9; k++) {
        const px = Math.round(x + ux * k * 2.2), py = Math.round(y + uy * k * 2.2);
        if (px < 0 || py < 0 || px >= w || py >= h) break;
        od += D[py * w + px];
      }
      const t = Math.exp(-od * .34), powder = 1 - Math.exp(-a * 3), lit = clamp01(t * (.72 + .5 * powder) + .1), i = q * 4;
      for (let k = 0; k < 3; k++) d[i + k] = S[k] + (L[k] - S[k]) * lit;
      d[i + 3] = 255 * a * (.55 + .45 * a);
    }
    g.putImageData(im, 0, 0);
    return c;
  };

  const spots = new Map();
  const spot = (col, ring) => {
    const id = col + (ring ? 'r' : '');
    let c = spots.get(id);
    if (c) return c;
    c = mk(128, 128);
    const g = c.getContext('2d'), a = rgb(col).join(','), q = g.createRadialGradient(64, 64, 0, 64, 64, 63);
    if (ring) { q.addColorStop(0, `rgba(${a},.1)`); q.addColorStop(.72, `rgba(${a},.2)`); q.addColorStop(.9, `rgba(${a},.55)`); q.addColorStop(1, `rgba(${a},0)`); }
    else { q.addColorStop(0, `rgba(${a},1)`); q.addColorStop(.18, `rgba(${a},.55)`); q.addColorStop(.5, `rgba(${a},.14)`); q.addColorStop(1, `rgba(${a},0)`); }
    g.fillStyle = q; g.fillRect(0, 0, 128, 128);
    spots.set(id, c);
    return c;
  };
  const GH = [[.35, .16, 0], [.62, .3, 1], [1.05, .12, 0], [1.4, .42, 1], [1.8, .2, 0]], GC = ['#ffd890', '#a8e4ff', '#ffb0c8', '#bfffd8', '#ffe8b0'];
  const flare = (g, x, y, cx, cy, size, alpha, col) => {
    if (alpha <= .01) return;
    const op = g.globalCompositeOperation, ga = g.globalAlpha, dx = cx - x, dy = cy - y;
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = Math.min(1, alpha);
    const s = spot(col || '#fff0c0');
    g.drawImage(s, x - size, y - size, size * 2, size * 2);
    g.globalAlpha = Math.min(1, alpha * .55);
    g.drawImage(s, x - size * 2.6, y - size * .07, size * 5.2, size * .14);
    for (let i = 0; i < 5; i++) {
      const q = GH[i], r = size * q[1];
      g.globalAlpha = Math.min(1, alpha * .32);
      g.drawImage(spot(GC[i], q[2]), x + dx * q[0] * 1.25 - r, y + dy * q[0] * 1.25 - r, r * 2, r * 2);
    }
    g.globalCompositeOperation = op; g.globalAlpha = ga;
  };

  class Ribbon {
    constructor(n) { this.n = n; this.p = new Float32Array(n * 2); this.len = 0; this.at = 0; }
    push(x, y) {
      this.p[this.at * 2] = x; this.p[this.at * 2 + 1] = y;
      this.at = (this.at + 1) % this.n;
      if (this.len < this.n) this.len++;
    }
    fade() { if (this.len > 0) this.len--; }
    clear() { this.len = 0; }
    draw(g, width, col, alpha, core) {
      const L = this.len;
      if (L < 3) return;
      const p = this.p, n = this.n, s = (this.at - L + n) % n, ga = g.globalAlpha;
      const X = i => p[(s + i) % n * 2], Y = i => p[(s + i) % n * 2 + 1];
      const shape = w => {
        g.beginPath();
        g.moveTo(X(0), Y(0));
        for (let d = 1; d >= -1; d -= 2) for (let k = 1; k < L; k++) {
          const i = d > 0 ? k : L - k, a = Math.max(0, i - 1), b = Math.min(L - 1, i + 1);
          let tx = X(b) - X(a), ty = Y(b) - Y(a);
          const m = Math.hypot(tx, ty) || 1, r = w * i / (L - 1) * d;
          tx /= m; ty /= m;
          g.lineTo(X(i) - ty * r, Y(i) + tx * r);
        }
        g.closePath(); g.fill();
      };
      g.globalAlpha = ga * alpha; g.fillStyle = col; shape(width);
      if (core) { g.globalAlpha = ga * alpha * .8; g.fillStyle = core; shape(width * .42); }
      g.globalAlpha = ga;
    }
  }

  let ra = null, rb = null, rm = null;
  const radial = (g, x, y, k, rx, ry, rw, rh) => {
    if (k <= .02) return;
    const c = g.canvas;
    if (rx === undefined) { rx = 0; ry = 0; rw = c.width; rh = c.height; }
    const q = Math.max(1, Math.max(rw, rh) / 420), w = Math.max(2, Math.round(rw / q)), h = Math.max(2, Math.round(rh / q));
    if (!ra || ra.width !== w || ra.height !== h) {
      ra = mk(w, h); rb = mk(w, h); rm = mk(w, h);
    }
    const a = ra.getContext('2d'), b = rb.getContext('2d'), cx = (x - rx) / q, cy = (y - ry) / q;
    a.globalCompositeOperation = 'copy';
    a.drawImage(c, rx, ry, rw, rh, 0, 0, w, h);
    b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1;
    b.drawImage(ra, 0, 0);
    for (let i = 1; i < 8; i++) {
      const s = 1 + k * .028 * i;
      b.globalAlpha = 1 / (i + 1);
      b.drawImage(ra, cx - cx * s, cy - cy * s, w * s, h * s);
    }
    b.globalAlpha = 1; b.globalCompositeOperation = 'destination-in';
    const R = Math.hypot(w, h) * .5, gr = b.createRadialGradient(cx, cy, R * .16, cx, cy, R * .7);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
    b.fillStyle = gr; b.fillRect(0, 0, w, h);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, k * 1.4);
    g.drawImage(rb, rx, ry, rw, rh);
    g.restore();
  };

  class Flow {
    constructor(w, h, field, cols) {
      this.w = w; this.h = h; this.c = mk(w, h); this.g = this.c.getContext('2d'); this.im = this.g.createImageData(w, h);
      this.f = new Float32Array(w * h * 2); this.last = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = field(x, y), i = (y * w + x) * 2; this.f[i] = v[0]; this.f[i + 1] = v[1]; }
      const N = this.N = 64, t = this.t = new Float32Array(N * N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = Math.abs(fbm(x / 8, y / 8, 31, 3, 8) * 2 - 1); t[y * N + x] = clamp01(1 - v * 3.2); }
      const A = rgb(cols[0]), B = rgb(cols[1]), F = rgb(cols[2]), lut = this.lut = new Uint32Array(256);
      for (let i = 0; i < 256; i++) {
        const v = i / 255, m = clamp01(v * 1.4), fo = clamp01((v - .7) / .3);
        let o = 255;
        for (let k = 2; k >= 0; k--) { const b = A[k] + (B[k] - A[k]) * m; o = o << 8 | Math.round(b + (F[k] - b) * fo * .8); }
        lut[i] = o >>> 0;
      }
      this.px = new Uint32Array(this.im.data.buffer);
    }
    draw(t) {
      if (Math.abs(t - this.last) < .045) return this.c;
      this.last = t;
      const w = this.w, h = this.h, f = this.f, T = this.t, px = this.px, lut = this.lut;
      const a = t * .6 % 1, b = (a + .5) % 1, wa = 1 - Math.abs(a * 2 - 1), ka = a * 22, kb = b * 22;
      for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
        const u = f[i * 2], v = f[i * 2 + 1];
        const n1 = T[((y - v * ka & 63) << 6) + (x - u * ka & 63)], n2 = T[((y + 23 - v * kb & 63) << 6) + (x + 37 - u * kb & 63)];
        px[i] = lut[(n1 * wa + n2 * (1 - wa)) * 255 | 0];
      }
      this.g.putImageData(this.im, 0, 0);
      return this.c;
    }
  }

  const relief = (w, h, seed, scale, power) => {
    const c = mk(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, H = new Float32Array((w + 1) * (h + 1));
    for (let y = 0; y <= h; y++) for (let x = 0; x <= w; x++) H[y * (w + 1) + x] = fbm(x / scale, y / scale, seed, 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const q = y * (w + 1) + x, s = ((H[q + 1] - H[q]) + (H[q + w + 1] - H[q])) * scale * power, i = (y * w + x) * 4;
      const v = s > 0 ? 255 : 20;
      d[i] = v; d[i + 1] = s > 0 ? 246 : 14; d[i + 2] = s > 0 ? 214 : 40; d[i + 3] = Math.min(120, Math.abs(s) * 255);
    }
    g.putImageData(im, 0, 0);
    return c;
  };

  let soft = null;
  const contact = (g, x, y, rx, ry, alpha) => {
    if (!soft) {
      soft = mk(64, 64);
      const s = soft.getContext('2d'), q = s.createRadialGradient(32, 32, 4, 32, 32, 32);
      q.addColorStop(0, 'rgba(20,10,30,1)'); q.addColorStop(.55, 'rgba(20,10,30,.55)'); q.addColorStop(1, 'rgba(20,10,30,0)');
      s.fillStyle = q; s.fillRect(0, 0, 64, 64);
    }
    const ga = g.globalAlpha;
    g.globalAlpha = ga * alpha; g.drawImage(soft, x - rx, y - ry, rx * 2, ry * 2); g.globalAlpha = ga;
  };

  const edges = [];
  const edge = i => {
    if (edges[i]) return edges[i];
    const c = mk(16, 16), g = c.getContext('2d'), q = i === 0 ? g.createLinearGradient(0, 0, 0, 16) : i === 1 ? g.createLinearGradient(16, 0, 0, 0) : i === 2 ? g.createLinearGradient(0, 16, 0, 0) : g.createLinearGradient(0, 0, 16, 0);
    q.addColorStop(0, 'rgba(16,8,28,.5)'); q.addColorStop(.4, 'rgba(16,8,28,.2)'); q.addColorStop(1, 'rgba(16,8,28,0)');
    g.fillStyle = q; g.fillRect(0, 0, 16, 16);
    return edges[i] = c;
  };

  return {
    get on() { return want && DPQuality.mode !== 'low'; },
    row: { tab: 'screen', type: 'toggle', label: '특수 효과', hint: '빛 번짐, 궤적, 구름, 물결. 끄면 배터리를 아낍니다', get: () => want, set: v => { want = !!v; try { localStorage.setItem(KEY, want ? '1' : '0'); } catch (e) {} } },
    sky, cloud, flare, spot, Ribbon, radial, Flow, relief, contact, edge, fbm, hash
  };
})();
