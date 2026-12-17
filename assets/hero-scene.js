// 首屏写实唱机（Three.js）。低端设备 / 省流量 / 无 WebGL 时保留静态插画，不下载 three.js。
const wrap = document.getElementById('deck3d');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const conn = navigator.connection;
const saveData = !!(conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '')));
const lowEnd = (navigator.hardwareConcurrency || 4) <= 2 || (navigator.deviceMemory || 4) < 2;
const supportsWebGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();

const fallback = () => { wrap?.classList.add('no-webgl'); const c = wrap?.querySelector('.hero-fallback'); if (c && window.MR_ART) MR_ART.halftone(c); };
if (wrap && supportsWebGL && !saveData && !lowEnd) boot(); else fallback();

async function boot() {
  let THREE;
  try { THREE = await import('./vendor/three.module.min.js'); }
  catch (err) { console.warn('three.js failed to load, keeping fallback.', err); fallback(); return; }
  try { run(THREE); }
  catch (err) { console.warn('3D scene failed, keeping fallback.', err); wrap.classList.remove('ready'); fallback(); }
}

function run(THREE) {
  const canvas = wrap.querySelector('canvas');
  const small = innerWidth < 760;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);

  // ---------- 环境反射：暗房间 + 几块暖色柔光箱，给黑胶长条高光 ----------
  {
    const env = new THREE.Scene();
    env.add(new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: 0x0b0b0d, side: THREE.BackSide })));
    const panel = (w, h, c, x, y, z, ry = 0, rx = 0) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m);
    };
    panel(10, 1.2, [6, 4.6, 3], -3, 9, -2, 0, Math.PI / 2.2);
    panel(2.5, 8, [3.2, 2.4, 1.6], -10, 4, 3, Math.PI / 2);
    panel(6, 0.6, [1.2, 1.4, 1.6], 6, 6, -8, -0.5);
    panel(3, 3, [0.8, 0.5, 0.3], 8, 2, 6, -Math.PI / 2);
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, 0.03).texture;
  }

  // ---------- 灯光 ----------
  const key = new THREE.SpotLight(0xffd9a8, 60, 30, 0.55, 0.6, 1.6);
  key.position.set(-3.5, 7.5, 3);
  key.target.position.set(0.2, 0, 0);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(small ? 1024 : 2048);
  key.shadow.bias = -0.0004;
  key.shadow.radius = 6;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0x9fb6d0, 0.8);
  rim.position.set(5, 3, -5);
  const amb = new THREE.AmbientLight(0x2a2420, 0.6);
  scene.add(rim, amb);
  // 关灯模式：环境光与轮廓光几乎熄灭，聚光灯收窄变暖，反射环境变暗
  const LIGHT = { day: { key: 60, angle: 0.55, rim: 0.8, amb: 0.6, env: 1 }, night: { key: 85, angle: 0.36, rim: 0.12, amb: 0.04, env: 0.35 } };
  let darkT = window.MR_DARK ? 1 : 0, darkGoal = darkT;
  addEventListener('mr:lights', e => { darkGoal = e.detail ? 1 : 0; if (typeof frame === 'function' && reduceMotion.matches) { darkT = darkGoal; frame(performance.now()); } });
  const applyLights = () => {
    const L = (a, b) => a + (b - a) * darkT, d = LIGHT.day, n = LIGHT.night;
    key.intensity = L(d.key, n.key); key.angle = L(d.angle, n.angle);
    rim.intensity = L(d.rim, n.rim); amb.intensity = L(d.amb, n.amb);
    scene.environmentIntensity = L(d.env, n.env);
  };

  const tex = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  };

  // ---------- 唱机底座：胡桃木 ----------
  const woodTex = tex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#3a2416'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const y = Math.random() * h, a = Math.random() * 0.18;
      g.strokeStyle = Math.random() < .5 ? 'rgba(20,10,4,' + a + ')' : 'rgba(120,74,40,' + a + ')';
      g.lineWidth = 0.5 + Math.random() * 3;
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.006 + i) * 6);
      g.stroke();
    }
  });
  woodTex.colorSpace = THREE.SRGBColorSpace;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.38, 4.1),
    new THREE.MeshPhysicalMaterial({ map: woodTex, roughness: 0.45, clearcoat: 0.7, clearcoatRoughness: 0.25 }));
  plinth.position.set(0.35, -0.19, -0.05);
  plinth.castShadow = plinth.receiveShadow = true;
  scene.add(plinth);
  const topPlate = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.02, 3.9),
    new THREE.MeshPhysicalMaterial({ color: 0x17171a, roughness: 0.35, metalness: 0.6 }));
  topPlate.position.set(0.35, 0.01, -0.05); topPlate.receiveShadow = true;
  scene.add(topPlate);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.55 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.38; ground.receiveShadow = true;
  scene.add(ground);

  // ---------- 唱盘：铝，边缘带频闪点 ----------
  const strobe = tex(2048, 64, (g, w, h) => {
    g.fillStyle = '#b9bcc2'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#55585e';
    for (let i = 0; i < 180; i++) g.fillRect(i * w / 180, 18, w / 360, 28);
  });
  const platterMat = new THREE.MeshPhysicalMaterial({ color: 0xc8cbd0, metalness: 1, roughness: 0.28 });
  const spin = new THREE.Group(); spin.position.y = 0.02; scene.add(spin);
  const platter = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.6, 0.13, 128),
    [new THREE.MeshPhysicalMaterial({ map: strobe, metalness: 1, roughness: 0.3 }), platterMat, platterMat]);
  platter.position.y = 0.065; platter.castShadow = true; platter.receiveShadow = true;
  spin.add(platter);
  const mat = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.52, 0.01, 128), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.95 }));
  mat.position.y = 0.135; spin.add(mat);

  // ---------- 黑胶：程序生成的唱纹法线贴图 ----------
  const R = 1.5, N = small ? 1024 : 1536;
  const grooveNormal = (() => {
    const c = document.createElement('canvas'); c.width = c.height = N;
    const g = c.getContext('2d'), img = g.createImageData(N, N), d = img.data;
    const gaps = [0.47, 0.6, 0.71, 0.82, 0.9]; // 曲目之间的平滑间隔
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const ux = (x + .5) / N * 2 - 1, uy = (y + .5) / N * 2 - 1;
      const r = Math.hypot(ux, uy);
      let slope = 0;
      if (r > 0.355 && r < 0.975) {
        let k = 0.55;
        for (const gp of gaps) if (Math.abs(r - gp) < 0.006) k = 0.04;
        slope = Math.cos(r * N * 1.15) * k + (Math.random() - .5) * 0.08;
      } else if (r >= 0.33 && r <= 0.355) slope = Math.cos(r * 900) * 0.12;
      const ix = r ? ux / r : 0, iy = r ? uy / r : 0;
      let nx = -slope * ix, ny = slope * iy, nz = 1;
      const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      const i = (y * N + x) * 4;
      d[i] = (nx * .5 + .5) * 255; d[i + 1] = (ny * .5 + .5) * 255; d[i + 2] = (nz * .5 + .5) * 255; d[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c); t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  })();
  const vinylTop = new THREE.MeshPhysicalMaterial({
    color: 0x060607, roughness: 0.32, metalness: 0, normalMap: grooveNormal, normalScale: new THREE.Vector2(1.4, 1.4),
    clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.3, sheenColor: 0x332a22, envMapIntensity: 1.4
  });
  const vinylEdge = new THREE.MeshPhysicalMaterial({ color: 0x08080a, roughness: 0.2, clearcoat: 1 });
  const record = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.022, 160), [vinylEdge, vinylTop, vinylTop]);
  record.position.y = 0.152; record.castShadow = true; record.receiveShadow = true;
  spin.add(record);

  const labelTex = tex(1024, 1024, (g, w) => {
    const c = w / 2;
    const grd = g.createRadialGradient(c, c, 60, c, c, c);
    grd.addColorStop(0, '#efe5cb'); grd.addColorStop(1, '#d9c9a2');
    g.fillStyle = grd; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 9000; i++) { g.fillStyle = 'rgba(90,70,40,' + Math.random() * .07 + ')'; g.fillRect(Math.random() * w, Math.random() * w, 1.5, 1.5); }
    for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(80,60,30,.08)'; g.beginPath(); const a0 = Math.random() * 6; g.arc(c, c, 120 + Math.random() * 380, a0, a0 + .6); g.stroke(); }
    g.strokeStyle = '#4a3f33'; g.lineWidth = 3; g.beginPath(); g.arc(c, c, c - 28, 0, 7); g.stroke();
    g.lineWidth = 1; g.beginPath(); g.arc(c, c, c - 42, 0, 7); g.stroke();
    g.fillStyle = 'rgba(60,74,72,.8)';
    for (let y = 0; y < 300; y += 9) for (let x = 0; x < 300; x += 9) {
      const dx = x - 150, dy = y - 110, r = Math.hypot(dx, dy * 1.1);
      let a = r < 80 ? (1 - r / 80) : 0;
      if (Math.abs(dx) < 4 && y > 180) a = .9;
      if (a > .05) { g.beginPath(); g.arc(c - 150 + x, 130 + y, 4 * Math.sqrt(a), 0, 7); g.fill(); }
    }
    g.fillStyle = '#3c3428'; g.textAlign = 'center';
    g.font = '500 64px "Hiragino Mincho ProN","Songti SC",serif'; g.fillText('村上RADIO', c, c + 150);
    g.font = 'italic 28px Georgia,serif'; g.fillText('Murakami Records · Long Playing', c, c + 200);
    g.font = '22px Georgia,serif'; g.fillText('SIDE A  ·  33⅓  ·  Nº 095', c, c + 245);
    g.save(); g.translate(c, c); g.font = '18px Georgia,serif';
    const txt = 'TOKYO FM 80.0 MHz · HIGH FIDELITY · MADE IN TOKYO · ';
    for (let i = 0; i < txt.length; i++) { g.save(); g.rotate(i / txt.length * Math.PI * 2); g.fillText(txt[i], 0, -c + 70); g.restore(); }
    g.restore();
  });
  labelTex.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Mesh(new THREE.CircleGeometry(0.5, 96), new THREE.MeshPhysicalMaterial({ map: labelTex, roughness: 0.75 }));
  label.rotation.x = -Math.PI / 2; label.position.y = 0.1635; label.receiveShadow = true;
  spin.add(label);
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 32), new THREE.MeshPhysicalMaterial({ color: 0xdddddd, metalness: 1, roughness: 0.12 }));
  spindle.position.y = 0.2; spin.add(spindle);

  // ---------- 唱臂 ----------
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xe6e6ea, metalness: 1, roughness: 0.12 });
  const dark = new THREE.MeshPhysicalMaterial({ color: 0x1a1a1d, metalness: 0.4, roughness: 0.4 });
  const P = new THREE.Vector3(2.0, 0, -1.3);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.12, 64), chrome);
  base.position.set(P.x, 0.08, P.z); base.castShadow = true; scene.add(base);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.32, 32), chrome);
  post.position.set(P.x, 0.28, P.z); scene.add(post);
  const armYaw = new THREE.Group(); armYaw.position.set(P.x, 0.36, P.z); scene.add(armYaw);
  const armLift = new THREE.Group(); armYaw.add(armLift);
  const L = 2.3;
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, L, 24), chrome);
  tube.rotation.z = Math.PI / 2; tube.position.x = L / 2; tube.castShadow = true; armLift.add(tube);
  const cw = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.26, 48), chrome);
  cw.rotation.z = Math.PI / 2; cw.position.x = -0.42; cw.castShadow = true; armLift.add(cw);
  const shell = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.17), dark);
  shell.position.set(L + 0.08, -0.03, 0); shell.rotation.y = 0.35; shell.castShadow = true; armLift.add(shell);
  const cart = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.1), new THREE.MeshPhysicalMaterial({ color: 0xb23c1f, roughness: 0.35, clearcoat: 1 }));
  cart.position.set(L + 0.08, -0.1, 0); cart.rotation.y = 0.35; cart.castShadow = true; armLift.add(cart);
  const rest = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.3, 16), dark);
  rest.position.set(P.x + 0.1, 0.17, P.z + 2.3); scene.add(rest);

  // ---------- 状态 / 动画 ----------
  const PLAY_YAW = -THREE.MathUtils.degToRad(116), REST_YAW = -THREE.MathUtils.degToRad(90);
  let playing = false, speed = 0, yaw = REST_YAW, lift = 0.1, introT = 0;
  let px = 0, py = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; });
  const btn = document.getElementById('tg'), st = document.getElementById('st');
  const setDeck = (on, fromUser) => {
    playing = on;
    btn.textContent = on ? '❚❚' : '▶';
    btn.setAttribute('aria-label', on ? '抬起唱针（暂停）' : '放下唱针（播放）');
    st.textContent = on ? 'PLAYING' : '放下唱针';
    if (fromUser) dispatchEvent(new CustomEvent('mr:deck', { detail: on }));
    if (reduceMotion.matches) { yaw = on ? PLAY_YAW : REST_YAW; lift = on ? 0 : 0.12; frame(performance.now()); }
  };
  btn.onclick = () => setDeck(!playing, true);
  canvas.style.cursor = 'pointer';
  canvas.addEventListener('click', () => setDeck(!playing, true));
  addEventListener('mr:audio', e => setDeck(e.detail, false));

  function resize() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(wrap); resize();

  const RPM = 33.333 / 60 * Math.PI * 2;
  let last = performance.now();
  const frame = now => {
    darkT += (darkGoal - darkT) * 0.06; if (Math.abs(darkGoal - darkT) < 0.002) darkT = darkGoal; applyLights();
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    introT = Math.min(1, introT + dt * 0.5);
    // 先放下唱臂，再起转
    const target = playing && introT > 0.3 ? 1 : 0;
    speed += (target - speed) * dt * (target ? 1.2 : 0.8);
    spin.rotation.y -= RPM * speed * dt;
    const wantYaw = playing && introT > 0.15 ? PLAY_YAW : REST_YAW;
    yaw += (wantYaw - yaw) * dt * 1.6;
    const near = Math.abs(yaw - wantYaw) < 0.01;
    const wantLift = playing && near ? 0 : 0.12;
    lift += (wantLift - lift) * dt * 3;
    armYaw.rotation.y = yaw;
    armLift.rotation.z = lift * 0.6;
    armLift.position.y = lift * 0.3 + (speed > 0.5 ? Math.sin(now * 0.0035) * 0.0015 : 0);

    px += (tx - px) * dt * 2; py += (ty - py) * dt * 2;
    const az = -0.35 + px * 0.35, el = 0.78 - py * 0.12, dist = small ? 13 : 12;
    camera.position.set(Math.sin(az) * Math.cos(el) * dist + 0.3, Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
    camera.lookAt(0.35, -0.1, 0);
    renderer.render(scene, camera);
  };
  let raf = 0, vis = true, lastF = 0;
  const loop = now => { raf = requestAnimationFrame(loop); if (small && now - lastF < 31) return; lastF = now; frame(now); };
  const start = () => { if (reduceMotion.matches) { frame(performance.now()); return; } if (!raf && vis && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  new IntersectionObserver(es => { vis = es[0].isIntersecting; vis ? start() : stop(); }, { threshold: 0.01 }).observe(wrap);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); stop(); wrap.classList.remove('ready'); });
  canvas.addEventListener('webglcontextrestored', () => { wrap.classList.add('ready'); start(); });
  start();
  requestAnimationFrame(() => wrap.classList.add('ready'));

}
