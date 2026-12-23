/* 대문 그림 (사진 대신 캔버스로 그림)
   - pipe  : 유도초음파가 배관을 따라 진행하다 결함에서 반사되고, 센서 3개가 이를 기록해 결함을 찾는 장면
   - tfr   : 입사파·반사파의 시간-주파수 분포와 시간 파형
   - ridges: 여러 센서 채널의 시계열과 이상 징후
   화면 밖이거나 탭이 숨겨지면 멈추고, '동작 줄이기' 설정이면 정지 화면만 그립니다. */
window.IPDL_VISUALS = (function () {
  'use strict';
  const COLD = [84, 124, 184], HOT = [255, 178, 122];
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const gauss = (x, s) => Math.exp(-(x * x) / (2 * s * s));
  const FONT = "'Noto Sans KR', 'Malgun Gothic', sans-serif";

  function run(canvas, still, draw) {
    const ctx = canvas.getContext('2d');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    let w = 0, h = 0, raf = 0, visible = true, clock = still, last = 0;
    const paint = () => { if (w && h) { ctx.clearRect(0, 0, w, h); draw(ctx, w, h, clock); } };
    const size = () => {
      const r = canvas.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      paint();
    };
    const tick = now => {
      clock += Math.min((now - last) / 1000, 0.05); last = now;
      paint(); raf = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(raf); raf = 0;
      if (calm.matches) { clock = still; paint(); return; }
      if (visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };
    size();
    new ResizeObserver(size).observe(canvas);
    new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; sync(); }).observe(canvas);
    document.addEventListener('visibilitychange', sync);
    calm.addEventListener('change', sync);
    sync();
  }

  /* ---------- 배관 ---------- */
  function pipe(canvas, text) {
    const RINGS = 150, SEG = 44, DEFECT = 0.66, SPEED = 0.2, START = -0.12;
    const HIT = (DEFECT - START) / SPEED, CYCLE = HIT * 2 + 1.8;
    const SENSORS = [0.3, 0.48, 0.8];
    const FOUND = HIT + (DEFECT - SENSORS[0]) / SPEED + 0.35;   // 반사파가 1번 센서까지 도달한 시각
    const packet = d => Math.sin(d * 210 + d * d * 900);
    // 센서 위치 s에서 시각 t에 측정되는 신호 (그림의 파동과 같은 식)
    const measure = (s, t) => {
      const a = s - (START + SPEED * t), b = s - (DEFECT - SPEED * (t - HIT));
      let y = gauss(a, 0.034) * packet(a) * (s > DEFECT ? 0.62 : 1);
      if (s < DEFECT && t > HIT) y += 0.72 * gauss(b, 0.034) * packet(b);
      return y + 0.035 * Math.sin(t * 61 + s * 40) * Math.sin(t * 23 + s * 90);
    };
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const unit = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

    run(canvas, FOUND + 0.8, (ctx, w, h, clock) => {
      const narrow = w < 760;
      const A = narrow ? [-3.4, -2.3, -15] : [-4.6, -2.3, -17], B = narrow ? [2.5, -1.5, -4.2] : [4.3, 0.35, -4.1];
      const f = narrow ? Math.max(w * 1.15, h * 0.62) : Math.max(w * 0.62, h * 0.95);
      const cx = w * (narrow ? 0.5 : w < 1200 ? 0.74 : 0.66), cy = narrow ? h - 400 : h * 0.43;
      const axis = unit(sub(B, A)), u = unit(cross(axis, [0, 1, 0])), v = cross(u, axis);
      const t = clock % CYCLE;
      const inc = START + SPEED * t, ref = DEFECT - SPEED * (t - HIT), after = t > HIT;
      const flash = after ? Math.exp(-(t - HIT) * 1.1) : 0;
      const spread = 0.034;

      // 결함 위치의 각도: 카메라를 향한 면
      const Pd = A.map((a, i) => a + (B[i] - a) * DEFECT);
      const face = Math.atan2(-dot(v, Pd), -dot(u, Pd)) + 0.25;

      const project = p => [cx + f * p[0] / -p[2], cy - f * p[1] / -p[2]];
      const rings = [];
      for (let i = 0; i < RINGS; i++) {
        const s = i / (RINGS - 1);
        const c = A.map((a, k) => a + (B[k] - a) * s);
        let e = 0, disp = 0;
        const add = (at, amp) => { const g = gauss(s - at, spread) * amp; e += g; disp += g * Math.sin((s - at) * 210 + (s - at) * (s - at) * 900); };
        add(inc, after && inc > DEFECT ? 0.62 : 1);
        if (after) add(ref, 0.72);
        const pts = [], front = [];
        for (let j = 0; j <= SEG; j++) {
          const th = j / SEG * Math.PI * 2, co = Math.cos(th), si = Math.sin(th);
          const n = [u[0] * co + v[0] * si, u[1] * co + v[1] * si, u[2] * co + v[2] * si];
          const dth = Math.atan2(Math.sin(th - face), Math.cos(th - face));
          const r = 1 + 0.17 * disp - 0.24 * gauss(s - DEFECT, 0.011) * gauss(dth, 0.24);
          pts.push(project([c[0] + n[0] * r, c[1] + n[1] * r, c[2] + n[2] * r]));
          front.push(dot(n, c) < 0);
        }
        rings.push({ pts, front, e: Math.min(e, 1), near: Math.pow(s, 0.8), z: -c[2] });
      }

      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const arc = (R, wantFront) => {
        ctx.beginPath(); let pen = false;
        for (let j = 0; j < SEG; j++) {
          if (R.front[j] !== wantFront) { pen = false; continue; }
          if (!pen) { ctx.moveTo(...R.pts[j]); pen = true; }
          ctx.lineTo(...R.pts[j + 1]);
        }
        ctx.stroke();
      };
      // 뒷면
      rings.forEach(R => { ctx.lineWidth = 0.8; ctx.strokeStyle = rgba(mix(COLD, HOT, R.e), (0.05 + 0.2 * R.e) * R.near + 0.02); arc(R, false); });
      // 길이 방향 선 (앞면)
      ctx.lineWidth = 0.8;
      for (let j = 0; j < SEG; j += 2) {
        const g = ctx.createLinearGradient(rings[0].pts[j][0], 0, rings[RINGS - 1].pts[j][0], 0);
        g.addColorStop(0, rgba(COLD, 0)); g.addColorStop(1, rgba(COLD, 0.42));
        ctx.strokeStyle = g; ctx.beginPath(); let pen = false;
        rings.forEach(R => { if (!R.front[j]) { pen = false; return; } pen ? ctx.lineTo(...R.pts[j]) : ctx.moveTo(...R.pts[j]); pen = true; });
        ctx.stroke();
      }
      // 앞면 + 파동의 빛
      rings.forEach(R => {
        const c = mix(COLD, HOT, Math.min(1, R.e * 1.3));
        if (R.e > 0.12) { ctx.lineWidth = 7 * R.e * (0.4 + R.near); ctx.strokeStyle = rgba(HOT, 0.1 * R.e); arc(R, true); }
        ctx.lineWidth = 0.7 + 0.7 * R.near + R.e * 0.9;
        ctx.strokeStyle = rgba(c, Math.min(1, 0.08 + 0.42 * R.near + 0.55 * R.e)); arc(R, true);
      });

      // 센서 띠: 배관을 감싼 띠와 그 위의 트랜스듀서
      const at = (s, th, r) => project(A.map((a, k) => a + (B[k] - a) * s + (u[k] * Math.cos(th) + v[k] * Math.sin(th)) * r));
      const small = narrow ? 11 : 13;
      SENSORS.forEach((s, k) => {
        const e = Math.min(1, gauss(s - inc, spread) + (after && s < DEFECT ? gauss(s - ref, spread) : 0));
        const c = A.map((a, i) => a + (B[i] - a) * s), steel = mix([176, 198, 228], HOT, e), px = f / -c[2];
        const facing = th => dot(u.map((x, i) => x * Math.cos(th) + v[i] * Math.sin(th)), c) < 0;
        [-0.011, 0.011].forEach(o => {
          ctx.beginPath(); let pen = false;
          for (let j = 0; j <= 72; j++) { const th = j / 72 * Math.PI * 2; if (!facing(th)) { pen = false; continue; } const p = at(s + o, th, 1.03); pen ? ctx.lineTo(...p) : ctx.moveTo(...p); pen = true; }
          ctx.strokeStyle = rgba(steel, 0.9); ctx.lineWidth = 1.4; ctx.stroke();
        });
        for (let j = 0; j < 14; j++) {
          const th = (j + 0.5) / 14 * Math.PI * 2; if (!facing(th)) continue;
          const box = r => [at(s - 0.009, th - 0.13, r), at(s + 0.009, th - 0.13, r), at(s + 0.009, th + 0.13, r), at(s - 0.009, th + 0.13, r)];
          const lo = box(1.02), hi = box(1.13);
          const poly = (p, fill) => { ctx.beginPath(); p.forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
          for (let q = 0; q < 4; q++) poly([lo[q], lo[(q + 1) % 4], hi[(q + 1) % 4], hi[q]], rgba(mix([58, 82, 122], [150, 84, 48], e), 1));
          poly(hi, rgba(steel, 1));
        }
        const [sx, sy] = project([c[0], c[1] + 1.13, c[2]]);
        ctx.font = `700 ${small}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = rgba(mix([200, 216, 238], HOT, e), 1);
        ctx.fillText('S' + (k + 1), sx, sy - Math.max(8, px * 0.1));
      });

      // 결함 표시: 반사파가 센서에 잡히면 위치를 찾아냄
      const found = Math.max(0, Math.min(1, (t - FOUND) * 2.5)) * Math.min(1, (CYCLE - t) * 3);
      const n = u.map((x, i) => x * Math.cos(face) + v[i] * Math.sin(face));
      const [dx, dy] = project(Pd.map((p, i) => p + n[i] * 0.94));
      const unitPx = f / -Pd[2], rad = unitPx * (0.3 + 0.75 * flash);
      const glow = ctx.createRadialGradient(dx, dy, 0, dx, dy, rad);
      glow.addColorStop(0, `rgba(255,214,184,${0.55 + 0.45 * flash})`); glow.addColorStop(0.3, `rgba(255,140,84,${0.32 + 0.4 * flash})`); glow.addColorStop(1, 'rgba(255,120,70,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(dx, dy, rad, 0, 7); ctx.fill();
      if (found > 0) {
        const q = unitPx * (0.44 + 0.5 * (1 - found)), arm = q * 0.45, ly = dy - unitPx * 1.5;
        ctx.globalAlpha = found; ctx.strokeStyle = '#ffd9bf'; ctx.lineWidth = 1.8; ctx.beginPath();
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { ctx.moveTo(dx + a * q, dy + b * (q - arm)); ctx.lineTo(dx + a * q, dy + b * q); ctx.lineTo(dx + a * (q - arm), dy + b * q); });
        ctx.moveTo(dx, dy - q); ctx.lineTo(dx, ly); ctx.stroke();
        ctx.font = `700 ${narrow ? 13 : 15}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd9bf';
        ctx.fillText(text.found, dx, ly - 8); ctx.globalAlpha = 1;
      }

      // 센서별 측정 신호
      const x0 = narrow ? 44 : w * 0.53, x1 = w - (narrow ? 18 : Math.max(24, (w - 1240) / 2 + 24));
      const rowH = narrow ? 30 : Math.min(44, h * 0.055), yTop = h - rowH * 3 - (narrow ? 14 : h * 0.045);
      const tx = q => x0 + (x1 - x0) * q / CYCLE, row = k => yTop + rowH * (k + 0.5);
      SENSORS.forEach((s, k) => {
        const y = row(k);
        ctx.strokeStyle = 'rgba(160,186,224,.2)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
        ctx.font = `700 ${small}px ${FONT}`; ctx.textAlign = 'right'; ctx.fillStyle = '#c8d8ee'; ctx.fillText('S' + (k + 1), x0 - 10, y + 4);
        if (found > 0 && s < DEFECT) {
          const ex = tx(HIT + (DEFECT - s) / SPEED), ew = (x1 - x0) * 0.034;
          ctx.fillStyle = `rgba(255,150,92,${0.24 * found})`; ctx.fillRect(ex - ew, y - rowH * 0.46, ew * 2, rowH * 0.92);
        }
        ctx.beginPath(); const end = tx(t);
        for (let x = x0; x <= end; x += 1) { const yy = y - rowH * 0.44 * measure(s, (x - x0) / (x1 - x0) * CYCLE); x === x0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
        ctx.strokeStyle = '#9cc3f5'; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.fillStyle = '#ffb27a'; ctx.beginPath(); ctx.arc(end, y - rowH * 0.44 * measure(s, t), 2.6, 0, 7); ctx.fill();
      });
      if (found > 0) {
        ctx.globalAlpha = found; ctx.font = `700 ${small}px ${FONT}`; ctx.textAlign = 'left'; ctx.fillStyle = '#ffd9bf';
        ctx.fillText(text.reflected, tx(HIT + (DEFECT - SENSORS[0]) / SPEED) + (x1 - x0) * 0.045, row(0) - 9); ctx.globalAlpha = 1;
      }
    });
  }
  /* ---------- 01 시간-주파수 분포 ---------- */
  function tfr(canvas, text) {
    const W = 260, H = 130, off = document.createElement('canvas'); off.width = W; off.height = H;
    const o = off.getContext('2d'), img = o.createImageData(W, H);
    const stops = [[0, [9, 22, 46]], [0.18, [27, 58, 110]], [0.42, [74, 122, 190]], [0.66, [226, 134, 84]], [0.86, [255, 196, 146]], [1, [255, 243, 230]]];
    const color = x => { for (let i = 1; i < stops.length; i++) if (x <= stops[i][0]) { const [a, ca] = stops[i - 1], [b, cb] = stops[i]; return mix(ca, cb, (x - a) / (b - a)); } return stops[stops.length - 1][1]; };
    const blob = (x, y, x0, y0, slope, len, thick) => { const d = (y - y0) - slope * (x - x0); return gauss(x - x0, len) * gauss(d, thick); };
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = i / W, y = 1 - j / H;
      const n = 0.05 + 0.045 * Math.sin(x * 41 + Math.sin(y * 23) * 2.2) * Math.sin(y * 37 + Math.sin(x * 19) * 1.7);
      const z = Math.min(1, Math.max(0, n) + blob(x, y, 0.25, 0.52, 3.1, 0.062, 0.085) + 0.62 * blob(x, y, 0.72, 0.5, 2.5, 0.07, 0.105));
      const c = color(z), k = (j * W + i) * 4;
      img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = 255;
    }
    o.putImageData(img, 0, 0);
    const wave = x => gauss(x - 0.25, 0.058) * Math.sin((x - 0.25) * 170 + (x - 0.25) ** 2 * 900) + 0.5 * gauss(x - 0.72, 0.066) * Math.sin((x - 0.72) * 165 + (x - 0.72) ** 2 * 800) + 0.02 * Math.sin(x * 330) * Math.sin(x * 91);
    const SWEEP = 5, HOLD = 3.5;

    run(canvas, SWEEP + 1, (ctx, w, h, clock) => {
      const p = Math.min(1, (clock % (SWEEP + HOLD)) / SWEEP), mapH = h * 0.66, x = w * p;
      ctx.fillStyle = '#09162e'; ctx.fillRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.globalAlpha = 0.22; ctx.drawImage(off, 0, 0, w, mapH);
      ctx.globalAlpha = 1; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, x, mapH); ctx.clip(); ctx.drawImage(off, 0, 0, w, mapH); ctx.restore();
      const mid = mapH + (h - mapH) * 0.5, amp = (h - mapH) * 0.38;
      ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, mapH + 0.5); ctx.lineTo(w, mapH + 0.5); ctx.stroke();
      ctx.strokeStyle = '#ffb27a'; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.beginPath();
      for (let i = 0; i <= x; i += 1) { const y = mid - amp * wave(i / w); i ? ctx.lineTo(i, y) : ctx.moveTo(i, y); }
      ctx.stroke();
      if (p < 1) { ctx.strokeStyle = 'rgba(255,226,205,.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      ctx.font = `700 13px ${FONT}`; ctx.textAlign = 'center';
      const label = (s, at) => { ctx.globalAlpha = Math.max(0, Math.min(1, (p - at - 0.06) * 9)); ctx.fillStyle = '#fff'; ctx.fillText(s, w * at, 26); ctx.globalAlpha = 1; };
      label(text.incident, 0.25); label(text.reflected, 0.72);
    });
  }

  /* ---------- 02 다채널 시계열 ---------- */
  function ridges(canvas, text) {
    const N = 15, PERIOD = 1.9;
    const base = (r, x) => 0.32 * Math.sin(x * 5.1 + r * 1.7) * Math.sin(x * 2.3 - r * 0.9) + 0.2 * Math.sin(x * 13 + r * 2.9) * Math.sin(x * 3.7 + r) + 0.1 * Math.sin(x * 37 + r * 5) * Math.sin(x * 7 + r * 2);
    run(canvas, 6.4, (ctx, w, h, clock) => {
      const scroll = clock * 0.13, step = h * 0.84 / N, amp = step * 1.25;
      const at = 1.25 - (scroll % PERIOD);           // 이상 징후의 화면 위치
      ctx.fillStyle = '#09162e'; ctx.fillRect(0, 0, w, h);
      ctx.lineJoin = 'round';
      let top = null;
      for (let r = 0; r < N; r++) {
        const y0 = h * 0.13 + r * step, hit = gauss(r - 8, 1.7);
        const pts = [];
        for (let i = 0; i <= w + 3; i += 3) {
          const x = i / w, a = hit * gauss(x - at - (r - 8) * 0.006, 0.034);
          pts.push([i, y0 - amp * (base(r, x + scroll) + 3.1 * a), a]);
        }
        ctx.beginPath(); ctx.moveTo(0, y0 + step * 2); pts.forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineTo(w, y0 + step * 2); ctx.closePath();
        ctx.fillStyle = '#09162e'; ctx.fill();
        const g = ctx.createLinearGradient(0, 0, w, 0), depth = 0.4 + 0.5 * r / N;
        for (let k = 0; k <= 24; k++) { const x = k / 24, e = Math.min(1, hit * gauss(x - at, 0.05) * 1.3); g.addColorStop(x, rgba(mix([112, 154, 214], HOT, e), depth + (1 - depth) * e)); }
        ctx.strokeStyle = g; ctx.lineWidth = 1.5;
        ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
        if (r === 8) top = y0 - amp * 3.4;
      }
      if (at > 0.08 && at < 0.92) {
        ctx.globalAlpha = Math.min(1, (at - 0.08) * 12, (0.92 - at) * 12);
        ctx.font = `700 13px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd9bf';
        const tw = ctx.measureText(text.anomaly).width;
        ctx.fillStyle = 'rgba(9,22,46,.85)'; ctx.fillRect(w * at - tw / 2 - 7, top - 30, tw + 14, 22);
        ctx.fillStyle = '#ffd9bf'; ctx.fillText(text.anomaly, w * at, top - 14); ctx.globalAlpha = 1;
      }
    });
  }

  return { pipe, tfr, ridges };
})();
