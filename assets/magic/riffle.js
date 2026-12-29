// Lengths in this scene are fractions of a card's long edge. A strip of
// the printed back follows each segment of the card's curved profile.
const riffleAndBridge = (() => {
  const print = new Image();
  print.src = new URL('back.svg', document.currentScript.src).href;
  const paper = document.createElement('canvas');
  paper.width = 564;
  paper.height = 800;
  const ink = paper.getContext('2d');
  ink.fillStyle = '#fffbf1';
  ink.beginPath();
  ink.roundRect(0, 0, paper.width, paper.height, 32);
  ink.fill();
  ink.fillStyle = '#a32130';
  ink.fillRect(22, 22, 520, 756);
  const ready = new Promise((resolve) => {
    print.onload = async () => {
      try {
        if (print.decode) await print.decode();
      } catch {}
      ink.drawImage(print, 22, 22, 520, 756);
      resolve();
    };
    print.onerror = resolve;
  });

  const ease = (time, start, end) => {
    const x = Math.max(0, Math.min(1, (time - start) / (end - start)));
    return x * x * (3 - 2 * x);
  };

  function drawCard(ctx, points, vx, vy, texture, tint) {
    const n = points.length - 1;
    // The two long edges follow the same curve, one card width apart.
    ctx.beginPath();
    const a = points[0],
      b = points[n];
    const along = Math.min(1, n * 0.04),
      across = 0.056;
    const ax = (points[1].x - a.x) * along,
      ay = (points[1].y - a.y) * along;
    const bx = (points[n - 1].x - b.x) * along,
      by = (points[n - 1].y - b.y) * along;
    const dx = vx * across,
      dy = vy * across;
    ctx.moveTo(a.x + dx, a.y + dy);
    ctx.quadraticCurveTo(a.x, a.y, a.x + ax, a.y + ay);
    for (let j = 1; j < n; j++) ctx.lineTo(points[j].x, points[j].y);
    ctx.lineTo(b.x + bx, b.y + by);
    ctx.quadraticCurveTo(b.x, b.y, b.x + dx, b.y + dy);
    ctx.lineTo(b.x + vx - dx, b.y + vy - dy);
    ctx.quadraticCurveTo(b.x + vx, b.y + vy, b.x + vx + bx, b.y + vy + by);
    for (let j = n - 1; j > 0; j--) ctx.lineTo(points[j].x + vx, points[j].y + vy);
    ctx.lineTo(a.x + vx + ax, a.y + vy + ay);
    ctx.quadraticCurveTo(a.x + vx, a.y + vy, a.x + vx - dx, a.y + vy - dy);
    ctx.closePath();
    ctx.fillStyle = '#f8f1e4';
    ctx.fill();
    ctx.lineWidth = 0.0015;
    ctx.strokeStyle = '#55494b';
    ctx.stroke();
    if (!texture) return;
    ctx.save();
    ctx.clip();
    const strip = paper.height / n;
    for (let j = 0; j < n; j++) {
      const a = points[j],
        b = points[j + 1];
      ctx.save();
      ctx.transform(
        vx / paper.width,
        vy / paper.width,
        (b.x - a.x) / strip,
        (b.y - a.y) / strip,
        a.x,
        a.y,
      );
      // A one-pixel overlap prevents seams between the projected strips.
      const h = strip + (j < n - 1 ? 1 : 0);
      ctx.drawImage(paper, 0, j * strip, paper.width, h, 0, 0, paper.width, h);
      const shade = tint * (j / n - 0.5);
      if (Math.abs(shade) > 0.01) {
        ctx.fillStyle = shade > 0 ? 'rgba(33,8,12,' + shade + ')' : 'rgba(255,241,225,' + -shade + ')';
        ctx.fillRect(0, 0, paper.width, h);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function render(ctx, t, w, h, length, maxLength) {
    const split = ease(t, 0, 0.2);
    const finish = ease(t, 0.85, 1);
    const open = split - finish;
    const zoom = length + (maxLength - length) * open;
    const bend = ease(t, 0.14, 0.3);
    const join = ease(t, 0.54, 0.69);
    const bridge = ease(t, 0.57, 0.71);
    const square = ease(t, 0.76, 0.91);
    const turn = (open * Math.PI) / 2;
    const tilt = open * 0.78;
    const sin = Math.sin(turn),
      cos = Math.cos(turn);
    const up = Math.sin(tilt),
      flat = Math.cos(tilt);
    const vx = 0.705 * cos,
      vy = 0.705 * sin * flat;
    const gap = 0.556 * split - 0.209 * bend - 0.215 * join - 0.132 * square;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2 - 0.12 * length * open);
    ctx.scale(zoom, zoom);
    ctx.rotate(-0.157 * (1 - open));
    // Before the riffle each packet is contiguous. Once the inner edges
    // lift, release alternate leaves bottom-first into the common stack.
    const alternating = t >= 0.214;
    for (let z = 0; z < 52; z++) {
      const side = alternating ? (z % 2 ? 1 : -1) : z < 26 ? -1 : 1;
      const index = alternating ? Math.floor(z / 2) : z % 26;
      const layer = side > 0 ? 26 + index : index;
      const level = layer + (index * 2 + (side > 0 ? 1 : 0) - layer) * ease(t, 0.185, 0.255);
      const depth = 51 - level;
      const drop = 0.285 + (index * 2 + (side > 0 ? 1 : 0)) * 0.00445;
      const release = ease(t, drop, drop + 0.061);
      const curl = 1.19 * bend * (1 - release);
      const spring = 0.704 + z * 0.00212;
      const arch = 1.3 * bridge * (1 - ease(t, spring, spring + 0.088));
      const span = 1 + 2 * gap;
      const steps = arch > 0.001 || curl > 0.001 ? 14 : 1;
      const points = [];
      for (let j = 0; j <= steps; j++) {
        const u = j / steps;
        let run = u - 0.5;
        let rise = 0;
        let shift = gap;
        if (curl > 0.001) {
          // Fixed outer edge, free inner edge. Integrating its tangent keeps
          // the length constant as the corner flexes and springs back.
          run = Math.sin(curl * u) / curl - 0.5;
          rise = (1 - Math.cos(curl * u)) / curl;
        } else if (arch > 0.001) {
          // Both halves share one arch, with a staggered release from below.
          const a = arch * (1 - (2 * u) / span);
          run = (-span * Math.sin(a)) / (2 * arch);
          rise = (span * (Math.cos(a) - Math.cos(arch))) / (2 * arch);
          shift = 0;
        }
        points.push({
          x: side * (shift - run * sin) - vx / 2 - depth * 0.00063 * (1 - open),
          y: side * run * cos * flat - vy / 2 - rise * up + depth * 0.00206,
        });
      }
      const exposed = index === 25 || (t > drop - 0.005 && t < drop + 0.069);
      drawCard(ctx, points, vx, vy, exposed, 0.34 * (arch + curl));
    }
    ctx.restore();
  }

  return async function riffle(deck, geometry) {
    await ready;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const length = geometry.height * 0.82;
    const maxLength = Math.min(length * 1.38, deck.clientWidth * 0.405);
    const width = Math.min(deck.clientWidth, Math.ceil(maxLength * 2.45));
    const height = Math.ceil(maxLength * 1.8);
    const pixelRatio = Math.min(2, Math.max(1.5, devicePixelRatio));
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    canvas.className = 'riffle';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    canvas.style.left = geometry.x + (geometry.width - width) / 2 + 'px';
    canvas.style.top = geometry.y + (geometry.height - height) / 2 + 'px';
    ctx.scale(pixelRatio, pixelRatio);
    deck.append(canvas);
    try {
      const start = performance.now();
      await new Promise((resolve, reject) => {
        function frame(now) {
          const t = Math.min(1, Math.max(0, (now - start) / 2120));
          try {
            render(ctx, t, width, height, length, maxLength);
          } catch (error) {
            reject(error);
            return;
          }
          if (t < 1 && !reduced.matches) requestAnimationFrame(frame);
          else resolve();
        }
        frame(start);
      });
    } finally {
      canvas.remove();
    }
  };
})();
