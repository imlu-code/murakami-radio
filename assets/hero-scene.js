let THREE;

const hero = document.getElementById('hero');
const canvas = document.getElementById('heroScene');
const heroCopy = hero?.querySelector('.hero-copy');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// 省流量 / 低端设备 / 无 WebGL：直接保留插画，连 670KB 的 three.js 都不下载
const conn = navigator.connection;
const saveData = !!(conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '')));
const lowEnd = (navigator.hardwareConcurrency || 4) <= 2 || (navigator.deviceMemory || 4) < 2;
const supportsWebGL = (() => {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch { return false; }
})();

if (hero && canvas && supportsWebGL && !saveData && !lowEnd) boot();

async function boot() {
  try {
    THREE = await import('./vendor/three.module.min.js');
  } catch (err) {
    console.warn('three.js failed to load, keeping fallback illustration.', err);
    return;
  }
  const small = window.innerWidth < 760;
  const dpr = window.devicePixelRatio || 1;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas, alpha: true,
      antialias: !small || dpr < 2,           // 高 DPR 手机上 MSAA 收益很小、代价很大
      powerPreference: small ? 'default' : 'high-performance'
    });
  } catch (err) {
    console.warn('WebGL unavailable, keeping fallback illustration.', err);
    return;
  }
  init(renderer, small);
}

