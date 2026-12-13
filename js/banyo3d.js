// 3D banyo: sabit bir noktadan etrafa bakılır; ürünler js/urunler.js verisinden seçilir.
// Dosyadan açılınca da çalışsın diye bütün dokular kodla çizilir.
(() => {
  const al = (k) => document.getElementById(k);
  const T = window.THREE;
  const tuval = al('tuval');
  let cizici;
  try {
    cizici = new T.WebGLRenderer({ canvas: tuval, antialias: true });
  } catch {
    al('giris').innerHTML = '<p>Tarayıcınız 3D görünümü açamadı. Ürünleri <a href="banyo.html" style="color:#6fd3f0">banyo sayfasından</a> inceleyebilirsiniz.</p>';
    return;
  }
  // telefonda daha hafif ayarlar
  const mobil = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 900;
  cizici.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  const tamOran = Math.min(window.devicePixelRatio, mobil ? 1.5 : 1.5);
  const hizliOran = Math.max(0.9, tamOran * 0.8); // yalnızca parmakla / fareyle sürüklerken
  let sonHareket = 0, netZamani = 0;
  let golgeKirli = true; // gölgeler yalnızca sahne değişince yeniden çizilir
  cizici.outputEncoding = T.sRGBEncoding;
  cizici.toneMapping = T.ACESFilmicToneMapping;
  cizici.toneMappingExposure = 0.8;
  cizici.shadowMap.enabled = true;
  cizici.shadowMap.type = T.PCFShadowMap;
  cizici.shadowMap.autoUpdate = false;

  T.ColorManagement.legacyMode = false; // renk kodları doğru (canlı) görünsün
  const sahne = new T.Scene();
  sahne.background = new T.Color('#101a21');
  const kamera = new T.PerspectiveCamera(74, 1, 0.05, 30);
  kamera.rotation.order = 'YXZ';

  // ---------- ortam yansıması ve ışık
  let ortam = null;
  let pencereCami = null;
  {
    const o = new T.Scene();
    o.add(new T.Mesh(new T.BoxGeometry(8, 5, 8), new T.MeshBasicMaterial({ color: '#8d8a84', side: T.BackSide })));
    [[0, 2.4, 0, 3, 0.05, 3, 4], [-3.9, 0.9, -1.6, 0.05, 2.6, 0.35, 6], [3.9, 0.9, -0.8, 0.05, 2.2, 0.3, 5], [-1.4, 0.9, -3.9, 0.3, 2.4, 0.05, 4], [-3.9, 0.4, 1, 0.05, 2.4, 2, 2.6], [2, 0.8, 3.9, 2, 1.6, 0.05, 1.6]].forEach(([x, y, z, g, h, d, s]) => {
      const m = new T.Mesh(new T.BoxGeometry(g, h, d), new T.MeshBasicMaterial({ color: new T.Color(s, s, s * 0.96) }));
      m.position.set(x, y, z);
      o.add(m);
    });
    ortam = new T.PMREMGenerator(cizici).fromScene(o, 0.03).texture;
    sahne.environment = ortam;
  }
  sahne.add(new T.HemisphereLight('#ffffff', '#8b8986', 0.4));
  [[-0.7, -0.4, 0.5], [0.8, 0.4, 0.4]].forEach(([x, z, g]) => {
    const l = new T.SpotLight('#fff7ee', g, 8, 1.15, 0.85, 1);
    l.position.set(x, 2.66, z);
    l.target.position.set(x * 1.2, 0, z - 0.5);
    l.castShadow = !mobil || x < 0;
    l.shadow.mapSize.set(mobil ? 1024 : 2048, mobil ? 1024 : 2048);
    l.shadow.bias = -0.0004;
    l.shadow.radius = 4;
    sahne.add(l, l.target);
  });
  const aynaIsigi = new T.PointLight('#ffdcae', 0.35, 2.4, 2);
  aynaIsigi.position.set(0.75, 1.75, -1.2);
  sahne.add(aynaIsigi);

  // ---------- dokular
  function doku(ciz, tekrarX = 1, tekrarY = 1, boy = 512) {
    const c = document.createElement('canvas');
    c.width = c.height = boy;
    ciz(c.getContext('2d'), boy);
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(tekrarX, tekrarY);
    t.encoding = T.sRGBEncoding;
    t.anisotropy = 8;
    return t;
  }
  let tohum = 7;
  const rast = () => ((tohum = (tohum * 16807) % 2147483647) / 2147483647);
  function leke(c, b, adet, renk, r, a) {
    c.fillStyle = renk;
    for (let i = 0; i < adet; i++) {
      c.globalAlpha = a * rast();
      c.beginPath();
      c.arc(rast() * b, rast() * b, r * (0.3 + rast()), 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  const karo = (taban, derz, n, m, tx, ty) => doku((c, b) => {
    c.fillStyle = taban; c.fillRect(0, 0, b, b);
    leke(c, b, 500, '#ffffff', 40, 0.018); leke(c, b, 500, '#000000', 40, 0.014); leke(c, b, 2600, '#5c554c', 1.1, 0.18);
    c.strokeStyle = derz; c.lineWidth = 3;
    for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo((i * b) / n, 0); c.lineTo((i * b) / n, b); c.stroke(); }
    for (let i = 0; i <= m; i++) { c.beginPath(); c.moveTo(0, (i * b) / m); c.lineTo(b, (i * b) / m); c.stroke(); }
  }, tx, ty);
  const mermer = (taban, damar, tx = 1, ty = 1) => doku((c, b) => {
    c.fillStyle = taban; c.fillRect(0, 0, b, b);
    leke(c, b, 160, damar, 30, 0.07);
    c.strokeStyle = damar;
    for (let i = 0; i < 16; i++) {
      let x = rast() * b, y = rast() * b, a = 0.6 + rast();
      c.lineWidth = 0.4 + rast() * 2.2; c.globalAlpha = 0.2 + rast() * 0.5;
      c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 40; k++) { a += (rast() - 0.5) * 0.9; x += Math.cos(a) * 13; y += Math.sin(a) * 13; c.lineTo(x, y); }
      c.stroke();
    }
    c.globalAlpha = 1;
  }, tx, ty);
  const ahsap = (taban) => doku((c, b) => {
    c.fillStyle = taban; c.fillRect(0, 0, b, b);
    for (let i = 0; i < 260; i++) {
      const y = rast() * b;
      c.strokeStyle = rast() > 0.5 ? '#2a1308' : '#c98c58'; c.globalAlpha = 0.08 + rast() * 0.22; c.lineWidth = 0.5 + rast() * 2.5;
      c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(b * 0.3, y + rast() * 14 - 7, b * 0.65, y + rast() * 14 - 7, b, y); c.stroke();
    }
    c.globalAlpha = 1;
  });
  const havluDokusu = (desen) => doku((c, b) => {
    c.fillStyle = '#e8dfcd'; c.fillRect(0, 0, b, b);
    c.fillStyle = '#b4552f';
    if (desen === 'cizgili') for (let x = 20; x < b; x += 102) c.fillRect(x, 0, 42, b);
    if (desen === 'kareli') { c.globalAlpha = 0.55; for (let x = 20; x < b; x += 102) { c.fillRect(x, 0, 46, b); c.fillRect(0, x, b, 46); } c.globalAlpha = 1; }
    leke(c, b, 9000, '#ffffff', 1.6, 0.5); leke(c, b, 7000, '#6b5b45', 1.4, 0.3);
  });

  const yukleyici = new T.TextureLoader();
  function resim(ad, tx = 1, ty = 1, renk = true) {
    const t = yukleyici.load(DOKULAR[ad], () => iste());
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(tx, ty);
    if (renk) t.encoding = T.sRGBEncoding;
    t.anisotropy = 8;
    return t;
  }
  const levha = doku((c, b) => {
    c.fillStyle = '#e7e4de'; c.fillRect(0, 0, b, b);
    leke(c, b, 260, '#b9b4ab', 70, 0.05); leke(c, b, 200, '#ffffff', 60, 0.07);
    for (let i = 0; i < 11; i++) {
      let x = rast() * b, y = rast() * b, a = 0.9 + rast() * 0.5;
      c.strokeStyle = i % 4 ? '#a7a199' : '#8f877c'; c.globalAlpha = 0.22 + rast() * 0.45; c.lineWidth = 0.6 + rast() * (i % 4 ? 2 : 4);
      c.beginPath(); c.moveTo(x, y);
      for (let n = 0; n < 70; n++) { a += (rast() - 0.5) * 0.55; x += Math.cos(a) * 15; y += Math.sin(a) * 15; c.lineTo(x, y); }
      c.stroke();
    }
    c.globalAlpha = 1; c.strokeStyle = '#bcb7ae'; c.lineWidth = 2; c.strokeRect(0, 0, b, b);
  }, 1, 1, 1024);
  const duvarMalzeme = (tx) => new T.MeshStandardMaterial({ map: resim('mermerAcik', tx < 2 ? 0.5 : 1.35, 1.15), color: '#ffffff', emissive: '#2b2a28', roughness: 0.1 });
  // köşe ve temas gölgeleri
  function golgeDokusu(yuvarlak) {
    return doku((c, b) => {
      const g = yuvarlak ? c.createRadialGradient(b / 2, b / 2, 0, b / 2, b / 2, b / 2) : c.createLinearGradient(0, b, 0, 0);
      g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(0.45, 'rgba(0,0,0,0.28)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(0, 0, b, b);
    }, 1, 1, 128);
  }
  function golge(g, h, x, y, z, rx, ry, rz = 0, yuvarlak = false, guc = 0.6, grup = oda) {
    const m = new T.Mesh(new T.PlaneGeometry(g, h), new T.MeshBasicMaterial({ map: golgeDokusu(yuvarlak), transparent: true, opacity: guc, depthWrite: false }));
    m.rotation.order = 'YXZ'; m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.raycast = () => {}; grup.add(m);
  }

  const haleDokusu = doku((c, b) => {
    const g = c.createRadialGradient(b / 2, b / 2, 0, b / 2, b / 2, b / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, b, b);
  }, 1, 1, 128);
  function hale(x, y, z, g, h, renk, guc, grup) {
    const s = new T.Sprite(new T.SpriteMaterial({ map: haleDokusu.clone(), color: renk, opacity: guc, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    s.material.map.needsUpdate = true;
    s.position.set(x, y, z); s.scale.set(g, h, 1); s.raycast = () => {}; grup.add(s); return s;
  }

  // ---------- malzeme ve geometri yardımcıları
  const std = (o) => new T.MeshStandardMaterial(o);
  const metal = (r) => std({ color: r.hex, metalness: ['beyaz'].includes(r.id) ? 0.1 : 0.92, roughness: r.id === 'siyah' || r.id === 'antrasit' ? 0.42 : r.id === 'krom' ? 0.08 : 0.26 });
  const beyazSeramik = new T.MeshPhysicalMaterial({ color: '#f3f2ee', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.04 });
  function ag(geo, mat, x = 0, y = 0, z = 0, grup, golge = true) {
    if (mat.isMeshStandardMaterial && !mat.transparent && mat.metalness < 0.5) mat.envMapIntensity = 0.7;
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = golge && !mat.transparent;
    m.receiveShadow = true;
    grup.add(m);
    return m;
  }
  function yuvarlakKutu(g, h, d, r = Math.min(0.014, Math.min(g, h, d) * 0.42)) {
    const geo = new T.BoxGeometry(g, h, d, 8, 8, 8), p = geo.attributes.position, n = geo.attributes.normal;
    const yari = [g / 2, h / 2, d / 2], v = new T.Vector3(), ic = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      ['x', 'y', 'z'].forEach((e, j) => {
        const H = yari[j], u = Math.abs(v[e]) / H;
        const m = u > 0.74 ? H - r * (1 - u) * 1.4 : u > 0.49 ? H - r : u * 2 * (H - r);
        v[e] = Math.sign(v[e]) * m;
        ic[e] = Math.max(-H + r, Math.min(H - r, v[e]));
      });
      const f = v.clone().sub(ic);
      if (f.lengthSq() > 1e-12) { f.normalize(); v.copy(ic).addScaledVector(f, r); n.setXYZ(i, f.x, f.y, f.z); }
      p.setXYZ(i, v.x, v.y, v.z);
    }
    return geo;
  }
  const kutu = (g, h, d, mat, x, y, z, grup, golge) => ag(Math.min(g, h, d) > 0.007 ? yuvarlakKutu(g, h, d) : new T.BoxGeometry(g, h, d), mat, x, y, z, grup, golge);
  function kivrim(noktalar, r, mat, grup) {
    const egri = new T.CatmullRomCurve3(noktalar.map((q) => new T.Vector3(...q)), false, 'catmullrom', 0.25);
    ag(new T.TubeGeometry(egri, 90, r, 18, false), mat, 0, 0, 0, grup);
    [egri.getPoint(0), egri.getPoint(1)].forEach((q) => ag(new T.SphereGeometry(r, 14, 10), mat, q.x, q.y, q.z, grup));
  }
  const yukleyiciModel = new T.GLTFLoader();
  function model(ad, x, y, z, boy, don = 0, hedef = oda) {
    yukleyiciModel.parse(JSON.stringify(MODELLER[ad]), '', (g) => {
      const m = g.scene, kutu0 = new T.Box3().setFromObject(m), s = boy / (kutu0.max.y - kutu0.min.y);
      const orta = kutu0.getCenter(new T.Vector3());
      m.position.set(-orta.x * s, -kutu0.min.y * s, -orta.z * s); m.scale.setScalar(s);
      m.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.material.envMapIntensity = 0.8; if (o.material.transparent) { o.material.transparent = false; o.material.alphaTest = 0.5; } } });
      const tutucu = new T.Group(); tutucu.add(m); tutucu.position.set(x, y, z); tutucu.rotation.y = don; hedef.add(tutucu); golgeKirli = true; iste();
    });
  }
  const sil = (r, h, mat, x, y, z, grup, ust = r) => ag(new T.CylinderGeometry(ust, r, h, 40), mat, x, y, z, grup);
  function boru(noktalar, r, mat, grup, kapali = false) {
    const p = noktalar.map((n) => new T.Vector3(...n));
    const egri = new T.CurvePath();
    for (let i = 0; i < p.length - 1; i++) egri.add(new T.LineCurve3(p[i], p[i + 1]));
    if (kapali) egri.add(new T.LineCurve3(p[p.length - 1], p[0]));
    ag(new T.TubeGeometry(egri, Math.max(2, p.length * 8), r, 12, false), mat, 0, 0, 0, grup);
    p.forEach((n) => ag(new T.SphereGeometry(r, 12, 8), mat, n.x, n.y, n.z, grup));
  }
  function sise(x, y, z, renk, h, grup) {
    const m = std({ color: renk, roughness: 0.3 });
    sil(0.032, h * 0.78, m, x, y + h * 0.39, z, grup);
    sil(0.032, h * 0.08, m, x, y + h * 0.82, z, grup, 0.012);
    sil(0.013, h * 0.14, std({ color: '#161616' }), x, y + h * 0.92, z, grup);
  }

  // ---------- oda
  const SOL = -1.6, SAG = 1.6, ARKA = -1.5, ON = 1.6, TAVAN = 2.7;
  const oda = new T.Group();
  sahne.add(oda);
  // duşun yeri değişince birlikte taşınan süsler
  const susLavabo = new T.Group(), susVurgu = new T.Group(), susMerdiven = new T.Group(), susBitki = new T.Group();
  oda.add(susLavabo, susVurgu, susMerdiven, susBitki);
  let yer = 'sol';
  {
    const duvar = (tx, ty) => duvarMalzeme(Math.max(2, Math.round(tx)), 1);
    const duzlem = (g, h, mat, x, y, z, ry = 0, rx = 0) => { const m = ag(new T.PlaneGeometry(g, h), mat, x, y, z, oda, false); m.rotation.set(rx, ry, 0); return m; };
    duzlem(3.2, 3.1, std({ map: resim('balik', 1.5, 1.45), normalMap: resim('balikN', 1.5, 1.45, false), roughnessMap: resim('balikR', 1.5, 1.45, false), color: '#cfc6ba', roughness: 0.75 }), 0, 0, 0.05, 0, -Math.PI / 2);
    duzlem(3.2, 3.1, std({ color: '#f3f0ea', roughness: 0.95 }), 0, TAVAN, 0.05, 0, Math.PI / 2);
    duzlem(3.2, TAVAN, duvar(2.7, 1.5), 0, TAVAN / 2, ARKA);
    duzlem(3.1, TAVAN, duvar(2.6, 1.5), SOL, TAVAN / 2, 0.05, Math.PI / 2);
    duzlem(3.1, TAVAN, duvarMalzeme(3, 1), SAG, TAVAN / 2, 0.05, -Math.PI / 2);
    const cimento = doku((c, b) => { c.fillStyle = '#4a4c4d'; c.fillRect(0, 0, b, b); leke(c, b, 500, '#6d6f6f', 46, 0.09); leke(c, b, 500, '#232526', 40, 0.1); leke(c, b, 5000, '#8a8b89', 1.2, 0.18); }, 1.6, 1.8);
    susVurgu.add(duzlem(2.2, TAVAN, std({ map: resim('mermerKoyu', 1.35, 1.7), color: '#c9c9c9', roughness: 0.12 }), SAG - 1.1, TAVAN / 2, ARKA + 0.0015));
    kutu(0.012, TAVAN, 0.012, new T.MeshBasicMaterial({ color: '#ffe3bd' }), SAG - 2.2, TAVAN / 2, ARKA + 0.006, susVurgu, false);
    const derz = std({ color: '#a9a49c', roughness: 0.6 });
    [-0.35, 0.85].forEach((z) => kutu(0.003, TAVAN, 0.004, derz, SOL + 0.001, TAVAN / 2, z, oda, false));
    [-0.45, 0.1].forEach((z) => kutu(0.003, TAVAN, 0.004, derz, SAG - 0.001, TAVAN / 2, z, oda, false));
    kutu(0.004, TAVAN, 0.003, derz, SOL + 1.2, TAVAN / 2, ARKA + 0.001, oda, false);
    // kapı boşluklu ön duvar
    const on = std({ color: '#e7e1d7', roughness: 0.9 });
    kutu(1.25, TAVAN, 0.08, on, SOL + 0.625, TAVAN / 2, ON + 0.04, oda, false);
    kutu(0.95, TAVAN, 0.08, on, SAG - 0.475, TAVAN / 2, ON + 0.04, oda, false);
    kutu(1.0, TAVAN - 2.15, 0.08, on, 0.15, (TAVAN + 2.15) / 2, ON + 0.04, oda, false);
    [[-0.7, -0.4], [0.8, 0.4], [-0.2, 0.9]].forEach(([x, z]) => sil(0.07, 0.012, new T.MeshBasicMaterial({ color: '#fff6e6' }), x, TAVAN - 0.008, z, oda).castShadow = false);
    // asma klozet ve gömme rezervuar kapağı (satış ürünü değil, odayı tamamlar)
    const k = new T.Group(); k.position.set(SAG - 0.005, 0, 0.78); oda.add(k);
    const porselen = std({ color: '#f4f3f0', roughness: 0.08 });
    const canakProfili = [[0.001, 0], [0.55, 0.02], [0.82, 0.2], [0.97, 0.65], [1, 0.97], [0.96, 1], [0.001, 1]].map(([x, y]) => new T.Vector2(x, y));
    ag(new T.LatheGeometry(canakProfili, 56), porselen, -0.27, 0.17, 0, k).scale.set(0.27, 0.23, 0.185);
    kutu(0.1, 0.23, 0.34, porselen, -0.05, 0.285, 0, k);
    ag(new T.CylinderGeometry(1, 1, 0.022, 56), porselen, -0.27, 0.411, 0, k).scale.set(0.272, 1, 0.188);
    kutu(0.012, 0.15, 0.24, std({ color: '#c9ced2', metalness: 0.9, roughness: 0.2 }), -0.006, 1.0, 0, k);
    [-0.055, 0.055].forEach((z) => kutu(0.006, 0.11, 0.095, std({ color: '#e8ebec', metalness: 0.9, roughness: 0.12 }), -0.014, 1.0, z, k));
    [[-0.7, -0.4], [0.8, 0.4], [-0.2, 0.9]].forEach(([x, z]) => hale(x, TAVAN - 0.04, z, 0.55, 0.55, '#ffe3b0', 0.5, oda));
    hale(-0.1, TAVAN - 0.08, ARKA + 0.06, 3.0, 0.5, '#ffb764', 0.28, oda);
    // ahşap havlu merdiveni
    const cita = std({ color: '#17191a', metalness: 0.7, roughness: 0.35 });
    const mx = -0.28, alt = ARKA + 0.34, ust = ARKA + 0.04;
    [-0.19, 0.19].forEach((i) => boru([[mx + i, 0.02, alt], [mx + i, 1.7, ust]], 0.019, cita, susMerdiven));
    const ara = (y) => alt + ((ust - alt) * y) / 1.7;
    [0.35, 0.7, 1.05, 1.4].forEach((y) => boru([[mx - 0.19, y, ara(y)], [mx + 0.19, y, ara(y)]], 0.013, cita, susMerdiven));
    [[1.4, '#62676b', 0.5], [0.7, '#e8dfcd', 0.42]].forEach(([y, r, boy]) => {
      const kumas = std({ color: r, bumpMap: resim('keten', 2, 3, false), bumpScale: 0.01, roughness: 1 });
      kutu(0.28, boy, 0.022, kumas, mx, y - boy / 2 + 0.02, ara(y) + 0.032, susMerdiven);
      sil(0.02, 0.28, kumas, mx, y + 0.01, ara(y) + 0.012, susMerdiven).rotation.z = Math.PI / 2;
    });
    golge(0.8, 0.5, mx, 0.005, ARKA + 0.25, -Math.PI / 2, 0, 0, true, 0.5, susMerdiven);
    // mumlar
    [[0.27, 0.09], [0.34, 0.06]].forEach(([x, h]) => {
      sil(0.025, h, std({ color: '#f3e7d0', roughness: 0.6 }), x, 0.868 + h / 2, ARKA + 0.4, susLavabo);
      hale(x, 0.895 + h, ARKA + 0.4, 0.09, 0.14, '#ffb13d', 0.95, susLavabo);
    });
    model('potted_plant_04', 1.14, 0.868, -1.3, 0.19, 0, susLavabo);
    // paspas
    kutu(0.75, 0.022, 0.46, std({ color: '#a9a49a', bumpMap: resim('keten', 3, 2, false), bumpScale: 0.012, roughness: 1 }), 0.65, 0.014, -0.55, susLavabo, false);
    for (let i = -2; i <= 2; i++) kutu(0.025, 0.003, 0.44, std({ color: '#c4beb3', roughness: 1 }), 0.65 + i * 0.13, 0.027, -0.55, susLavabo, false);
    model('potted_plant_02', 1.36, 0, -0.88, 0.82, -0.6, susBitki);
    golge(0.7, 0.7, 1.36, 0.004, -0.88, -Math.PI / 2, 0, 0, true, 0.75, susBitki);
    model('potted_plant_02', -1.33, 0, 1.18, 1.05, 1.4);
    // pencere: gün ışığı
    const manzara = doku((c, b) => {
      const g = c.createLinearGradient(0, 0, 0, b); g.addColorStop(0, '#7cc4f2'); g.addColorStop(0.62, '#e8f6ff'); g.addColorStop(1, '#cfe8b8'); c.fillStyle = g; c.fillRect(0, 0, b, b);
      for (let i = 0; i < 500; i++) { c.fillStyle = ['#3f8f45', '#62ad4c', '#2d7540'][i % 3]; c.beginPath(); c.arc(rast() * b, b * 0.72 + rast() * b * 0.3 + Math.sin(i) * 20, 6 + rast() * 18, 0, 7); c.fill(); }
    });
    const cam = new T.Mesh(new T.PlaneGeometry(0.66, 0.86), new T.MeshBasicMaterial({ map: manzara, toneMapped: false }));
    cam.position.set(SAG - 0.006, 1.72, 0.78); cam.rotation.y = -Math.PI / 2; oda.add(cam); pencereCami = cam;
    const beyaz = std({ color: '#f6f3ec', roughness: 0.4 });
    [[1.72 + 0.45, 0.78, 0.04, 0.74], [1.72 - 0.45, 0.78, 0.055, 0.8]].forEach(([y, z, h, g]) => kutu(0.07, h, g, beyaz, SAG - 0.025, y, z, oda));
    [-0.35, 0, 0.35].forEach((dz) => kutu(0.045, 0.9, dz ? 0.04 : 0.018, beyaz, SAG - 0.018, 1.72, 0.78 + dz, oda));
    const gunes = new T.SpotLight('#ffe7b8', 0.75, 7, 0.75, 0.7, 1);
    gunes.position.set(SAG - 0.1, 2.05, 0.8); gunes.target.position.set(-0.7, 0, -0.5); sahne.add(gunes, gunes.target); gunes.userData.pencere = true;
    sise(SAG - 0.07, 1.31, 0.62, '#d8d2c6', 0.17, oda); sise(SAG - 0.07, 1.31, 0.92, '#6f746f', 0.12, oda);
    // renkli tablolar (sol duvar)
    [[0.35, 1.62, 0.42, 0.54], [0.86, 1.5, 0.3, 0.4]].forEach(([z, y, g, h], n) => {
      const resmi = doku((c, b) => {
        c.fillStyle = '#f4ead8'; c.fillRect(0, 0, b, b);
        ['#2b2f33', '#8d8a83', '#c8bfae', '#55585a'].forEach((r, i) => { c.fillStyle = r; c.beginPath(); c.arc(b * (0.25 + rast() * 0.5), b * (0.2 + i * 0.2), b * (0.12 + rast() * 0.14), 0, n ? Math.PI : 7); c.fill(); });
      });
      kutu(0.03, h + 0.05, g + 0.05, std({ map: resim('mese'), color: '#7a4c2c' }), SOL + 0.018, y, z, oda);
      const t = ag(new T.PlaneGeometry(g, h), std({ map: resmi, roughness: 0.8 }), SOL + 0.036, y, z, oda, false); t.rotation.y = Math.PI / 2;
    });
    // tavan altında sıcak ışık şeridi
    kutu(3.18, 0.025, 0.02, new T.MeshBasicMaterial({ color: '#ffd9a0' }), 0, TAVAN - 0.07, ARKA + 0.012, oda, false);
    const serit = new T.PointLight('#ffc87d', 0.4, 2.6, 2); serit.position.set(-0.1, TAVAN - 0.2, ARKA + 0.25); sahne.add(serit);
    // köşe gölgeleri
    const P = Math.PI / 2;
    golge(3.2, 0.34, 0, 0.003, ARKA + 0.17, -P, 0, Math.PI);
    golge(3.1, 0.34, SOL + 0.17, 0.0035, 0.05, -P, -P, Math.PI);
    golge(3.1, 0.34, SAG - 0.17, 0.0035, 0.05, -P, P, Math.PI);
    golge(3.2, 0.3, 0, 0.15, ARKA + 0.003, 0, 0);
    golge(3.1, 0.3, SAG - 0.003, 0.15, 0.05, 0, -P);
    golge(3.1, 0.3, SOL + 0.003, 0.15, 0.05, 0, P);
    golge(2.7, 0.26, SOL + 0.004, TAVAN / 2, ARKA + 0.13, 0, P, P, false, 0.4);
    golge(1.0, 0.8, SAG - 0.38, 0.005, 0.75, -P, 0, 0, true);
    golge(1.5, 0.75, 0.75, 0.005, ARKA + 0.28, -P, 0, 0, true, 0.55, susLavabo);
    golge(1.5, 0.55, 0.75, 0.47, ARKA + 0.005, 0, 0, 0, true, 0.5, susLavabo);
  }
  const kapiKanadi = new T.Group();
  kapiKanadi.position.set(-0.34, 0, ON);
  kutu(0.98, 2.14, 0.045, std({ map: resim('mese'), color: '#a06a45', roughness: 0.4 }), 0.49, 1.07, 0, kapiKanadi);
  boru([[0.82, 1.02, -0.07], [0.9, 1.02, -0.07]], 0.012, std({ color: '#c59a58', metalness: 1, roughness: 0.25 }), kapiKanadi);
  sahne.add(kapiKanadi);

  // ---------- ürün durumu
  const SEKMELER = ['kabin', 'lavabo', 'ayna', 'havluluk', 'kanal', 'oturak', 'raf'];
  const kabinler = KATALOG.urunler.filter((u) => u.kategori === 'kabin');
  const urun = (id) => KATALOG.urunler.find((u) => u.id === id);
  const durum = {};
  KATALOG.urunler.filter((u) => u.kategori === 'kabin' || u.kategori === 'banyo').forEach((u) => {
    durum[u.id] = {
      renk: secenekler(u, 'renkler').find((r) => r.id === u.varsayilan[0]),
      desen: secenekler(u, 'desenler').find((d) => d.id === u.varsayilan[1]),
      olcu: u.olculer[Math.min(1, u.olculer.length - 1)], acik: true
    };
  });
  durum.oturak.acik = false; // müşteri isterse ekler
  let kabinId = 'kare';
  let kapiAcik = false;
  const hareketli = []; // duş kapısı parçaları: (oran) => konum
  let kapiOrani = 0;

  function camMalzeme(id) {
    const o = { transparent: true, depthWrite: false, side: T.DoubleSide, metalness: 0, roughness: 0.02, envMapIntensity: 2.4 };
    const ayar = { seffaf: ['#dff2ee', 0.13], fume: ['#1d262c', 0.55], buzlu: ['#e9f1f3', 0.78], bronz: ['#7a4a22', 0.45], serit: ['#ffffff', 1] }[id];
    const m = std({ ...o, color: ayar[0], opacity: ayar[1] });
    if (id === 'buzlu') m.roughness = 0.55;
    if (id === 'serit') {
      m.map = doku((c, b) => {
        for (let y = 0; y < b; y++) {
          const orta = y > b * 0.28 && y < b * 0.72 && Math.floor(y / 24) % 2 === 0;
          c.fillStyle = orta ? 'rgba(236,243,245,0.85)' : 'rgba(220,242,238,0.13)';
          c.fillRect(0, y, b, 1);
        }
      });
    }
    return m;
  }

  // ---------- duştan akan su
  const DAMLA = 420;
  const su = new T.InstancedMesh(new T.CylinderGeometry(0.0022, 0.0022, 0.075, 5), new T.MeshBasicMaterial({ color: '#d4f1ff', transparent: true, opacity: 0.65, depthWrite: false }), DAMLA);
  su.visible = false; su.frustumCulled = false; su.raycast = () => {}; sahne.add(su);
  const suKonumu = new T.Vector3();
  const damlalar = Array.from({ length: DAMLA }, () => ({ a: Math.random() * 6.283, r: Math.sqrt(Math.random()), f: Math.random() }));
  const tasiyici = new T.Object3D();
  const buhar = Array.from({ length: 14 }, (_, i) => { const s = hale(0, 0, 0, 0.5, 0.5, '#dfeaf0', 0, sahne); s.material.blending = T.NormalBlending; s.userData.f = i / 14; return s; });
  function suyuCiz(simdi) {
    buhar.forEach((s, i) => {
      const t = (s.userData.f + simdi / 5200) % 1;
      s.position.set(suKonumu.x + Math.sin(i * 2.4 + t * 2) * 0.22, 0.2 + t * 1.7, suKonumu.z + Math.cos(i * 1.7) * 0.2);
      s.scale.setScalar(0.3 + t * 0.55); s.material.opacity = Math.sin(t * Math.PI) * 0.16;
    });
    damlalar.forEach((p, i) => {
      const t = (p.f + simdi / 620) % 1, r = p.r * (0.115 + t * 0.07);
      tasiyici.position.set(suKonumu.x + Math.cos(p.a) * r, suKonumu.y - 0.03 - (suKonumu.y - 0.13) * (0.45 * t + 0.55 * t * t), suKonumu.z + Math.sin(p.a) * r);
      tasiyici.updateMatrix(); su.setMatrixAt(i, tasiyici.matrix);
    });
    su.instanceMatrix.needsUpdate = true;
  }

  // ---------- duş kabini ve içindekiler
  const kurucular = {};
  function kabinOlculeri() {
    const [g, y, d] = durum[kabinId].olcu;
    return { w: g / 100, h: y / 100, d: (d || 90) / 100 };
  }
  kurucular.kabin = (grup) => {
    const s = durum[kabinId];
    const m = metal(s.renk);
    const cam = camMalzeme(s.desen.id);
    const { w, h, d } = kabinOlculeri();
    const x0 = SOL + 0.005, z0 = ARKA + 0.005, x1 = x0 + w, z1 = z0 + d;
    const alt = 0.075, ust = alt + h;
    hareketli.length = 0;
    // tekne (oval modelde köşesi yuvarlak)
    const R = kabinId === 'oval' ? Math.min(w, d) * 0.62 : 0.02;
    const sekil = new T.Shape();
    sekil.moveTo(x0, -z0); sekil.lineTo(x1, -z0); sekil.lineTo(x1, -(z1 - R));
    sekil.absarc(x1 - R, -(z1 - R), R, 0, -Math.PI / 2, true);
    sekil.lineTo(x0, -z1); sekil.closePath();
    const tekne = ag(new T.ExtrudeGeometry(sekil, { depth: alt - 0.01, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.008, bevelSegments: 3, curveSegments: 32 }), beyazSeramik, 0, 0.002, 0, grup);
    tekne.rotation.x = -Math.PI / 2;

    // bir cam panel: a'dan b'ye düşey düzlem, çerçeveli
    function panel(a, b, hedef = grup, cerceveli = true, y0 = alt, y1 = ust) {
      const dx = b[0] - a[0], dz = b[1] - a[1], boy = Math.hypot(dx, dz);
      const p = new T.Group(); p.position.set((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); p.rotation.y = -Math.atan2(dz, dx); hedef.add(p);
      ag(new T.PlaneGeometry(boy, y1 - y0), cam, 0, (y0 + y1) / 2, 0, p, false);
      if (cerceveli) {
        [-boy / 2, boy / 2].forEach((x) => kutu(0.024, y1 - y0, 0.024, m, x, (y0 + y1) / 2, 0, p));
        [y0, y1].forEach((y) => kutu(boy + 0.024, 0.024, 0.024, m, 0, y, 0, p));
      }
      return p;
    }
    const kulp = (p, x, yon = 1) => {
      boru([[x, 0.85, 0.05 * yon], [x, 1.3, 0.05 * yon]], 0.011, m, p);
      [0.9, 1.25].forEach((y) => boru([[x, y, 0], [x, y, 0.05 * yon]], 0.007, m, p));
    };

    if (kabinId === 'kare' || kabinId === 'dikdortgen') {
      panel([x1, z0], [x1, z1]);
      const u = w / 3;
      panel([x0, z1], [x0 + u, z1]);
      panel([x1 - u, z1], [x1, z1]);
      const k = panel([x0 + u, z1 - 0.03], [x1 - u, z1 - 0.03]);
      kulp(k, u / 2 - 0.06);
      const bas = k.position.x;
      hareketli.push((t) => { k.position.x = bas + t * (u - 0.04); });
    } else if (kabinId === 'besgen') {
      const k = Math.min(w, d) * 0.45, a = x1 - k, zk = z1 - k;
      panel([x0, z1], [a, z1]);
      panel([x1, z0], [x1, zk]);
      const mil = new T.Group(); mil.position.set(a, 0, z1); grup.add(mil);
      const kapak = panel([0, 0], [k, -k], mil, true, alt + 0.012, ust - 0.025);
      kulp(kapak, k * 0.45);
      [alt, ust].forEach((y) => boru([[a, y, z1], [x1, y, zk]], 0.012, m, grup));
      hareketli.push((t) => { mil.rotation.y = -t * 1.3; });
    } else if (kabinId === 'katlanir') {
      kutu(0.08, TAVAN, d + 0.08, duvarMalzeme(1, 1), x1 + 0.045, TAVAN / 2, z0 + (d + 0.08) / 2, grup);
      const yari = (w - 0.03) / 2;
      const bir = new T.Group(); bir.position.set(x0 + 0.012, 0, z1); grup.add(bir);
      panel([0, 0], [yari, 0], bir);
      const iki = new T.Group(); iki.position.set(yari, 0, 0); bir.add(iki);
      const son = panel([0, 0], [yari, 0], iki);
      kulp(son, yari / 2 - 0.07);
      hareketli.push((t) => { bir.rotation.y = t * 1.35; iki.rotation.y = -t * 2.7; });
    } else if (kabinId === 'surgulu') {
      kutu(0.08, TAVAN, d + 0.08, duvarMalzeme(1, 1), x1 + 0.045, TAVAN / 2, z0 + (d + 0.08) / 2, grup);
      const o = x0 + w / 2;
      panel([x0 + 0.012, z1], [o + 0.04, z1]);
      const k = panel([o - 0.04, z1 - 0.035], [x1 - 0.012, z1 - 0.035]);
      kulp(k, -w / 4 + 0.02);
      kutu(w, 0.045, 0.08, m, o, ust + 0.012, z1 - 0.018, grup);
      const bas = k.position.x;
      hareketli.push((t) => { k.position.x = bas - t * (w / 2 - 0.12); });
    } else if (kabinId === 'walkin') {
      const sabit = w * 0.68;
      panel([x1 - sabit, z1], [x1, z1]);
      boru([[x1 - 0.06, ust, z1], [x1 - 0.06, ust, z0]], 0.011, m, grup);
    } else if (kabinId === 'mentese') {
      panel([x1, z0], [x1, z1]);
      const sabit = w * 0.35;
      panel([x0, z1], [x0 + sabit, z1]);
      boru([[x0 + sabit, ust, z1], [x1, ust, z1]], 0.012, m, grup);
      const mil = new T.Group(); mil.position.set(x1 - 0.015, 0, z1); grup.add(mil);
      const en = w - sabit - 0.04;
      const k = panel([-en, 0], [0, 0], mil, true, alt + 0.012, ust - 0.025);
      kulp(k, -en / 2 + 0.07);
      [0.4, ust - 0.35].forEach((y) => kutu(0.06, 0.09, 0.05, m, x1 - 0.01, y, z1, grup));
      hareketli.push((t) => { mil.rotation.y = t * 1.5; });
    } else { // oval
      panel([x0, z1], [x1 - R, z1]);
      panel([x1, z0], [x1, z1 - R]);
      const cx = x1 - R, cz = z1 - R;
      const yay = new T.CylinderGeometry(R, R, h, 48, 1, true, 0, Math.PI / 2);
      const k = new T.Group(); k.position.set(cx, 0, cz); grup.add(k);
      ag(yay, cam, 0, alt + h / 2, 0, k, false);
      const nokta = (a, y) => [Math.sin(a) * R, y, Math.cos(a) * R];
      [alt, ust].forEach((y) => boru(Array.from({ length: 25 }, (_, i) => nokta((i / 24) * Math.PI / 2, y)), 0.014, m, k));
      [0, Math.PI / 2].forEach((a) => boru([nokta(a, alt), nokta(a, ust)], 0.013, m, k));
      const tut = Math.PI / 8, dis = (R + 0.05) / R;
      const [px, , pz] = nokta(tut, 0);
      boru([[px * dis, 0.85, pz * dis], [px * dis, 1.3, pz * dis]], 0.011, m, k);
      [0.9, 1.25].forEach((y) => boru([[px, y, pz], [px * dis, y, pz * dis]], 0.007, m, k));
      hareketli.push((t) => { k.rotation.y = -t * 1.05; });
    }
    hareketli.forEach((f) => f(kapiOrani));
    suKonumu.set(x0 + 0.39, 2.07, z0 + d * 0.45);

    // duş takımı: sol duvarda
    const dz = z0 + d * 0.45;
    kivrim([[x0, 2.17, dz], [x0 + 0.2, 2.17, dz], [x0 + 0.35, 2.165, dz], [x0 + 0.39, 2.12, dz]], 0.012, m, grup);
    sil(0.034, 0.014, m, x0 + 0.008, 2.17, dz, grup).rotation.z = Math.PI / 2;
    kutu(0.28, 0.016, 0.28, m, x0 + 0.39, 2.095, dz, grup);
    kutu(0.022, 0.11, 0.3, m, x0 + 0.012, 1.08, dz + 0.17, grup);
    [-0.08, 0.08].forEach((i) => sil(0.028, 0.04, m, x0 + 0.04, 1.08, dz + 0.17 + i, grup).rotation.z = Math.PI / 2);
    kivrim([[x0 + 0.035, 0.95, dz - 0.2], [x0 + 0.035, 1.68, dz - 0.2]], 0.009, m, grup);
    const el = sil(0.017, 0.2, m, x0 + 0.075, 1.6, dz - 0.2, grup); el.rotation.z = -0.4;
    sil(0.042, 0.02, m, x0 + 0.12, 1.71, dz - 0.2, grup).rotation.z = -1.15;
    kivrim([[x0 + 0.04, 1.02, dz + 0.05], [x0 + 0.1, 0.62, dz - 0.04], [x0 + 0.12, 0.8, dz - 0.17], [x0 + 0.06, 1.2, dz - 0.21], [x0 + 0.038, 1.5, dz - 0.2]], 0.0055, m, grup);
  };

  kurucular.kanal = (grup) => {
    const s = durum.kanal, m = metal(s.renk), siyah = std({ color: '#101112', roughness: 0.6 });
    const { w } = kabinOlculeri();
    const boy = Math.min(s.olcu[0] / 100, w - 0.12), x = SOL + w / 2, z = ARKA + 0.14, y = 0.086;
    kutu(boy + 0.05, 0.006, 0.1, siyah, x, y, z, grup);
    [-1, 1].forEach((i) => kutu(0.028, 0.012, 0.1, m, x + (i * boy) / 2, y + 0.003, z, grup));
    if (s.desen.id === 'cizgili') for (let i = 0; i < 5; i++) kutu(boy, 0.009, 0.01, m, x, y + 0.004, z - 0.036 + i * 0.018, grup);
    else {
      kutu(boy - 0.004, 0.008, 0.086, m, x, y + 0.004, z, grup);
      if (s.desen.id === 'delikli') for (let i = 0; i < Math.floor(boy / 0.03) - 1; i++) for (let j = -1; j <= 1; j++) sil(0.008, 0.003, siyah, x - boy / 2 + 0.03 + i * 0.03, y + 0.009, z + j * 0.025, grup);
    }
  };

  kurucular.raf = (grup) => {
    const s = durum.raf, m = metal(s.renk), g = s.olcu[0] / 100, d = s.olcu[1] / 100;
    const katlar = s.desen.id === 'iki' ? [1.0, 1.34] : [1.15];
    katlar.forEach((y) => {
      if (s.desen.id === 'kose') {
        const r = Math.max(g, d) * 0.85;
        ag(new T.CylinderGeometry(r, r, 0.016, 32, 1, false, 0, Math.PI / 2), m, SOL + 0.004, y, ARKA + 0.004, grup);
        boru(Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI / 2; return [SOL + 0.004 + Math.sin(a) * r, y + 0.045, ARKA + 0.004 + Math.cos(a) * r]; }), 0.007, m, grup);
        sise(SOL + r * 0.5, y, ARKA + r * 0.25, '#2c3134', 0.19, grup); sise(SOL + r * 0.22, y, ARKA + r * 0.5, '#e8e3d8', 0.15, grup);
      } else {
        const x = SOL + 0.12 + g / 2, z = ARKA + d / 2 + 0.004;
        kutu(g, 0.014, d, m, x, y, z, grup);
        boru([[x - g / 2, y + 0.045, ARKA], [x - g / 2, y + 0.045, z + d / 2], [x + g / 2, y + 0.045, z + d / 2], [x + g / 2, y + 0.045, ARKA]], 0.006, m, grup);
        [-g / 2, g / 2].forEach((i) => boru([[x + i, y, z + d / 2], [x + i, y + 0.045, z + d / 2]], 0.005, m, grup));
        sise(x - g * 0.28, y + 0.007, z, '#2c3134', 0.19, grup); sise(x, y + 0.007, z, '#e8e3d8', 0.15, grup); sise(x + g * 0.27, y + 0.007, z, '#2f5d62', 0.11, grup);
      }
    });
  };

  kurucular.oturak = (grup) => {
    const s = durum.oturak, m = metal(s.renk);
    m.metalness = Math.min(m.metalness, 0.55);
    const g = s.olcu[0] / 100 / 2, h = s.olcu[1] / 100, der = s.olcu[2] / 100, r = 0.07, t = 0.022;
    const sk = new T.Shape();
    sk.moveTo(-g, 0); sk.lineTo(-g, h - r); sk.quadraticCurveTo(-g, h, -g + r, h); sk.lineTo(g - r, h); sk.quadraticCurveTo(g, h, g, h - r); sk.lineTo(g, 0);
    sk.lineTo(g - t, 0); sk.lineTo(g - t, h - r); sk.quadraticCurveTo(g - t, h - t, g - r, h - t); sk.lineTo(-g + r, h - t); sk.quadraticCurveTo(-g + t, h - t, -g + t, h - r); sk.lineTo(-g + t, 0); sk.closePath();
    const { d } = kabinOlculeri();
    const o = new T.Group(); o.position.set(SOL + g + 0.07, 0.08, ARKA + d - der / 2 - 0.1); grup.add(o);
    ag(new T.ExtrudeGeometry(sk, { depth: der, bevelEnabled: false, curveSegments: 24 }), m, 0, 0, -der / 2, o);
    if (s.desen.id === 'citali') for (let i = 0; i < 5; i++) kutu(g * 1.4, 0.016, der / 7, std({ map: resim('mese'), color: '#e6b988', roughness: 0.4 }), 0, h + 0.008, -der * 0.36 + i * der * 0.18, o);
    if (s.desen.id === 'delikli') for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) sil(0.01, 0.003, std({ color: '#151617' }), -g * 0.5 + i * g * 0.25, h + 0.001, -der * 0.3 + j * der * 0.2, o);
  };

  kurucular.lavabo = (grup) => {
    const s = durum.lavabo, m = metal(s.renk);
    const x = 0.75, w = s.olcu[0] / 100, d = s.olcu[2] / 100, h = s.olcu[1] / 100;
    kutu(1.12, 0.4, 0.46, std({ map: resim('mese', 1.4, 0.6), color: '#9fa9ac', roughness: 0.32 }), x, 0.62, ARKA + 0.24, grup);
    kutu(1.1, 0.006, 0.004, std({ color: '#170d07' }), x, 0.62, ARKA + 0.471, grup);
    kutu(1.06, 0.012, 0.02, new T.MeshBasicMaterial({ color: '#ffdcae' }), x, 0.414, ARKA + 0.05, grup, false);
    hale(x, 0.34, ARKA + 0.16, 1.7, 0.55, '#ffc47d', 0.34, grup);
    [0.73, 0.52].forEach((y) => boru([[x - 0.17, y, ARKA + 0.49], [x + 0.17, y, ARKA + 0.49]], 0.008, m, grup));
    kutu(1.16, 0.045, 0.5, std({ map: resim('mermerAcik', 0.8, 0.35), roughness: 0.08 }), x, 0.845, ARKA + 0.25, grup);
    const govde = s.desen.id === 'mermer' ? std({ map: mermer('#ece9e2', '#77706a', 2, 1), roughness: 0.12 })
      : s.desen.id === 'benekli' ? std({ map: doku((c, b) => { c.fillStyle = '#ddd5c6'; c.fillRect(0, 0, b, b); leke(c, b, 700, '#2b221b', 5, 1); leke(c, b, 500, '#ffffff', 6, 1); }, 3, 1), roughness: 0.2 })
        : beyazSeramik.clone();
    govde.side = T.DoubleSide;
    const profil = [[0.001, 0], [0.62, 0], [0.9, 0.12], [0.99, 0.55], [1, 0.96], [0.97, 1], [0.91, 0.98], [0.85, 0.6], [0.6, 0.3], [0.001, 0.27]].map(([a, b]) => new T.Vector2(a, b));
    const canak = ag(new T.LatheGeometry(profil, 96), govde, x, 0.868, ARKA + 0.06 + d / 2, grup);
    canak.scale.set(w / 2, h, d / 2);
    sil(0.022, 0.004, m, x, 0.868 + h * 0.29, ARKA + 0.06 + d / 2, grup);
    const zb = ARKA + 0.035;
    sil(0.032, 0.012, m, x, 0.874, zb, grup);
    kivrim([[x, 0.87, zb], [x, 1.06, zb], [x, 1.15, zb + 0.015], [x, 1.18, zb + 0.07], [x, 1.165, zb + 0.14], [x, 1.125, zb + 0.17]], 0.017, m, grup);
    sil(0.019, 0.012, m, x, 1.12, zb + 0.172, grup);
    sil(0.021, 0.03, m, x, 0.99, zb + 0.012, grup).rotation.z = Math.PI / 2;
    kivrim([[x + 0.015, 0.99, zb + 0.012], [x + 0.07, 1.0, zb + 0.015], [x + 0.12, 1.028, zb + 0.02]], 0.0065, m, grup);
    sise(x + 0.44, 0.868, ARKA + 0.2, '#2c3134', 0.22, grup); sise(x - 0.45, 0.868, ARKA + 0.18, '#e5e0d6', 0.16, grup);
  };

  kurucular.ayna = (grup) => {
    const s = durum.ayna, m = metal(s.renk), g = s.olcu[0] / 100 / 2, h = s.olcu[1] / 100 / 2;
    const x = 0.75, y = 1.34 + h;
    const sk = new T.Shape();
    if (s.desen.id === 'yuvarlak') sk.absellipse(0, 0, g, h, 0, Math.PI * 2);
    else if (s.desen.id === 'kemer') { sk.moveTo(-g, -h); sk.lineTo(g, -h); sk.lineTo(g, h - g); sk.absarc(0, h - g, g, 0, Math.PI); sk.closePath(); }
    else { const r = 0.07; sk.moveTo(-g + r, -h); sk.lineTo(g - r, -h); sk.quadraticCurveTo(g, -h, g, -h + r); sk.lineTo(g, h - r); sk.quadraticCurveTo(g, h, g - r, h); sk.lineTo(-g + r, h); sk.quadraticCurveTo(-g, h, -g, h - r); sk.lineTo(-g, -h + r); sk.quadraticCurveTo(-g, -h, -g + r, -h); }
    // telefonda sahne ikinci kez çizilmesin: parlak yüzey yeterli
    const yansitici = mobil
      ? new T.Mesh(new T.ShapeGeometry(sk, 64), new T.MeshStandardMaterial({ color: '#dfe6e8', metalness: 1, roughness: 0.04, envMapIntensity: 1.6 }))
      : new T.Reflector(new T.ShapeGeometry(sk, 64), { textureWidth: 384, textureHeight: 384, color: 0x9aa0a2, clipBias: 0.003 });
    yansitici.position.set(x, y, ARKA + 0.025);
    grup.add(yansitici);
    boru(sk.getSpacedPoints(96).map((p) => [x + p.x, y + p.y, ARKA + 0.03]), 0.015, m, grup);
    const isikHalkasi = sk.getSpacedPoints(96).map((p) => [x + p.x * 1.045, y + p.y * 1.04, ARKA + 0.012]);
    boru(isikHalkasi, 0.012, new T.MeshBasicMaterial({ color: '#fff0d6' }), grup);
    hale(x, y, ARKA + 0.018, g * 4.2, h * 3.6, '#ffdfb0', 0.55, grup);
  };

  kurucular.havluluk = (grup) => {
    const s = durum.havluluk, m = metal(s.renk), g = s.olcu[0] / 100, boy = Math.min(s.olcu[1] / 100, 1.15);
    const z = -0.35, x = SAG - 0.085;
    [1.38, 1.68].forEach((y) => {
      boru([[x, y, z - g / 2 - 0.04], [x, y, z + g / 2 + 0.04]], 0.014, m, grup);
      [-1, 1].forEach((i) => boru([[SAG, y, z + i * (g / 2 + 0.02)], [x, y, z + i * (g / 2 + 0.02)]], 0.012, m, grup));
    });
    const kumas = std({ map: havluDokusu(s.desen.id), bumpMap: resim('keten', 2, 3, false), bumpScale: 0.006, roughness: 1, side: T.DoubleSide });
    [[-0.024, boy * 0.62], [0.024, boy * 0.42]].forEach(([dx, uzun]) => {
      const geo = new T.PlaneGeometry(g * 0.86, uzun, 30, 20);
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 38) * 0.006 * (0.5 - p.getY(i) / uzun));
      geo.computeVertexNormals();
      ag(geo, kumas, x + dx, 1.38 - uzun / 2, z, grup).rotation.y = -Math.PI / 2;
    });
    ag(new T.CylinderGeometry(0.026, 0.026, g * 0.86, 24, 1, true), kumas, x, 1.38, z, grup).rotation.x = Math.PI / 2;
  };

  // ---------- duşun köşesi: sağa alınınca lavabo ve havluluk da yer değiştirir
  function yerlestir() {
    const sag = yer === 'sag';
    ['kabin', 'kanal', 'raf', 'oturak', 'havluluk'].forEach((a) => { if (gruplar[a]) gruplar[a].scale.x = sag ? -1 : 1; });
    ['lavabo', 'ayna'].forEach((a) => { if (gruplar[a]) gruplar[a].position.x = sag ? -1.5 : 0; });
    susLavabo.position.x = sag ? -1.5 : 0;
    susVurgu.position.x = sag ? -1 : 0;
    susMerdiven.position.x = sag ? 0.56 : 0;
    susMerdiven.visible = kabinOlculeri().w <= 1.2;
    susBitki.position.x = sag ? -2.72 : 0;
    aynaIsigi.position.x = sag ? -0.75 : 0.75;
    suKonumu.x = sag ? Math.abs(suKonumu.x) : -Math.abs(suKonumu.x);
    insanKur();
  }

  // ---------- ölçek için insan figürü
  let insanGrubu = null, insanAcik = false, insanBoyu = 170;
  try { insanBoyu = Number(localStorage.getItem('fume-boy')) || 170; } catch { /* yoksay */ }
  // mimari çizimlerdeki gibi düz bir silüet; hep kameraya döner
  function insanDokusu() {
    const c = document.createElement('canvas');
    c.width = 360; c.height = 1140;
    const x = c.getContext('2d');
    x.translate(180, 100); x.scale(6, 6);
    x.fillStyle = 'rgba(111,142,160,0.88)';
    x.beginPath(); x.arc(0, 13, 11.5, 0, 7); x.fill();
    x.fill(new Path2D('M-7 26C-18 28 -22 34 -23 44L-26 84C-26 89 -20 89 -19 84L-15 52L-14 78L-12 90L-13 166C-13 171 -4 171 -4 166L-1.5 100H1.5L4 166C4 171 13 171 13 166L12 90L14 78L15 52L19 84C20 89 26 89 26 84L23 44C22 34 18 28 7 26Z'));
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(80, 12, 200, 70, 35); x.fill();
    x.fillStyle = '#0f3d5c'; x.font = '600 42px Urbanist, sans-serif'; x.textAlign = 'center'; x.fillText(insanBoyu + ' cm', 180, 62);
    const t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding;
    return t;
  }
  function insanKur() {
    if (insanGrubu) { sahne.remove(insanGrubu); insanGrubu.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }); insanGrubu = null; }
    golgeKirli = true;
    if (!insanAcik) return;
    const H = insanBoyu / 100, g = new T.Group(), tam = (H * 1140) / 1020;
    const duzlem = new T.Mesh(new T.PlaneGeometry((tam * 360) / 1140, tam), new T.MeshBasicMaterial({ map: insanDokusu(), transparent: true, toneMapped: false, depthWrite: false }));
    duzlem.position.y = tam / 2 - (H * 14) / 1020;
    duzlem.raycast = () => {};
    g.add(duzlem);
    golge(0.55, 0.35, 0, 0.006, 0, -Math.PI / 2, 0, 0, true, 0.6, g);
    const { w, d } = kabinOlculeri();
    const x = Math.min(SOL + w + 0.3, 0.15);
    g.position.set(yer === 'sag' ? -x : x, 0, ARKA + d * 0.75);
    insanGrubu = g;
    sahne.add(g);
  }

  // ---------- grupları kur / yenile
  const gruplar = {};
  function yenile(...adlar) {
    adlar.forEach((ad) => {
      if (gruplar[ad]) {
        sahne.remove(gruplar[ad]);
        gruplar[ad].traverse((o) => {
          if (o === gruplar[ad]) return;
          if (o.getRenderTarget) o.getRenderTarget().dispose();
          o.geometry?.dispose();
          if (o.material && o.material !== beyazSeramik) { o.material.map?.dispose(); o.material.dispose(); }
        });
      }
      const g = new T.Group();
      g.userData.sekme = ad;
      tohum = 11;
      if (ad === 'kabin' || durum[ad].acik) kurucular[ad](g);
      gruplar[ad] = g;
      sahne.add(g);
    });
    yerlestir();
    golgeKirli = true;
    iste();
  }

  // ---------- bakış
  const DURAK = new T.Vector3(0.32, 1.62, 1.28);
  let sapma = 0.16, egim = -0.2, gorus = 74;
  // her bakış: [hedef nokta, görüş açısı, kamera konumu]; duş içi bakışlar kabin ölçüsüne göre hesaplanır
  function bakislar(ad) {
    const { w, d } = kabinOlculeri(), cx = SOL + w / 2, on = ARKA + d;
    const D = [DURAK.x, DURAK.y, DURAK.z];
    const hepsi = {
      genel: [[-0.2, 0.95, -0.9], 76, D],
      dus: [[cx, 1.05, ARKA + d / 2], 60, D],
      lavabo: [[0.75, 1.12, -1.4], 56, [0.7, 1.5, -0.2]],
      havluluk: [[SAG, 1.2, -0.35], 58, [0.35, 1.5, -0.2]],
      kanal: [[cx, 0.08, ARKA + 0.16], 50, [cx, 1.55, on + 0.4]],
      oturak: [[SOL + 0.32, 0.42, on - 0.3], 54, [cx + 0.35, 1.25, on + 0.65]],
      raf: [[SOL + 0.32, 1.15, ARKA + 0.1], 52, [cx + 0.25, 1.4, on + 0.45]]
    };
    const b = hepsi[ad];
    if (!b || yer !== 'sag') return b;
    if (ad === 'genel') return [[0.55, 0.95, -0.9], 80, D];
    const [[hx, hy, hz], f, [kx, ky, kz]] = b;
    return ad === 'lavabo' ? [[hx - 1.5, hy, hz], f, [kx - 1.5, ky, kz]] : [[-hx, hy, hz], f, [-kx, ky, kz]];
  }
  const odakAdi = (s) => ({ kabin: 'dus', ayna: 'lavabo', lavabo: 'lavabo', havluluk: 'havluluk', kanal: 'kanal', oturak: 'oturak', raf: 'raf' }[s] || 'genel');
  let odak = 'genel';
  function bakisAcisi(hedef, konum) {
    const v = new T.Vector3(...hedef).sub(konum);
    return [Math.atan2(-v.x, -v.z), Math.atan2(v.y, Math.hypot(v.x, v.z))];
  }
  let gecis = null;
  function bak(ad, hemen) {
    const [hedef, f, k] = bakislar(ad);
    const konum = new T.Vector3(...k);
    const [s, e] = bakisAcisi(hedef, konum);
    odak = ad;
    al('bakislar').querySelectorAll('[data-bak]').forEach((d) => d.setAttribute('aria-pressed', String(d.dataset.bak === ad)));
    // duşun içine bakarken kapı kendiliğinden açılır
    if (['kanal', 'oturak', 'raf'].includes(ad) && kabinId !== 'walkin' && !kapiAcik) { kapiAcik = true; al('kapi').textContent = 'Duş kapısını kapat'; }
    if (hemen) { sapma = s; egim = e; gorus = f; kamera.position.copy(konum); iste(); return; }
    let fark = s - sapma; fark = Math.atan2(Math.sin(fark), Math.cos(fark));
    gecis = { bas: performance.now(), a: [sapma, egim, gorus], b: [sapma + fark, e, f], p: [kamera.position.clone(), konum] };
    iste();
  }

  // ---------- çizim döngüsü (yalnızca değişiklik varken)
  let bekliyor = false;
  let giris = null;
  let icerde = false;
  function iste() { if (!bekliyor) { bekliyor = true; requestAnimationFrame(kare); } }
  const yumusat = (t) => t * t * (3 - 2 * t);
  function kare(simdi) {
    bekliyor = false;
    let surer = false;
    if (giris) {
      const t = Math.min(1, (simdi - giris) / 2800);
      kapiKanadi.rotation.y = yumusat(Math.min(1, t * 2.2)) * 1.75;
      const y = yumusat(Math.max(0, (t - 0.2) / 0.8));
      kamera.position.set(0.15 + (DURAK.x - 0.15) * y, DURAK.y + Math.sin(y * Math.PI * 4) * 0.018 * (1 - y), 3.1 + (DURAK.z - 3.1) * y);
      sapma = 0.16 * y; egim = -0.05 - 0.15 * y;
      if (t < 1) surer = true;
      else {
        giris = null; icerde = true;
        kapiKanadi.visible = false;
        al('bakislar').hidden = false; al('ipucu').hidden = false;
        bak('genel');
      }
    }
    if (gecis) {
      const t = Math.max(0, Math.min(1, (simdi - gecis.bas) / 1100)), y = yumusat(t);
      [sapma, egim, gorus] = gecis.a.map((a, i) => a + (gecis.b[i] - a) * y);
      kamera.position.lerpVectors(gecis.p[0], gecis.p[1], y);
      if (t < 1) surer = true; else gecis = null;
    }
    const hedefOran = kapiAcik ? 1 : 0;
    if (kapiOrani !== hedefOran) {
      kapiOrani += Math.sign(hedefOran - kapiOrani) * Math.min(0.045, Math.abs(hedefOran - kapiOrani));
      hareketli.forEach((f) => f(yumusat(kapiOrani)));
      golgeKirli = true;
      surer = true;
    }
    if (su.visible) { suyuCiz(simdi); surer = true; }
    const hareketVar = performance.now() - sonHareket < 200;
    const oran = hareketVar ? hizliOran : tamOran;
    if (cizici.getPixelRatio() !== oran) cizici.setPixelRatio(oran);
    clearTimeout(netZamani);
    if (hareketVar && !surer) netZamani = setTimeout(iste, 240);
    const g = tuval.clientWidth, h = tuval.clientHeight;
    if (tuval.width !== Math.floor(g * cizici.getPixelRatio()) || tuval.height !== Math.floor(h * cizici.getPixelRatio())) cizici.setSize(g, h, false);
    kamera.aspect = g / h;
    // dar ekranda yatay görüş daralmasın
    kamera.fov = kamera.aspect < 1 ? Math.min(100, gorus / Math.max(0.72, kamera.aspect)) : gorus;
    kamera.updateProjectionMatrix();
    kamera.rotation.set(egim, sapma, 0);
    if (golgeKirli || giris) { cizici.shadowMap.needsUpdate = true; golgeKirli = false; }
    if (insanGrubu) insanGrubu.rotation.y = Math.atan2(kamera.position.x - insanGrubu.position.x, kamera.position.z - insanGrubu.position.z);
    cizici.render(sahne, kamera);
    if (surer) iste();
  }
  new ResizeObserver(iste).observe(tuval);

  // ---------- fare, dokunma, klavye
  const isaretciler = new Map();
  let surukleme = 0;
  const sinirla = () => { egim = Math.max(-1.05, Math.min(0.65, egim)); gorus = Math.max(34, Math.min(84, gorus)); };
  tuval.addEventListener('pointerdown', (o) => { tuval.setPointerCapture(o.pointerId); isaretciler.set(o.pointerId, [o.clientX, o.clientY]); if (isaretciler.size === 1) surukleme = 0; gecis = null; });
  tuval.addEventListener('pointermove', (o) => {
    const eski = isaretciler.get(o.pointerId);
    if (!eski || !icerde) return;
    if (isaretciler.size === 2) {
      const diger = [...isaretciler].find(([k]) => k !== o.pointerId)[1];
      gorus *= Math.hypot(eski[0] - diger[0], eski[1] - diger[1]) / Math.max(1, Math.hypot(o.clientX - diger[0], o.clientY - diger[1]));
      surukleme = 99;
    } else {
      const k = (gorus / 74) * 0.0042;
      sapma += (o.clientX - eski[0]) * k; egim += (o.clientY - eski[1]) * k;
      surukleme += Math.abs(o.clientX - eski[0]) + Math.abs(o.clientY - eski[1]);
    }
    isaretciler.set(o.pointerId, [o.clientX, o.clientY]);
    sonHareket = performance.now(); sinirla(); iste();
  });
  const isin = new T.Raycaster();
  tuval.addEventListener('pointerup', (o) => {
    isaretciler.delete(o.pointerId);
    if (!icerde || surukleme > 6) return;
    const r = tuval.getBoundingClientRect();
    isin.setFromCamera({ x: ((o.clientX - r.left) / r.width) * 2 - 1, y: -((o.clientY - r.top) / r.height) * 2 + 1 }, kamera);
    for (const v of isin.intersectObjects(Object.values(gruplar), true)) {
      let n = v.object;
      while (n && !n.userData.sekme) n = n.parent;
      if (!n) continue;
      if (v.object.material.transparent && isin.intersectObjects([gruplar.raf, gruplar.oturak, gruplar.kanal], true).length) continue;
      sekmeAc(n.userData.sekme);
      bak(odakAdi(n.userData.sekme));
      return;
    }
  });
  tuval.addEventListener('pointercancel', (o) => isaretciler.delete(o.pointerId));
  tuval.addEventListener('wheel', (o) => { if (!icerde) return; o.preventDefault(); gorus += Math.sign(o.deltaY) * 3; sinirla(); iste(); }, { passive: false });
  tuval.addEventListener('keydown', (o) => {
    const h = { ArrowLeft: [0.1, 0], ArrowRight: [-0.1, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] }[o.key];
    if (!h || !icerde) return;
    o.preventDefault(); sapma += h[0]; egim += h[1]; sonHareket = performance.now(); sinirla(); iste();
  });

  // ---------- panel
  let sekme = 'kabin';
  const sekmeAdi = (s) => ({ kabin: 'Duş kabini', lavabo: 'Lavabo', ayna: 'Ayna', havluluk: 'Havluluk', kanal: 'Kanal', oturak: 'Oturak', raf: 'Raf' }[s]);
  const kucukResim = (i, desen) => gorselYolu(i, urun(i).varsayilan[0], desen || urun(i).varsayilan[1]);
  al('sekmeler').innerHTML = SEKMELER.map((s) => `<button type="button" data-s="${s}">${sekmeAdi(s)}</button>`).join('');
  al('sekmeler').addEventListener('click', (o) => { const d = o.target.closest('button'); if (!d) return; sekmeAc(d.dataset.s); if (icerde) bak(odakAdi(d.dataset.s)); });

  let acikBolum = 'model';
  al('secenekler').addEventListener('click', (o) => {
    const baslik = o.target.closest('summary');
    if (!baslik) return;
    o.preventDefault();
    const ad = baslik.parentElement.dataset.bolum;
    acikBolum = acikBolum === ad ? '' : ad;
    al('secenekler').querySelectorAll('details').forEach((d) => { d.open = d.dataset.bolum === acikBolum; });
  });
  function sekmeAc(s) { sekme = s; panelYaz(); }
  function panelYaz() {
    const id = sekme === 'kabin' ? kabinId : sekme;
    const u = urun(id), s = durum[id];
    al('sekmeler').querySelectorAll('button').forEach((d) => d.setAttribute('aria-pressed', String(d.dataset.s === sekme)));
    // aynı anda tek bölüm açık durur
    const bolumler = ['renk', 'desen', 'olcu', ...(sekme === 'kabin' ? ['model', 'yer', 'boy'] : [])];
    if (acikBolum && !bolumler.includes(acikBolum)) acikBolum = 'renk';
    const adim = (ad, baslik, secili, icerik) => `<details class="adim" data-bolum="${ad}"${acikBolum === ad ? ' open' : ''}><summary>${baslik}<b>${secili}</b></summary><div>${icerik}</div></details>`;
    const kart = (alan, x, secili, resim) => `<button type="button" class="kart" data-alan="${alan}" data-id="${x.id}" aria-pressed="${x.id === secili}">${x.ad}</button>`;
    al('secenekler').innerHTML = `
      <h2>${u.ad}</h2>
      ${sekme === 'oturak' || sekme === 'raf' ? `<label class="gosterme"><input type="checkbox" data-alan="acik" ${s.acik ? 'checked' : ''}> Banyoda göster</label>` : ''}
      ${sekme === 'kabin' ? adim('model', 'Model', u.ad.replace(' Kabin', ''), `<div class="kartlar">${kabinler.map((k) => kart('model', k, kabinId, kucukResim(k.id, s.desen.id))).join('')}</div>`) : ''}
      ${adim('renk', u.renkAdi, s.renk.ad, `<div class="renkler">${secenekler(u, 'renkler').map((r) => `<button type="button" data-alan="renk" data-id="${r.id}" title="${r.ad}" aria-label="${r.ad}" aria-pressed="${r.id === s.renk.id}"><i style="background:${r.hex}"></i></button>`).join('')}</div>`)}
      ${adim('desen', u.desenAdi, s.desen.ad, `<div class="kartlar">${secenekler(u, 'desenler').map((x) => kart('desen', x, s.desen.id, kucukResim(id, x.id))).join('')}</div>`)}
      ${adim('olcu', 'Ölçünüz', `${s.olcu.join(' × ')} cm`, `<div class="olcu-izgara">${u.eksen.map((e, i) => olcuKutusu(e, u.ozel[i][0], u.ozel[i][1], s.olcu[i], `data-eksen="${i}"`)).join('')}</div>`)}
      ${sekme === 'kabin' ? adim('yer', 'Yerleşim', yer === 'sol' ? 'Sol köşe' : 'Sağ köşe', `<div class="secim-sirasi">${[['sol', 'Sol köşe'], ['sag', 'Sağ köşe']].map(([k, ad]) => `<button type="button" class="filtre-olcu" data-alan="yer" data-id="${k}" aria-pressed="${k === yer}">${ad}</button>`).join('')}</div>`) : ''}`;
    al('kapi').hidden = kabinId === 'walkin';
    al('insan-ekle').textContent = insanAcik ? 'İnsanı kaldır' : '+ İnsan boyu';
    al('oturak-ekle').textContent = durum.oturak.acik ? 'Oturağı kaldır' : '+ Oturak ekle';
    const ozet = SEKMELER.map((a) => (a === 'kabin' ? kabinId : a)).filter((i) => durum[i].acik).map((i) => `${urun(i).ad}: ${durum[i].renk.ad}, ${durum[i].desen.ad}, ${durum[i].olcu.join(' × ')} cm`);
    al('ozet-listesi').innerHTML = ozet.map((x) => `<li>${x}</li>`).join('');
    al('ozet-sayisi').textContent = ozet.length;
  }
  al('secenekler').addEventListener('click', (o) => {
    const d = o.target.closest('[data-alan]');
    if (!d) return;
    const { alan, id } = d.dataset;
    if (alan === 'yer') { yer = id; golgeKirli = true; yerlestir(); panelYaz(); bak('genel'); return; }
    const k = sekme === 'kabin' ? kabinId : sekme;
    if (alan === 'model') {
      // renk ve cam seçimi model değişince korunur
      const { renk, desen } = durum[kabinId];
      kabinId = id; durum[id].renk = renk; durum[id].desen = desen; kapiAcik = false; kapiOrani = 0;
      al('kapi').textContent = 'Duş kapısını aç';
    } else if (alan === 'acik') durum[k].acik = d.checked;
    else if (alan === 'olcu') durum[k].olcu = urun(k).olculer[Number(id)];
    else durum[k][alan] = secenekler(urun(k), alan === 'renk' ? 'renkler' : 'desenler').find((x) => x.id === id);
    if (sekme === 'kabin') yenile('kabin', 'kanal', 'oturak'); else yenile(sekme);
    // değişen ürün görünsün: başka yere bakılıyorsa ona dön, ölçü ya da model değiştiyse yeniden çerçevele
    if (icerde && (odak !== odakAdi(sekme) || alan === 'model' || alan === 'olcu')) bak(odak !== odakAdi(sekme) ? odakAdi(sekme) : odak);
    panelYaz();
  });
  // kendi ölçüsü: sınır dışı değer en yakın sınıra çekilir
  al('secenekler').addEventListener('change', (o) => {
    if (o.target.dataset.boy !== undefined) {
      insanBoyu = Math.max(100, Math.min(220, Number(o.target.value) || 170));
      try { localStorage.setItem('fume-boy', insanBoyu); } catch { /* yoksay */ }
      insanAcik = true; insanKur(); panelYaz(); if (icerde) bak('genel'); iste();
      return;
    }
    if (o.target.dataset.eksen === undefined) return;
    const k = sekme === 'kabin' ? kabinId : sekme, u = urun(k);
    durum[k].olcu = [...al('secenekler').querySelectorAll('[data-eksen]')].map((g, i) => Math.round(Math.max(u.ozel[i][0], Math.min(u.ozel[i][1], Number(g.value) || u.ozel[i][0]))));
    if (sekme === 'kabin') yenile('kabin', 'kanal', 'oturak', 'raf'); else yenile(sekme);
    panelYaz();
    if (icerde) bak(odakAdi(sekme));
  });
  al('insan-ekle').addEventListener('click', () => { insanAcik = !insanAcik; insanKur(); panelYaz(); if (insanAcik) bak('genel'); iste(); });
  al('oturak-ekle').addEventListener('click', () => {
    durum.oturak.acik = !durum.oturak.acik;
    yenile('oturak');
    if (durum.oturak.acik) sekme = 'oturak';
    panelYaz();
    if (durum.oturak.acik) bak('oturak');
  });
  al('bakislar').addEventListener('click', (o) => { const d = o.target.closest('[data-bak]'); if (d) bak(d.dataset.bak); });
  al('kapi').addEventListener('click', () => { kapiAcik = !kapiAcik; al('kapi').textContent = kapiAcik ? 'Duş kapısını kapat' : 'Duş kapısını aç'; iste(); });
  al('su').addEventListener('click', () => { su.visible = !su.visible; al('su').textContent = su.visible ? 'Suyu kapat' : 'Suyu aç'; if (!su.visible) buhar.forEach((s) => { s.material.opacity = 0; }); iste(); });
  let gece = false;
  al('gece').addEventListener('click', () => {
    gece = !gece;
    al('gece').textContent = gece ? 'Gündüz' : 'Gece';
    sahne.traverse((o) => {
      if (!o.isLight || o === aynaIsigi) return;
      o.userData.gunduz ??= o.intensity;
      const kat = o.isHemisphereLight ? 0.32 : o.userData.pencere ? 0.05 : o.isPointLight ? 2.3 : 0.55;
      o.intensity = o.userData.gunduz * (gece ? kat : 1);
    });
    aynaIsigi.intensity = gece ? 0.75 : 0.35;
    if (pencereCami) pencereCami.material.color.set(gece ? '#1b2a52' : '#ffffff');
    cizici.toneMappingExposure = gece ? 0.98 : 0.8;
    sahne.environment = gece ? null : ortam;
    iste();
  });
  al('gir').addEventListener('click', () => {
    al('giris').hidden = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { giris = -1e9; } else giris = performance.now();
    tuval.focus({ preventScroll: true });
    iste();
  });
  al('kopyala').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText([...al('ozet-listesi').children].map((l) => l.textContent).join('\n')); al('kopyala').textContent = 'Kopyalandı'; }
    catch { al('kopyala').textContent = 'Kopyalanamadı'; }
    setTimeout(() => { al('kopyala').textContent = 'Kopyala'; }, 2000);
  });

  kamera.position.set(0.15, DURAK.y, 3.1);
  egim = -0.05; sapma = 0;
  yenile(...SEKMELER);
  panelYaz();

  // adresten deneme: banyo-3d.html?ic=1&bak=dus&model=oval
  const q = new URLSearchParams(location.search);
  if (q.get('model') && durum[q.get('model')]) { kabinId = q.get('model'); yenile('kabin', 'kanal', 'oturak'); panelYaz(); }
  if (q.get('ic')) {
    al('giris').hidden = true; al('bakislar').hidden = false; al('ipucu').hidden = false;
    icerde = true; kapiKanadi.visible = false; kamera.position.copy(DURAK);
    bak(q.get('bak') && bakislar(q.get('bak')) ? q.get('bak') : 'genel', true);
    if (q.get('gece')) al('gece').click();
    if (q.get('su')) al('su').click();
  }
})();
