(() => {
  // 1. Preloader
  const intro = document.getElementById('intro');
  window.addEventListener('load', () => {
    setTimeout(() => intro && intro.classList.add('done'), 420);
  });

  // 2. Scroll Progress Rails & Active Nav
  const p1 = document.getElementById('progress');
  const p2 = document.getElementById('progress2');
  const navLinks = [...document.querySelectorAll('nav .nav-link')];
  const sections = navLinks.map(a => document.getElementById(a.dataset.sec)).filter(Boolean);

  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (p1) p1.style.transform = `scaleY(${ratio})`;
    if (p2) p2.style.transform = `scaleY(${ratio})`;

    const mid = window.scrollY + window.innerHeight * 0.38;
    let activeId = 'home';
    for (const sec of sections) {
      if (sec.offsetTop <= mid) activeId = sec.id;
    }
    navLinks.forEach(a => a.classList.toggle('active', a.dataset.sec === activeId));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 3. Liquid Glass Pointer Sheen
  document.addEventListener('pointermove', e => {
    document.querySelectorAll('.glass').forEach(el => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  }, { passive: true });

  // 4. Reveal Observer + Stat Count-Up
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('built');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('[data-build]').forEach(el => io.observe(el));

  document.querySelectorAll('.stat[data-count]').forEach(card => {
    const target = parseFloat(card.dataset.count);
    const dec = parseInt(card.dataset.decimals || '0', 10);
    const suffix = card.dataset.suffix || '';
    const numEl = card.querySelector('.num');
    let cur = 0;
    const step = () => {
      cur += (target - cur) * 0.14;
      if (Math.abs(target - cur) < 0.02) {
        numEl.textContent = target.toFixed(dec) + suffix;
        return;
      }
      numEl.textContent = cur.toFixed(dec) + suffix;
      requestAnimationFrame(step);
    };
    setTimeout(step, 550);
  });

  // 5. Crew of Cursors Overlay (outer margins only on desktop so it never overlaps portrait/text)
  const crew = document.getElementById('crew');
  if (crew) {
    const ctx = crew.getContext('2d');
    const agents = [
      { label: 'Features', color: '#ffd166', x: 0.04, y: 0.20, vx: 0.00014, vy: 0.00018, minX: 0.02, maxX: 0.09, minY: 0.14, maxY: 0.34 },
      { label: 'Model', color: '#ff5d8f', x: 0.91, y: 0.28, vx: -0.00014, vy: 0.00020, minX: 0.88, maxX: 0.95, minY: 0.16, maxY: 0.44 },
      { label: 'Data', color: '#4ea8de', x: 0.92, y: 0.78, vx: -0.00012, vy: -0.00018, minX: 0.89, maxX: 0.95, minY: 0.68, maxY: 0.86 }
    ];
    const resizeCrew = () => {
      crew.width = window.innerWidth;
      crew.height = window.innerHeight;
    };
    window.addEventListener('resize', resizeCrew);
    resizeCrew();

    function drawCrew() {
      ctx.clearRect(0, 0, crew.width, crew.height);
      if (window.innerWidth > 1200) {
        agents.forEach(a => {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < a.minX || a.x > a.maxX) a.vx *= -1;
          if (a.y < a.minY || a.y > a.maxY) a.vy *= -1;
          const px = a.x * crew.width;
          const py = a.y * crew.height;

          ctx.save();
          ctx.globalAlpha = 0.82;
          ctx.translate(px, py);
          ctx.fillStyle = a.color;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(14, 7);
          ctx.lineTo(7, 15);
          ctx.closePath();
          ctx.fill();

          ctx.font = '600 11px Instrument Sans, sans-serif';
          const tw = ctx.measureText(a.label).width;
          ctx.fillStyle = a.color;
          ctx.beginPath();
          ctx.roundRect(12, 12, tw + 12, 20, 6);
          ctx.fill();
          ctx.fillStyle = '#160304';
          ctx.fillText(a.label, 18, 26);
          ctx.restore();
        });
      }
      requestAnimationFrame(drawCrew);
    }
    drawCrew();
  }

  // 6. About Floating Code Editor Canvas
  const desk = document.getElementById('desk-code');
  if (desk) {
    const dctx = desk.getContext('2d');
    const lines = [
      'from sklearn.ensemble import RandomForestRegressor',
      'mu0 = RandomForestRegressor().fit(X_ctrl, y_ctrl)',
      'mu1 = RandomForestRegressor().fit(X_trt, y_trt)',
      'ite = mu1.predict(X_test) - mu0.predict(X_test)',
      'ate = ite.mean()  # Causal lift estimate',
      'print(f"Qini Uplift ATE: +{ate:.3f}")'
    ];
    let tick = 0;
    function drawDesk() {
      const w = desk.width = desk.clientWidth || 420;
      const h = desk.height = desk.clientHeight || 210;
      dctx.fillStyle = '#0c0506';
      dctx.fillRect(0, 0, w, h);

      // Subtle red glow
      const g = dctx.createRadialGradient(w * 0.8, h * 0.2, 10, w * 0.8, h * 0.2, 180);
      g.addColorStop(0, 'rgba(255,42,35,0.28)');
      g.addColorStop(1, 'transparent');
      dctx.fillStyle = g;
      dctx.fillRect(0, 0, w, h);

      // Window dots
      ['#ff5f56', '#ffbd2e', '#27c93f'].forEach((c, i) => {
        dctx.fillStyle = c;
        dctx.beginPath();
        dctx.arc(22 + i * 16, 20, 4.5, 0, Math.PI * 2);
        dctx.fill();
      });

      dctx.font = '12.5px Consolas, monospace';
      const visible = Math.floor((tick / 28) % (lines.length + 2));
      lines.forEach((ln, i) => {
        if (i <= visible) {
          dctx.fillStyle = i === 4 ? '#ff8a80' : i === 5 ? '#ffd166' : '#fff6f2';
          dctx.fillText(ln, 20, 54 + i * 24);
        }
      });
      tick++;
      requestAnimationFrame(drawDesk);
    }
    drawDesk();
  }

  // 7. 3D Orbital Carousel
  const orbitWrap = document.getElementById('orbit-wrap');
  const orbitCanvas = document.getElementById('orbit');
  const cards = [...document.querySelectorAll('.pc')];
  if (orbitWrap && orbitCanvas && cards.length) {
    const octx = orbitCanvas.getContext('2d');
    let activeIdx = 0;
    let dragStartX = null;

    function layoutOrbit() {
      const w = orbitCanvas.width = orbitWrap.clientWidth;
      const h = orbitCanvas.height = orbitWrap.clientHeight;
      octx.clearRect(0, 0, w, h);

      octx.strokeStyle = 'rgba(255, 42, 35, 0.45)';
      octx.lineWidth = 2;
      octx.beginPath();
      octx.ellipse(w / 2, h / 2, Math.min(w * 0.4, 420), 115, 0, 0, Math.PI * 2);
      octx.stroke();

      octx.strokeStyle = 'rgba(255, 138, 128, 0.18)';
      octx.lineWidth = 1;
      octx.beginPath();
      octx.ellipse(w / 2, h / 2, Math.min(w * 0.34, 340), 82, 0, 0, Math.PI * 2);
      octx.stroke();

      const n = cards.length;
      cards.forEach((card, i) => {
        const rel = ((i - activeIdx) + n) % n;
        const angle = (rel / n) * Math.PI * 2;
        const x = Math.sin(angle) * Math.min(w * 0.28, 320);
        const z = Math.cos(angle);
        const scale = 0.78 + (z + 1) * 0.14;
        card.style.transform = `translate3d(${x}px, ${-z * 14}px, 0) scale(${scale})`;
        card.style.opacity = z > -0.2 ? 1 : 0.55;
        card.style.zIndex = Math.round((z + 2) * 10);
        card.classList.toggle('active', i === activeIdx);
      });
    }

    cards.forEach((c, i) => c.addEventListener('click', () => {
      activeIdx = i;
      layoutOrbit();
    }));
    orbitWrap.addEventListener('pointerdown', e => { dragStartX = e.clientX; });
    orbitWrap.addEventListener('pointerup', e => {
      if (dragStartX === null) return;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 40) {
        activeIdx = (activeIdx + (dx < 0 ? 1 : cards.length - 1)) % cards.length;
        layoutOrbit();
      }
      dragStartX = null;
    });
    window.addEventListener('resize', layoutOrbit);
    layoutOrbit();
  }

  // 8. Demo Toggles & Interactive Canvases
  const demos = [...document.querySelectorAll('.demo')];
  document.querySelectorAll('.demo-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.demo);
      const isHidden = target.hidden;
      demos.forEach(d => d.hidden = true);
      if (isHidden) {
        target.hidden = false;
        target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        drawQini();
        drawParcel(parcelStage);
      }
    });
  });
  document.querySelectorAll('.demo-close').forEach(btn => {
    btn.addEventListener('click', () => btn.closest('.demo').hidden = true);
  });

  // Demo 1: Qini Curve
  const qiniCanvas = document.getElementById('qini-canvas');
  const upliftPct = document.getElementById('uplift-pct');
  const upliftPctVal = document.getElementById('uplift-pct-val');
  const upliftVerdict = document.getElementById('uplift-verdict');
  let upliftMode = 'tlearner';

  function drawQini() {
    if (!qiniCanvas) return;
    const ctx = qiniCanvas.getContext('2d');
    const w = qiniCanvas.width, h = qiniCanvas.height;
    const pct = parseInt(upliftPct.value, 10) / 100;
    upliftPctVal.textContent = `${Math.round(pct * 100)}%`;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#070304';
    ctx.fillRect(0, 0, w, h);

    // Random baseline
    ctx.strokeStyle = '#7a5553';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(40, h - 30);
    ctx.lineTo(w - 30, 30);
    ctx.stroke();
    ctx.setLineDash([]);

    // T-Learner Qini curve
    ctx.strokeStyle = '#ff2a23';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let t = 0; t <= 1; t += 0.02) {
      const x = 40 + t * (w - 70);
      const lift = upliftMode === 'tlearner'
        ? Math.pow(t, 0.55) * (h - 60)
        : t * (h - 60);
      const y = (h - 30) - lift;
      if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Cutoff marker
    const cx = 40 + pct * (w - 70);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, 20);
    ctx.lineTo(cx, h - 20);
    ctx.stroke();

    const gain = upliftMode === 'tlearner'
      ? (Math.pow(pct, 0.55) * 42).toFixed(1)
      : (pct * 18).toFixed(1);
    const roi = upliftMode === 'tlearner' ? (3.6 - pct * 1.1).toFixed(1) : '1.1';
    upliftVerdict.textContent = `${upliftMode === 'tlearner' ? 'T-Learner' : 'Random'} @ ${Math.round(pct * 100)}% budget: +${gain}% incremental lift (${roi}x simulated ROI).`;
  }
  if (upliftPct) upliftPct.addEventListener('input', drawQini);
  document.getElementById('mode-tlearner')?.addEventListener('click', () => { upliftMode = 'tlearner'; drawQini(); });
  document.getElementById('mode-random')?.addEventListener('click', () => { upliftMode = 'random'; drawQini(); });

  // Demo 2: PARCEL-AI
  const parcelCanvas = document.getElementById('parcel-canvas');
  const parcelVerdict = document.getElementById('parcel-verdict');
  let parcelStage = 'raw';

  function drawParcel(stage) {
    parcelStage = stage;
    if (!parcelCanvas) return;
    const ctx = parcelCanvas.getContext('2d');
    const w = parcelCanvas.width, h = parcelCanvas.height;
    ctx.fillStyle = '#10140f';
    ctx.fillRect(0, 0, w, h);

    // Draw synthetic aerial plots
    const plots = [
      [[60, 40], [210, 35], [200, 140], [55, 135]],
      [[220, 35], [410, 45], [395, 150], [210, 140]],
      [[420, 45], [580, 50], [570, 210], [405, 195]],
      [[55, 145], [220, 150], [215, 230], [50, 225]],
      [[230, 150], [395, 160], [390, 230], [225, 230]]
    ];

    plots.forEach((poly, idx) => {
      ctx.beginPath();
      poly.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
      ctx.closePath();

      if (stage === 'raw') {
        ctx.fillStyle = idx % 2 === 0 ? '#24331f' : '#2d3b23';
        ctx.fill();
        ctx.strokeStyle = '#3b4a32';
        ctx.lineWidth = 1;
        ctx.stroke();
      } else if (stage === 'mask') {
        ctx.fillStyle = 'rgba(255, 42, 35, 0.32)';
        ctx.fill();
        ctx.strokeStyle = '#ff6a5f';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(78, 168, 222, 0.18)';
        ctx.fill();
        ctx.strokeStyle = '#4ea8de';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#fff6f2';
        ctx.font = '600 11px Consolas, monospace';
        ctx.fillText(`PARCEL #0${idx + 1}`, poly[0][0] + 14, poly[0][1] + 28);
      }
    });

    const msgs = {
      raw: 'Stage 1: High-res UAV orthomosaic loaded via OpenDroneMap (0.04 m/px GSD).',
      mask: 'Stage 2: SegFormer-B2 semantic segmentation extracted 5 parcel boundaries.',
      geojson: 'Stage 3: ArcGIS topology validated — exported 5 clean polygons to GeoJSON/GeoPackage.'
    };
    parcelVerdict.textContent = msgs[stage];
  }
  document.querySelectorAll('[data-stage]').forEach(btn => {
    btn.addEventListener('click', () => drawParcel(btn.dataset.stage));
  });

  // Demo 3: Multi-Disease Risk
  let activeDisease = 'heart';
  const dAge = document.getElementById('d-age');
  const dBio = document.getElementById('d-bio');
  const dLife = document.getElementById('d-life');
  const dVerdict = document.getElementById('disease-verdict');

  function updateDisease() {
    if (!dAge || !dBio || !dLife) return;
    const age = parseInt(dAge.value, 10);
    const bio = parseInt(dBio.value, 10);
    const life = parseInt(dLife.value, 10);
    document.getElementById('d-age-val').textContent = age;
    document.getElementById('d-bio-val').textContent = `${bio}%`;
    document.getElementById('d-life-val').textContent = `${life}%`;

    const score = Math.min(98, Math.round(age * 0.45 + bio * 0.42 + life * 0.25));
    const tier = score >= 65 ? 'High' : score >= 40 ? 'Moderate' : 'Low';
    const label = activeDisease === 'heart' ? 'Heart Disease' : activeDisease === 'stroke' ? 'Stroke' : 'Asthma';
    dVerdict.textContent = `${label} Risk: ${score}% (${tier}) — Missing-value imputation & min-max normalization active.`;
  }
  [dAge, dBio, dLife].forEach(el => el && el.addEventListener('input', updateDisease));
  document.querySelectorAll('.disease-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeDisease = btn.dataset.disease;
      updateDisease();
    });
  });

  // 9. Journey Curved Bezier Path
  const pathCanvas = document.getElementById('path');
  if (pathCanvas) {
    const pctx = pathCanvas.getContext('2d');
    function drawJourneyPath() {
      const road = pathCanvas.parentElement;
      const w = pathCanvas.width = road.clientWidth;
      const h = pathCanvas.height = road.clientHeight;
      pctx.clearRect(0, 0, w, h);
      if (window.innerWidth <= 900) return;

      const dots = [...road.querySelectorAll('i')];
      const rRect = road.getBoundingClientRect();
      const pts = dots.map(dot => {
        const d = dot.getBoundingClientRect();
        return { x: d.left - rRect.left + d.width / 2, y: d.top - rRect.top + d.height / 2 };
      });
      if (pts.length < 2) return;

      pctx.strokeStyle = '#ff2a23';
      pctx.lineWidth = 3;
      pctx.shadowColor = '#ff2a23';
      pctx.shadowBlur = 16;
      pctx.beginPath();
      pctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 0; i < pts.length - 1; i++) {
        const midX = (pts[i].x + pts[i + 1].x) / 2;
        pctx.bezierCurveTo(midX, pts[i].y, midX, pts[i + 1].y, pts[i + 1].x, pts[i + 1].y);
      }
      pctx.stroke();
    }
    window.addEventListener('resize', drawJourneyPath);
    setTimeout(drawJourneyPath, 300);
  }

  // 10. 3D Rotating Sphere of Cursor Triangles (#team)
  const teamCanvas = document.getElementById('team');
  if (teamCanvas) {
    const tctx = teamCanvas.getContext('2d');
    const colors = ['#ff2a23', '#ffd166', '#4ea8de', '#ff5d8f', '#80ed99', '#c77dff', '#fff6f2'];
    const pts = [];
    const N = 76;
    const phi = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = phi * i;
      pts.push({
        x: Math.cos(theta) * r,
        y,
        z: Math.sin(theta) * r,
        c: colors[i % colors.length]
      });
    }
    let rotY = 0;
    function drawTeam() {
      const w = teamCanvas.width, h = teamCanvas.height;
      tctx.clearRect(0, 0, w, h);
      rotY += 0.006;

      const proj = pts.map(p => {
        const x1 = p.x * Math.cos(rotY) - p.z * Math.sin(rotY);
        const z1 = p.x * Math.sin(rotY) + p.z * Math.cos(rotY);
        return { x: x1, y: p.y, z: z1, c: p.c };
      }).sort((a, b) => a.z - b.z);

      proj.forEach(p => {
        const scale = 0.55 + (p.z + 1) * 0.45;
        const sx = w / 2 + p.x * 165;
        const sy = h / 2 + p.y * 165;
        tctx.save();
        tctx.translate(sx, sy);
        tctx.scale(scale, scale);
        tctx.globalAlpha = 0.35 + (p.z + 1) * 0.32;
        tctx.fillStyle = p.c;
        tctx.beginPath();
        tctx.moveTo(0, -8);
        tctx.lineTo(10, 4);
        tctx.lineTo(-4, 9);
        tctx.closePath();
        tctx.fill();
        tctx.restore();
      });
      requestAnimationFrame(drawTeam);
    }
    drawTeam();
  }

  // 11. Modals, Copy Email, Visitor Form & Live IST Clock
  const paper = document.getElementById('paper');
  document.querySelectorAll('.cert-thumb').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('paper-issuer').textContent = btn.dataset.certIssuer;
      document.getElementById('paper-title').textContent = btn.dataset.certTitle;
      document.getElementById('paper-detail').textContent = btn.dataset.certDetail;
      paper.showModal();
    });
  });
  document.getElementById('paper-close')?.addEventListener('click', () => paper.close());

  const ask = document.getElementById('ask');
  document.getElementById('open-resume')?.addEventListener('click', () => ask.showModal());
  document.getElementById('ask-close')?.addEventListener('click', () => ask.close());

  const copyBtn = document.getElementById('copy-email');
  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('madeehat0717@gmail.com');
      copyBtn.textContent = 'Copied!';
      setTimeout(() => copyBtn.textContent = 'Copy my email', 2000);
    } catch {
      copyBtn.textContent = 'madeehat0717@gmail.com';
    }
  });

  const hiForm = document.getElementById('hi');
  const hiStatus = document.getElementById('hi-status');
  hiForm?.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('v-name').value.trim();
    const org = document.getElementById('v-org').value.trim();
    hiStatus.textContent = `Thanks ${name} (${org})! Your note is logged — feel free to reach out on Email or WhatsApp anytime.`;
    hiForm.reset();
  });

  const clockEl = document.getElementById('ist-clock');
  function updateClock() {
    if (!clockEl) return;
    const now = new Date();
    const ist = now.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour12: false });
    clockEl.textContent = `KARNATAKA, ${ist} IST`;
  }
  setInterval(updateClock, 1000);
  updateClock();
})();