function init(renderer, small) {
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = small ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false; // 物体只有极小的浮动，阴影按需刷新即可

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  const world = new THREE.Group();
  scene.add(world);

  // ---------- lights ----------
  scene.add(new THREE.HemisphereLight(0xfff4df, 0x8b7a5f, 1.35));
  const keyLight = new THREE.DirectionalLight(0xffefd0, 2.1);
  keyLight.position.set(-3.5, 5, 7.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.setScalar(small ? 512 : 1024);
  keyLight.shadow.camera.left = -6;
  keyLight.shadow.camera.right = 6;
  keyLight.shadow.camera.top = 6;
  keyLight.shadow.camera.bottom = -6;
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 22;
  keyLight.shadow.bias = -0.0008;
  scene.add(keyLight);

  // soft shadow falling on the paper behind the objects
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 14),
    new THREE.ShadowMaterial({ color: 0x40372f, opacity: 0.13 })
  );
  shadowPlane.position.set(0, 0, -2.4);
  shadowPlane.receiveShadow = true;
  world.add(shadowPlane);

  // ---------- helpers ----------
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const makeCanvasTex = (w, h, draw) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    draw(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(maxAniso, 8);
    return tex;
  };

  // ---------- paper-print illustration card ----------
  const card = new THREE.Group();
  const cardW = 3.5;
  const cardH = cardW * (475 / 758);
  const cardBackMat = new THREE.MeshStandardMaterial({ color: 0xfbf7ea, roughness: 0.92, metalness: 0 });
  const cardBack = new THREE.Mesh(new THREE.BoxGeometry(cardW + 0.14, cardH + 0.14, 0.07), cardBackMat);
  cardBack.castShadow = true;
  cardBack.receiveShadow = true;
  card.add(cardBack);

  const edgeLines = new THREE.LineSegments(
    new THREE.EdgesGeometry(cardBack.geometry),
    new THREE.LineBasicMaterial({ color: 0x40372f, transparent: true, opacity: 0.42 })
  );
  card.add(edgeLines);

  const artTex = new THREE.TextureLoader().load('assets/hero-illustration.png', (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(maxAniso, 8);
    artMat.map = tex;
    artMat.needsUpdate = true;
    applyFrame(0, true);
    // 纹理就绪再切换，避免先露出一张空白卡片
    requestAnimationFrame(() => hero.classList.add('webgl-ready'));
  }, undefined, () => {
    canvas.style.display = 'none';
  });
  const artMat = new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, toneMapped: false
  });
  const art = new THREE.Mesh(new THREE.PlaneGeometry(cardW, cardH), artMat);
  art.position.z = 0.038;
  card.add(art);
  world.add(card);

  // ---------- vinyl record ----------
  const vinyl = new THREE.Group();
  const R = 1.5;

  const grooveTex = makeCanvasTex(small ? 512 : 1024, small ? 512 : 1024, (ctx, w) => {
    const g = ctx.createRadialGradient(w / 2, w / 2, w * 0.16, w / 2, w / 2, w / 2);
    g.addColorStop(0, '#2b2a33');
    g.addColorStop(0.55, '#22212a');
    g.addColorStop(1, '#191820');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, w);
    for (let r = w * 0.165; r < w * 0.495; r += 2.4) {
      ctx.beginPath();
      ctx.arc(w / 2, w / 2, r, 0, Math.PI * 2);
      const a = 0.025 + Math.random() * 0.04;
      ctx.strokeStyle = `rgba(255,248,232,${a})`;
      ctx.lineWidth = 0.8 + Math.random() * 0.9;
      ctx.stroke();
    }
    // faint subtle wedge of dust / print texture
    for (let i = 0; i < 120; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = w * (0.18 + Math.random() * 0.3);
      ctx.fillStyle = 'rgba(255,248,232,.06)';
      ctx.fillRect(w / 2 + Math.cos(ang) * rad, w / 2 + Math.sin(ang) * rad, 1.2, 1.2);
    }
  });
  grooveTex.wrapS = grooveTex.wrapT = THREE.ClampToEdgeWrapping;

  const labelTex = makeCanvasTex(512, 512, (ctx, w) => {
    const c = w / 2;
    ctx.clearRect(0, 0, w, w);
    ctx.beginPath(); ctx.arc(c, c, 248, 0, Math.PI * 2);
    ctx.fillStyle = '#ddab63'; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#40372f'; ctx.stroke();
    ctx.beginPath(); ctx.arc(c, c, 236, 0, Math.PI * 2);
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(64,55,47,.5)'; ctx.stroke();
    ctx.fillStyle = '#40372f';
    ctx.textAlign = 'center';
    ctx.font = '600 56px "Hiragino Mincho ProN", "Songti SC", serif';
    ctx.fillText('村上RADIO', c, c - 36);
    ctx.font = '600 20px "SF Mono", Menlo, monospace';
    ctx.fillText('MURAKAMI RADIO · SIDE A', c, c + 6);
    ctx.font = '600 19px "SF Mono", Menlo, monospace';
    ctx.fillText('33⅓ RPM', c, c + 42);
    ctx.font = '600 19px "SF Mono", Menlo, monospace';
    ctx.fillText('80.0 MHz · TOKYO FM', c, c + 76);
    ctx.beginPath(); ctx.arc(c, c, 42, 0, Math.PI * 2);
    ctx.fillStyle = '#b23c1f'; ctx.fill();
    ctx.beginPath(); ctx.arc(c, c, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#fbf7ea'; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#40372f'; ctx.stroke();
  });

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1b1a21, roughness: 0.5, metalness: 0.15 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.06, 96, 1, false), bodyMat);
  body.rotation.x = Math.PI / 2;
  body.castShadow = true;
  vinyl.add(body);

  const spinner = new THREE.Group();
  const discFace = new THREE.Mesh(
    new THREE.CircleGeometry(R - 0.025, 96),
    new THREE.MeshBasicMaterial({ map: grooveTex, toneMapped: false })
  );
  discFace.position.z = 0.033;
  spinner.add(discFace);

  const label = new THREE.Mesh(
    new THREE.CircleGeometry(0.48, 64),
    new THREE.MeshBasicMaterial({ map: labelTex, transparent: true, toneMapped: false })
  );
  label.position.z = 0.041;
  spinner.add(label);
  vinyl.add(spinner);

  const sheenTex = makeCanvasTex(512, 512, (ctx, w) => {
    ctx.clearRect(0, 0, w, w);
    const g = ctx.createLinearGradient(0, w, w, 0);
    g.addColorStop(0.00, 'rgba(255,246,220,0)');
    g.addColorStop(0.22, 'rgba(255,246,220,0.02)');
    g.addColorStop(0.36, 'rgba(255,246,220,0.40)');
    g.addColorStop(0.44, 'rgba(255,246,220,0.06)');
    g.addColorStop(0.60, 'rgba(255,246,220,0.30)');
    g.addColorStop(0.72, 'rgba(255,246,220,0.02)');
    g.addColorStop(1.00, 'rgba(255,246,220,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, w);
  });
  const sheen = new THREE.Mesh(
    new THREE.CircleGeometry(R - 0.03, 96),
    new THREE.MeshBasicMaterial({
      map: sheenTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55, toneMapped: false
    })
  );
  sheen.position.z = 0.037;
  vinyl.add(sheen);
  world.add(vinyl);

  // ---------- sound wave rings ----------
  const waveGroup = new THREE.Group();
  const waves = [];
  const waveColors = [0xcf4f2e, 0xddab63, 0xf4ecd8];
  for (let i = 0; i < 3; i++) {
    const pts = [];
    for (let j = 0; j < 96; j++) {
      const a = (j / 96) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a), Math.sin(a), 0));
    }
    const line = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: waveColors[i], transparent: true, opacity: 0, depthWrite: false })
    );
    line.position.z = 0.02;
    waveGroup.add(line);
    waves.push({ line, offset: i / 3 });
  }
  vinyl.add(waveGroup);

  // ---------- paper tags ----------
  const airTex = makeCanvasTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#cf4f2e';
    ctx.beginPath();
    ctx.roundRect(14, 34, w - 28, h - 68, 8);
    ctx.fill();
    ctx.strokeStyle = '#40372f'; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = '#fbf7ea';
    ctx.textAlign = 'center';
    ctx.font = '600 72px "SF Mono", Menlo, monospace';
    ctx.fillText('ON AIR', w / 2, h / 2 + 24);
    ctx.beginPath(); ctx.arc(88, h / 2, 13, 0, Math.PI * 2); ctx.fillStyle = '#fbf7ea'; ctx.fill();
  });
  const airTag = new THREE.Mesh(
    new THREE.PlaneGeometry(1.05, 0.525),
    new THREE.MeshBasicMaterial({ map: airTex, transparent: true, side: THREE.DoubleSide, toneMapped: false })
  );
  airTag.castShadow = false;
  world.add(airTag);

  const freqTex = makeCanvasTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#fbf7ea';
    ctx.fillRect(4, 4, w - 8, h - 8);
    ctx.strokeStyle = '#40372f'; ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.strokeStyle = 'rgba(64,55,47,.22)'; ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const x = 48 + i * 39;
      ctx.beginPath(); ctx.moveTo(x, h - 46); ctx.lineTo(x, h - 24); ctx.stroke();
    }
    ctx.fillStyle = '#40372f';
    ctx.font = '600 40px "SF Mono", Menlo, monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText('80.0 MHz · TOKYO FM · JFN 38', 44, 88);
    ctx.fillStyle = '#b23c1f';
    ctx.font = '600 26px "SF Mono", Menlo, monospace';
    ctx.fillText('MURAKAMI RADIO · 深夜の周波数', 44, 142);
    ctx.fillStyle = '#cf4f2e';
    ctx.fillRect(520, 22, 7, h - 60);
  });
  const freqTag = new THREE.Mesh(
    new THREE.PlaneGeometry(2.15, 0.54),
    new THREE.MeshBasicMaterial({ map: freqTex, side: THREE.DoubleSide, toneMapped: false })
  );
  world.add(freqTag);

  // vertical red bookmark strip
  const stripTex = makeCanvasTex(128, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#b23c1f';
    ctx.fillRect(28, 12, w - 56, h - 24);
    ctx.fillStyle = '#fbf7ea';
    ctx.textAlign = 'center';
    ctx.font = '600 48px "Hiragino Mincho ProN", "Songti SC", serif';
    ctx.fillText('第', w / 2, 90);
    ctx.fillText('九', w / 2, 170);
    ctx.fillText('十', w / 2, 250);
    ctx.fillText('五', w / 2, 330);
    ctx.fillText('回', w / 2, 410);
  });
  const strip = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 1.36),
    new THREE.MeshBasicMaterial({ map: stripTex, transparent: true, side: THREE.DoubleSide, toneMapped: false })
  );
  world.add(strip);

  // ---------- floating dust motes ----------
  const dustGeo = new THREE.BufferGeometry();
  const dustCount = 42;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 6;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 4;
    dustPos[i * 3 + 2] = -0.8 + Math.random() * 2.2;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: 0x40372f, size: 0.022, transparent: true, opacity: 0.26, depthWrite: false })
  );
  world.add(dust);

  // ---------- layout / interactions ----------
  let mobile = false;
  let worldBaseX = 1.05, worldBaseY = -0.12;
  let pointerTargetX = 0, pointerTargetY = 0;
  let pointerX = 0, pointerY = 0;
  let scrollProgress = 0;
  let spinZ = 0;

  let lastW = 0, lastH = 0, lastDpr = 0;
  function resize() {
    const w = hero.clientWidth;
    const h = hero.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, w < 760 ? 1.5 : 2);
    // 手机地址栏伸缩会频繁触发 resize，尺寸没变就不重建缓冲区
    if (w === lastW && h === lastH && dpr === lastDpr) return;
    lastW = w; lastH = h; lastDpr = dpr;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    renderer.shadowMap.needsUpdate = true;
    const aspect = w / h;
    mobile = w < 760;

    camera.fov = mobile ? 32 : 30;
    camera.aspect = aspect;
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const halfWidthNeeded = mobile ? 2.35 : 4.2;
    const zDist = Math.max(8.4, Math.min(20, halfWidthNeeded / (tanHalf * aspect)));
    camera.position.set(0, 0, zDist);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();

    if (mobile) {
      world.scale.setScalar(0.8);
      worldBaseX = 0.18;
      worldBaseY = -1.55;
      card.position.set(-0.42, 1.25, -0.25);
      card.rotation.set(-0.03, 0.2, -0.02);
      card.scale.setScalar(0.66);
      vinyl.position.set(0.58, -1.05, 0.75);
      vinyl.rotation.set(-0.5, 0.3, -0.12);
      airTag.position.set(1.62, 1.62, 0.95);
      airTag.rotation.set(0.05, -0.12, 0.16);
      airTag.scale.setScalar(0.78);
      freqTag.position.set(-0.1, -2.2, 1.05);
      freqTag.rotation.set(-0.03, 0.08, -0.02);
      freqTag.scale.setScalar(0.82);
      strip.position.set(1.55, 0.55, 0.6);
      strip.rotation.set(0, -0.2, 0.08);
      strip.scale.setScalar(0.8);
    } else {
      world.scale.setScalar(0.78);
      worldBaseX = 1.72;
      worldBaseY = -0.02;
      card.position.set(-0.3, 0.42, -0.25);
      card.rotation.set(-0.05, 0.28, -0.02);
      card.scale.setScalar(1);
      vinyl.position.set(0.68, -0.55, 0.85);
      vinyl.rotation.set(-0.5, 0.3, -0.12);
      airTag.position.set(1.62, 1.42, 1.05);
      airTag.rotation.set(0.05, -0.18, 0.14);
      airTag.scale.setScalar(0.95);
      freqTag.position.set(-0.95, -2.02, 1.02);
      freqTag.rotation.set(-0.04, 0.1, -0.04);
      freqTag.scale.setScalar(0.86);
      strip.position.set(1.72, 0.55, 0.65);
      strip.rotation.set(0, -0.22, 0.08);
      strip.scale.setScalar(0.92);
    }
    card.userData.baseY = card.position.y;
    vinyl.userData.baseY = vinyl.position.y;
    airTag.userData.baseY = airTag.position.y;
    freqTag.userData.baseY = freqTag.position.y;
    applyFrame(0, true);
  }

  function updateScroll() {
    const rect = hero.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -rect.top / rect.height));
    if (p === scrollProgress) return;
    scrollProgress = p;
    if (reduceMotion.matches && visible) applyFrame(0, true);
    if (heroCopy && !reduceMotion.matches) {
      heroCopy.style.transform = `translate3d(0, ${(scrollProgress * 42).toFixed(1)}px, 0)`;
      heroCopy.style.opacity = `${(1 - scrollProgress * 0.6).toFixed(3)}`;
    }
  }
  let scrollQueued = false;
  window.addEventListener('scroll', () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => { scrollQueued = false; updateScroll(); });
  }, { passive: true });

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    pointerTargetX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointerTargetY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  function applyFrame(dt, immediate = false) {
    if (!immediate) {
      pointerX += (pointerTargetX - pointerX) * Math.min(1, dt * 2.6);
      pointerY += (pointerTargetY - pointerY) * Math.min(1, dt * 2.6);
    }
    const time = performance.now() / 1000;

    if (!reduceMotion.matches) {
      spinZ += dt * 0.16;
      spinner.rotation.z = spinZ;
      waves.forEach(({ line, offset }, i) => {
        const phase = (time * 0.26 + offset) % 1;
        const scale = 1.52 + phase * 1.65;
        line.scale.setScalar(scale);
        line.material.opacity = Math.sin(phase * Math.PI) * (i === 0 ? 0.55 : i === 1 ? 0.4 : 0.28);
      });
      airTag.position.y = airTag.userData.baseY + Math.sin(time * 0.8) * 0.035;
      freqTag.position.y = freqTag.userData.baseY + Math.sin(time * 0.65 + 1.2) * 0.02;
      strip.rotation.z = 0.08 + Math.sin(time * 0.5) * 0.02;
      dust.rotation.y = time * 0.025;
      dust.position.y = Math.sin(time * 0.2) * 0.08;
      card.position.y = card.userData.baseY + Math.sin(time * 0.55) * 0.025;
      vinyl.position.y = vinyl.userData.baseY + Math.sin(time * 0.6 + 0.8) * 0.025;
    }

    world.position.x = worldBaseX + pointerX * 0.14;
    world.position.y = worldBaseY - pointerY * 0.1 - scrollProgress * 0.4;
    world.rotation.y = pointerX * 0.12 + scrollProgress * 0.18;
    world.rotation.x = -pointerY * 0.06;
    camera.position.x = pointerX * 0.38;
    camera.position.y = -pointerY * 0.28;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }

  let raf = null;
  let visible = true;
  let lastTime = 0;
  function loop(now) {
    raf = null;
    if (!visible) return;
    // 移动端限 30fps：动画都很慢，肉眼无差，省一半 GPU/电量
    if (mobile && lastTime && now - lastTime < 1000 / 30 - 2) { raf = requestAnimationFrame(loop); return; }
    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
    lastTime = now;
    applyFrame(dt);
    raf = requestAnimationFrame(loop);
  }
  function start() {
    if (reduceMotion.matches) {
      applyFrame(0, true);
      return;
    }
    if (!raf && visible && !document.hidden) {
      lastTime = 0;
      raf = requestAnimationFrame(loop);
    }
  }
  function stop() {
    if (raf) { cancelAnimationFrame(raf); raf = null; }
  }

  const io = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) start(); else stop();
  }, { threshold: 0.01 });
  io.observe(hero);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop(); else if (visible) start();
  });
  reduceMotion.addEventListener?.('change', () => { stop(); updateScroll(); start(); });
  let resizeRaf = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(resize);
  });

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    stop();
    hero.classList.remove('webgl-ready');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lastW = 0;
    resize();
    hero.classList.add('webgl-ready');
    start();
  });

  resize();
  updateScroll();
  start();
}
