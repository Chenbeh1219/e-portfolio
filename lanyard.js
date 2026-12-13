(() => {
  const root = document.getElementById('lanyard-root');
  if (!root) return;

  const W = 190;
  const H = 330;
  const anchorX = W / 2;
  const restLen = 92;

  // Build canvas + compact ID card
  const canvas = document.createElement('canvas');
  canvas.className = 'ly-canvas';
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const card = document.createElement('div');
  card.className = 'ly-card';
  card.innerHTML = `
    <div class="ly-slot"></div>
    <img class="ly-photo" src="image/WhatsApp Image 2026-10-11 at 23.28.41.jpeg" alt="Beh Yi Chen">
    <div class="ly-name">Beh Yi Chen</div>
    <div class="ly-role">Data Engineering</div>
    <div class="ly-id">A26CS0073 · UTM</div>
  `;

  root.appendChild(canvas);
  root.appendChild(card);

  // Spring-pendulum state
  let bx = anchorX;
  let by = restLen;
  let vx = 0;
  let vy = 0;
  let angle = 0;
  let vAngle = 0;

  let dragging = false;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  let lastScrollY = window.scrollY;

  // Dragging interaction
  card.addEventListener('pointerdown', (e) => {
    dragging = true;
    card.setPointerCapture(e.pointerId);
    const rect = root.getBoundingClientRect();
    dragOffsetX = (e.clientX - rect.left) - bx;
    dragOffsetY = (e.clientY - rect.top) - by;
  });

  window.addEventListener('pointermove', (e) => {
    const rect = root.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (dragging) {
      const targetX = Math.max(30, Math.min(W - 30, mx - dragOffsetX));
      const targetY = Math.max(45, Math.min(145, my - dragOffsetY));
      vx = (targetX - bx) * 0.35;
      vy = (targetY - by) * 0.35;
      bx = targetX;
      by = targetY;
    } else if (mx >= 0 && mx <= W && my >= 0 && my <= H) {
      // Gentle breeze push when cursor passes near the badge
      const dx = bx - mx;
      const dy = (by + 60) - my;
      const dist = Math.hypot(dx, dy);
      if (dist < 95 && dist > 1) {
        vx += (dx / dist) * 0.35;
      }
    }
  });

  window.addEventListener('pointerup', () => {
    dragging = false;
  });

  // Scroll inertia
  window.addEventListener('scroll', () => {
    const dy = window.scrollY - lastScrollY;
    lastScrollY = window.scrollY;
    if (window.scrollY < window.innerHeight) {
      vx += Math.max(-6, Math.min(6, dy * 0.08));
      vy += Math.min(4, Math.abs(dy) * 0.04);
    }
  }, { passive: true });

  function drawStraps() {
    ctx.clearRect(0, 0, W, H);

    // Back strap (darker sage)
    ctx.beginPath();
    ctx.moveTo(anchorX + 22, -6);
    ctx.quadraticCurveTo(
      anchorX + 12 + (bx - anchorX) * 0.45,
      by * 0.55,
      bx + 3,
      by + 2
    );
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#384232';
    ctx.lineCap = 'round';
    ctx.stroke();

    // Front strap (primary sage)
    ctx.beginPath();
    ctx.moveTo(anchorX - 22, -6);
    ctx.quadraticCurveTo(
      anchorX - 12 + (bx - anchorX) * 0.45,
      by * 0.55,
      bx - 3,
      by + 2
    );
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#46523f';
    ctx.lineCap = 'round';
    ctx.stroke();

    // Metal swivel clip
    ctx.fillStyle = '#8e8b80';
    ctx.fillRect(bx - 6, by - 4, 12, 10);
    ctx.strokeStyle = '#faf8f2';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(bx - 6, by - 4, 12, 10);
  }

  function tick() {
    if (!dragging) {
      // Subtle ambient sway
      const idle = Math.sin(Date.now() * 0.0018) * 0.035;
      const fx = (anchorX - bx) * 0.045 + idle;
      const fy = (restLen - by) * 0.07;

      vx = (vx + fx) * 0.90;
      vy = (vy + fy) * 0.88;
      bx += vx;
      by += vy;
    }

    // Couple card tilt to horizontal velocity + displacement
    const targetAngle = Math.max(-0.32, Math.min(0.32, (bx - anchorX) * -0.0035 - vx * 0.025));
    vAngle = (vAngle + (targetAngle - angle) * 0.14) * 0.82;
    angle += vAngle;

    drawStraps();

    card.style.left = `${bx}px`;
    card.style.top = `${by + 5}px`;
    card.style.transformOrigin = '50% 0px';
    card.style.transform = `translateX(-50%) rotate(${angle}rad)`;

    requestAnimationFrame(tick);
  }

  tick();
})();