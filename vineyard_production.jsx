import { useState, useEffect, useRef } from "react";
import * as THREE from "three";

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const COLORS = {
  // Light mode
  light: {
    bg: "#FAF8F5",
    bgDark: "#F0ECE4",
    primary: "#5f42a0",
    primaryDark: "#4a3280",
    primaryLight: "#7a5fb5",
    primaryFaint: "rgba(95,66,160,0.08)",
    accent: "#C9A84C",
    accentLight: "#dcc478",
    accentFaint: "rgba(201,168,76,0.12)",
    text: "#1a1a1a",
    textMuted: "#7a7a7a",
    textLight: "#a8a8a8",
    white: "#ffffff",
    border: "#e8e4df",
  },
  // Dark mode (soft black + white wine grape)
  dark: {
    bg: "#0d0d0d",
    bgDark: "#1a1a1a",
    primary: "#d4c5a0", // white wine grape color
    primaryDark: "#c4b590",
    primaryLight: "#e4d5b0",
    primaryFaint: "rgba(212,197,160,0.08)",
    accent: "#C9A84C",
    accentLight: "#dcc478",
    accentFaint: "rgba(201,168,76,0.12)",
    text: "#f0f0f0",
    textMuted: "#a0a0a0",
    textLight: "#707070",
    white: "#ffffff",
    border: "#2a2a2a",
  }
};

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const WINES = [
  { id: 1, name: "Château Margaux", vintage: 2018, region: "Bordeaux", country: "France", grape: "Cabernet Sauvignon", price: 420, tried: "Jan 12, 2025", lat: 44.9, lng: -0.7, notes: "Velvety tannins, dark cherry", img: "🍷", sweetness: 2, body: 9, oak: 8, fruit: 7, acid: 5, vineyard: "Château Margaux Estate" },
  { id: 2, name: "Penfolds Grange", vintage: 2019, region: "Barossa Valley", country: "Australia", grape: "Shiraz", price: 680, tried: "Jan 20, 2025", lat: -34.5, lng: 138.7, notes: "Spicy, full-bodied, smoky", img: "🍷", sweetness: 4, body: 10, oak: 9, fruit: 8, acid: 4, vineyard: "Penfolds" },
  { id: 3, name: "Opus One", vintage: 2017, region: "Napa Valley", country: "USA", grape: "Cabernet Sauvignon", price: 350, tried: "Feb 1, 2025", lat: 38.2, lng: -122.3, notes: "Elegant, balanced, cassis", img: "🍷", sweetness: 3, body: 8, oak: 7, fruit: 9, acid: 6, vineyard: "Opus One Winery" },
  { id: 4, name: "Sassicaia", vintage: 2020, region: "Tuscany", country: "Italy", grape: "Cabernet Sauvignon", price: 290, tried: "Feb 5, 2025", lat: 42.7, lng: 10.6, notes: "Herbaceous, structured, long finish", img: "🍷", sweetness: 2, body: 7, oak: 6, fruit: 7, acid: 7, vineyard: "Tenuta San Guido" },
  { id: 5, name: "Cloudy Bay", vintage: 2021, region: "Marlborough", country: "New Zealand", grape: "Sauvignon Blanc", price: 22, tried: "Feb 8, 2025", lat: -41.5, lng: 173.9, notes: "Bright citrus, tropical, crisp", img: "🥂", sweetness: 3, body: 3, oak: 1, fruit: 9, acid: 8, vineyard: "Cloudy Bay Vineyards" },
  { id: 6, name: "Dom Pérignon", vintage: 2015, region: "Champagne", country: "France", grape: "Chardonnay Blend", price: 250, tried: "Feb 10, 2025", lat: 49.0, lng: 3.9, notes: "Toasty, refined, persistent bubbles", img: "🥂", sweetness: 2, body: 5, oak: 4, fruit: 6, acid: 7, vineyard: "Moët & Chandon" },
];

const SOCIAL_POSTS = [
  { id: 1, user: "Sarah M.", avatar: "S", wine: WINES[0], text: "Finally tried Château Margaux at a tasting in Paris. The 2018 is absolutely stunning — worth every penny.", time: "2h ago", likes: 24, comments: 6 },
  { id: 2, user: "James K.", avatar: "J", wine: WINES[4], text: "Cloudy Bay at sunset on the beach. Simple perfection. Sometimes you don't need a $400 bottle.", time: "5h ago", likes: 41, comments: 12 },
  { id: 3, user: "Elena R.", avatar: "E", wine: null, text: "Hot take: Burgundy is overpriced and Languedoc deserves way more attention. Fight me.", time: "8h ago", likes: 87, comments: 33 },
  { id: 4, user: "Marco T.", avatar: "M", wine: WINES[1], text: "Penfolds Grange paired with aged cheddar. My brain just short-circuited.", time: "1d ago", likes: 56, comments: 18 },
  { id: 5, user: "Yuki N.", avatar: "Y", wine: WINES[5], text: "New Year's Eve was Dom. No regrets. Zero regrets.", time: "1d ago", likes: 103, comments: 9 },
];

const DISCOVER_WINES = [
  { id: 101, name: "Cayuga Estate Reserve", region: "Finger Lakes", country: "USA", grape: "Riesling", price: 28, match: 94, community: 4.6, img: "🍷", vineyard: "Cayuga Lake Winery" },
  { id: 102, name: "Catena Zapata", region: "Mendoza", country: "Argentina", grape: "Malbec", price: 95, match: 91, community: 4.8, img: "🍷", vineyard: "Bodega Catena Zapata" },
  { id: 103, name: "Concha y Toro Gran Reserva", region: "Maipo", country: "Chile", grape: "Cabernet Sauvignon", price: 45, match: 88, community: 4.5, img: "🍷", vineyard: "Concha y Toro" },
  { id: 104, name: "Whispering Angel", region: "Provence", country: "France", grape: "Grenache Blend", price: 32, match: 85, community: 4.3, img: "🥂", vineyard: "Château d'Esclans" },
  { id: 105, name: "Villa Maria Riserva", region: "Hawke's Bay", country: "New Zealand", grape: "Syrah", price: 38, match: 82, community: 4.4, img: "🍷", vineyard: "Villa Maria Estate" },
];

// ─── EMBEDDED EARTH TEXTURE ──────────────────────────────────────────────────
function generateEmbeddedEarthTexture() {
  const W = 512, H = 256;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");

  const ocean = ctx.createLinearGradient(0, 0, 0, H);
  ocean.addColorStop(0, "#0d2847");
  ocean.addColorStop(0.4, "#1a4d7a");
  ocean.addColorStop(0.6, "#1a4d7a");
  ocean.addColorStop(1, "#0d2847");
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, W, H);

  const px = (lat, lng) => [((lng + 180) / 360) * W, ((90 - lat) / 180) * H];

  const lands = [
    [[70,-140],[65,-128],[55,-122],[45,-123],[38,-121],[30,-114],[24,-106],[22,-100],[26,-94],[32,-86],[40,-78],[48,-72],[56,-64],[62,-66],[68,-74],[72,-80],[68,-88],[60,-96],[54,-104],[52,-112],[56,-122],[62,-132],[66,-138]],
    [[60,-45],[66,-40],[72,-46],[70,-54],[64,-54],[60,-48]],
    [[-5,-35],[-12,-42],[-20,-50],[-28,-56],[-36,-58],[-44,-66],[-52,-72],[-50,-66],[-42,-58],[-32,-48],[-24,-40],[-18,-34],[-12,-36],[-5,-35]],
    [[50,0],[54,5],[58,14],[62,18],[58,16],[50,12],[42,6],[38,2],[40,0],[50,0]],
    [[52,-6],[56,-2],[58,-4],[54,-6],[52,-6]],
    [[36,0],[30,6],[22,14],[14,24],[6,32],[0,34],[-8,34],[-16,34],[-24,34],[-30,28],[-24,22],[-16,14],[-8,6],[0,0],[8,8],[16,16],[24,14],[32,6],[36,2],[36,0]],
    [[40,40],[46,54],[52,68],[58,80],[64,92],[68,100],[64,112],[58,120],[50,112],[42,104],[34,96],[28,86],[26,76],[30,66],[36,56],[40,46],[40,40]],
    [[22,70],[16,76],[12,74],[16,70],[22,68],[22,70]],
    [[8,102],[4,106],[-2,108],[-4,106],[0,102],[6,100],[8,102]],
    [[-6,108],[-8,112],[-6,114],[-4,110],[-6,108]],
    [[-20,114],[-26,120],[-32,128],[-36,134],[-32,140],[-26,146],[-18,146],[-16,140],[-20,132],[-24,124],[-18,118],[-20,114]],
    [[34,132],[38,136],[36,138],[32,134],[34,132]],
    [[-38,174],[-40,176],[-38,176],[-36,174],[-38,174]],
  ];

  const greens = ["#2a6837","#347a42","#3d8a4d","#2e6f3c","#42944f","#266232"];
  lands.forEach((poly, i) => {
    ctx.beginPath();
    ctx.moveTo(...px(...poly[0]));
    for (let j = 1; j < poly.length; j++) ctx.lineTo(...px(...poly[j]));
    ctx.closePath();
    ctx.fillStyle = greens[i % greens.length];
    ctx.fill();
    ctx.strokeStyle = greens[(i + 1) % greens.length];
    ctx.lineWidth = 1.2;
    ctx.stroke();
  });

  ctx.fillStyle = "rgba(230,240,250,0.9)";
  ctx.fillRect(0, 0, W, H * 0.08);
  ctx.fillRect(0, H * 0.92, W, H * 0.08);

  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 16;
    d[i] = Math.min(255, Math.max(0, d[i] + n));
    d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + n));
    d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);

  return canvas;
}

// ─── UTILITY COMPONENTS ─────────────────────────────────────────────────────
function GoldBadge({ children, style = {}, theme }) {
  const c = theme === 'dark' ? COLORS.dark : COLORS.light;
  return (
    <span style={{
      background: `linear-gradient(135deg, ${c.accent}, ${c.accentLight})`,
      color: c.white, fontSize: 10, fontWeight: 700, letterSpacing: "0.08em",
      textTransform: "uppercase", padding: "3px 8px", borderRadius: 20,
      display: "inline-block", ...style
    }}>{children}</span>
  );
}

function Avatar({ text, size = 36, bg, theme }) {
  const c = theme === 'dark' ? COLORS.dark : COLORS.light;
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: bg || c.primary, display: "flex", alignItems: "center", justifyContent: "center",
      color: c.white, fontWeight: 700, fontSize: size * 0.4,
      fontFamily: "'Playfair Display', serif",
    }}>{text}</div>
  );
}

function WineChip({ wine, onClick, theme }) {
  const c = theme === 'dark' ? COLORS.dark : COLORS.light;
  return (
    <div onClick={onClick} style={{
      display: "flex", alignItems: "center", gap: 8, background: c.primaryFaint, borderRadius: 20, padding: "5px 10px",
      cursor: onClick ? "pointer" : "default"
    }}>
      <span style={{ fontSize: 16 }}>{wine.img}</span>
      <div>
        <div style={{ fontSize: 11, fontWeight: 600, color: c.primary }}>{wine.name}</div>
        <div style={{ fontSize: 9, color: c.textMuted }}>{wine.vintage} · {wine.region}</div>
      </div>
    </div>
  );
}

// ─── SPIDER CHART ────────────────────────────────────────────────────────────
function SpiderChart({ data, size = 180, labels = ["Sweetness", "Body", "Oak", "Fruit", "Acid"], theme }) {
  const c = theme === 'dark' ? COLORS.dark : COLORS.light;
  const center = size / 2;
  const radius = size * 0.38;
  const n = labels.length;
  const angleStep = (2 * Math.PI) / n;
  const startAngle = -Math.PI / 2;
  const getPoint = (i, r) => ({ x: center + r * Math.cos(startAngle + i * angleStep), y: center + r * Math.sin(startAngle + i * angleStep) });

  const gridLayers = [2, 4, 6, 8, 10].map(val => {
    const r = (val / 10) * radius;
    const pts = labels.map((_, i) => { const p = getPoint(i, r); return `${p.x},${p.y}`; }).join(" ");
    return <polygon key={val} points={pts} fill="none" stroke={val === 10 ? c.border : (theme === 'dark' ? '#2a2a2a' : "#ece9e3")} strokeWidth={val === 10 ? 1.2 : 0.7} />;
  });
  const axes = labels.map((_, i) => { const outer = getPoint(i, radius); return <line key={i} x1={center} y1={center} x2={outer.x} y2={outer.y} stroke={theme === 'dark' ? '#2a2a2a' : "#ece9e3"} strokeWidth={0.8} />; });
  const dataPoints = data.map((val, i) => { const p = getPoint(i, (val / 10) * radius); return `${p.x},${p.y}`; }).join(" ");
  const dots = data.map((val, i) => { const p = getPoint(i, (val / 10) * radius); return <circle key={i} cx={p.x} cy={p.y} r={3.5} fill={c.accent} stroke={c.white} strokeWidth={2} />; });
  const labelElements = labels.map((label, i) => { const p = getPoint(i, radius + 18); return <text key={i} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle" fontSize={9} fill={c.textMuted} fontFamily="'Inter', sans-serif" fontWeight={500}>{label}</text>; });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {gridLayers}{axes}
      <polygon points={dataPoints} fill={`${c.accent}26`} stroke={c.accent} strokeWidth={2} strokeLinejoin="round" />
      {dots}{labelElements}
    </svg>
  );
}

// ─── THREE.JS GLOBE ──────────────────────────────────────────────────────────
function latLngToVec3(lat, lng, r) {
  const latR = (lat * Math.PI) / 180;
  const lngR = (lng * Math.PI) / 180;
  return new THREE.Vector3(r * Math.cos(latR) * Math.sin(lngR), r * Math.sin(latR), r * Math.cos(latR) * Math.cos(lngR));
}

function clusterWines(wines) {
  const used = new Set();
  const out = [];
  wines.forEach((w, i) => {
    if (used.has(i)) return;
    const g = [w];
    wines.forEach((w2, j) => {
      if (i === j || used.has(j)) return;
      if (Math.abs(w.lat - w2.lat) < 4 && Math.abs(w.lng - w2.lng) < 6) { g.push(w2); used.add(j); }
    });
    used.add(i);
    out.push(g);
  });
  return out;
}

function ThreeGlobe({ wines, onPinClick, onClusterClick }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const W = container.clientWidth, H = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x08101f);

    const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 100);
    camera.position.set(0, 0.3, 3.4);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const starPositions = new Float32Array(800 * 3);
    for (let i = 0; i < starPositions.length; i++) starPositions[i] = (Math.random() - 0.5) * 40;
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.04 })));

    const R = 1.0;
    const earthGeo = new THREE.SphereGeometry(R, 64, 48);
    const earthTex = new THREE.CanvasTexture(generateEmbeddedEarthTexture());
    const earthMat = new THREE.MeshPhongMaterial({ map: earthTex, shininess: 18 });
    const earth = new THREE.Mesh(earthGeo, earthMat);
    scene.add(earth);

    const atmosGeo = new THREE.SphereGeometry(R * 1.018, 64, 48);
    const atmosMat = new THREE.MeshPhongMaterial({ color: 0x4499ff, transparent: true, opacity: 0.07, side: THREE.FrontSide });
    scene.add(new THREE.Mesh(atmosGeo, atmosMat));

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const sun = new THREE.DirectionalLight(0xffffff, 0.85);
    sun.position.set(3, 2, 2);
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0x334455, 0.25);
    fill.position.set(-2, -1, -2);
    scene.add(fill);

    const clusters = clusterWines(wines);
    const hitMeshes = [];
    const glows = [];

    clusters.forEach((cluster) => {
      const pos = latLngToVec3(cluster[0].lat, cluster[0].lng, R);
      const normal = pos.clone().normalize();
      const isMulti = cluster.length > 1;
      const pinR = isMulti ? 0.04 : 0.028;

      const pinMesh = new THREE.Mesh(
        new THREE.SphereGeometry(pinR, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0xC9A84C, metalness: 0.75, roughness: 0.2, emissive: 0xC9A84C, emissiveIntensity: 0.35 })
      );
      pinMesh.position.copy(pos).add(normal.clone().multiplyScalar(pinR));
      scene.add(pinMesh);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(pinR * 1.5, pinR * 0.2, 8, 24),
        new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.2, roughness: 0.6 })
      );
      ring.position.copy(pinMesh.position);
      ring.lookAt(pinMesh.position.clone().add(normal));
      scene.add(ring);

      const glowCv = document.createElement("canvas");
      glowCv.width = 64; glowCv.height = 64;
      const gc = glowCv.getContext("2d");
      const gr = gc.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, "rgba(201,168,76,0.7)");
      gr.addColorStop(0.45, "rgba(201,168,76,0.2)");
      gr.addColorStop(1, "rgba(201,168,76,0)");
      gc.fillStyle = gr;
      gc.fillRect(0, 0, 64, 64);
      const glowSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(glowCv), transparent: true, opacity: 0.65 }));
      glowSprite.position.copy(pinMesh.position);
      glowSprite.scale.set(0.14, 0.14, 1);
      scene.add(glowSprite);
      glows.push(glowSprite);

      const hit = new THREE.Mesh(new THREE.SphereGeometry(pinR * 4, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.copy(pinMesh.position);
      scene.add(hit);
      hitMeshes.push({ mesh: hit, cluster });
    });

    const sph = new THREE.Spherical().setFromVector3(camera.position);
    let dragging = false, prev = { x: 0, y: 0 }, lastPinch = 0, didDrag = false;

    const getXY = (e) => { const src = e.touches ? e.touches[0] : e; return { x: src.clientX, y: src.clientY }; };
    const pinchD = (e) => { const [a, b] = e.touches; return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); };
    const screenToNDC = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const src = e.touches ? e.touches[0] : (e.changedTouches ? e.changedTouches[0] : e);
      return new THREE.Vector2(((src.clientX - rect.left) / rect.width) * 2 - 1, -((src.clientY - rect.top) / rect.height) * 2 + 1);
    };

    const raycaster = new THREE.Raycaster();
    const tryHit = (e) => {
      raycaster.setFromCamera(screenToNDC(e), camera);
      const targets = hitMeshes.map(h => h.mesh);
      const hits = raycaster.intersectObjects(targets);
      if (hits.length > 0) {
        const idx = targets.indexOf(hits[0].object);
        const cluster = hitMeshes[idx].cluster;
        cluster.length > 1 ? onClusterClick(cluster) : onPinClick(cluster[0]);
        return true;
      }
      return false;
    };

    const onDown = (e) => { if (e.touches && e.touches.length === 2) { lastPinch = pinchD(e); return; } dragging = true; didDrag = false; prev = getXY(e); };
    const onMove = (e) => {
      if (e.touches && e.touches.length === 2) {
        const d = pinchD(e);
        sph.radius = Math.max(2.1, Math.min(5.8, sph.radius - (d - lastPinch) * 0.004));
        lastPinch = d;
        camera.position.setFromSpherical(sph); camera.lookAt(0, 0, 0);
        return;
      }
      if (!dragging) return;
      const cur = getXY(e);
      const dx = cur.x - prev.x, dy = cur.y - prev.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) didDrag = true;
      prev = cur;
      sph.theta -= dx * 0.005;
      sph.phi = Math.max(0.15, Math.min(Math.PI - 0.15, sph.phi + dy * 0.005));
      camera.position.setFromSpherical(sph); camera.lookAt(0, 0, 0);
    };
    const onUp = (e) => { if (!didDrag) tryHit(e); dragging = false; };
    const onWheel = (e) => { e.preventDefault(); sph.radius = Math.max(2.1, Math.min(5.8, sph.radius + e.deltaY * 0.0025)); camera.position.setFromSpherical(sph); camera.lookAt(0, 0, 0); };

    const el = renderer.domElement;
    el.addEventListener("mousedown",  onDown);
    el.addEventListener("mousemove",  onMove);
    el.addEventListener("mouseup",    onUp);
    el.addEventListener("mouseleave", () => { dragging = false; });
    el.addEventListener("touchstart", (e) => { e.preventDefault(); onDown(e); }, { passive: false });
    el.addEventListener("touchmove",  (e) => { e.preventDefault(); onMove(e); }, { passive: false });
    el.addEventListener("touchend",   (e) => { e.preventDefault(); onUp(e); }, { passive: false });
    el.addEventListener("wheel",      onWheel, { passive: false });

    let raf;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!dragging) { sph.theta -= 0.0007; camera.position.setFromSpherical(sph); camera.lookAt(0, 0, 0); }
      const t = Date.now() * 0.001;
      glows.forEach((g, i) => { g.material.opacity = 0.45 + 0.25 * Math.sin(t * 2.2 + i * 1.3); });
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => { const w = container.clientWidth, h = container.clientHeight; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h); };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (container.contains(el)) container.removeChild(el);
    };
  }, [wines, onPinClick, onClusterClick]);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}

// ─── MODALS ──────────────────────────────────────────────────────────────────
function ScanModal({ onClose, theme }) {
  const c = theme === 'dark' ? COLORS.dark : COLORS.light;
  const [step, setStep] = useState("upload");

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 300, display: "flex", alignItems: "flex-end", justifyContent: "center", animation: "fadeIn 0.2s" }} onClick={onClose}>
      <div style={{ background: c.bg, width: "100%", maxWidth: 420, borderRadius: "24px 24px 0 0", padding: "20px 24px 32px", maxHeight: "80vh", overflowY: "auto" }} onClick={e => e.stopPropagation()}>
        <div style={{ width: 36, height: 4, background: c.border, borderRadius: 2, margin: "0 auto 18px" }} />
        <h2 style={{ fontSize: 20, fontWeight: 700, color: c.text, fontFamily: "'Playfair Display', serif", margin: "0 0 6px" }}>Scan Wine Label</h2>
        <p style={{ fontSize: 12, color: c.textMuted, margin: "0 0 20px" }}>Take a photo or upload an image of the wine label</p>

        {step === "upload" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <button onClick={() => setStep("preview")} style={{ padding: "14px", borderRadius: 12, border: `2px dashed ${c.primary}`, background: c.primaryFaint, color: c.primary, fontSize: 14, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>📷 Take Photo</button>
            <button onClick={() => setStep("preview")} style={{ padding: "14px", borderRadius: 12, border: `2px dashed ${c.border}`, background: c.bgDark, color: c.text, fontSize: 14, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>🖼️ Upload from Gallery</button>
          </div>
        )}

        {step === "preview" && (
          <div>
            <div style={{ width: "100%", height: 200, background: c.bgDark, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}><span style={{ fontSize: 48 }}>🍷</span></div>
            <p style={{ fontSize: 13, color: c.textMuted, textAlign: "center", marginBottom: 16 }}>Processing image...</p>
            <button onClick={() => setStep("verify")} style={{ width: "100%", padding: "12px", borderRadius: 12, background: c.primary, color: c.white, fontSize: 14, fontWeight: 600, border: "none", cursor: "pointer" }}>Continue</button>
          </div>
        )}

        {step === "verify" && (
          <div>
            <div style={{ background: c.bgDark, borderRadius: 12, padding: 16, marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: c.textMuted, textTransform: "uppercase", marginBottom: 8 }}>Detected Wine</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: c.text, fontFamily: "'Playfair Display', serif" }}>Château Margaux</div>
              <div style={{ fontSize: 13, color: c.textMuted, marginTop: 4 }}>2018 · Bordeaux, France</div>
              <div style={{ fontSize: 13, color: c.textMuted }}>Cabernet Sauvignon · $420</div>
            </div>
            <p style={{ fontSize: 12, color: c.textMuted, textAlign: "center", marginBottom: 16 }}>Does this look correct?</p>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setStep("upload")} style={{ flex: 1, padding: "10px", borderRadius: 12, border: `1px solid ${c.border}`, background: "none", color: c.textMuted, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Re-scan</button>
              <button onClick={onClose} style={{ flex: 1, padding: "10px", borderRadius: 12, background: c.primary, color: c.white, fontSize: 13, fontWeight: 600, border: "none", cursor: "pointer" }}>Confirm & Rate</button>
            </div>
          </div>
        )}

        <button onClick={onClose} style={{ marginTop: 14, width: "100%", padding: "10px", border: `1px solid ${c.border}`, borderRadius: 12, background: "none", color: c.textMuted, fontSize: 12, cursor: "pointer" }}>Cancel</button>
      </div>
    </div>
  );
}

function CreatePostModal({ onClose, wines, theme, onWineClick }) {
  const c = theme === 'dark' ? COLORS.dark : COLORS.light;
  const [text, setText] = useState("");
  const [selectedWine, setSelectedWine] = useState(null);
  const startY = useRef(0);

  const handleTouchStart = (e) => { startY.current = e.touches[0].clientY; };
  const handleTouchMove = (e) => {
    const currentY = e.touches[0].clientY;
    if (currentY - startY.current > 50) onClose();
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 200, display: "flex", alignItems: "flex-end", justifyContent: "center", animation: "fadeIn 0.2s" }} onClick={onClose}>
      <div onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} style={{ background: c.bg, width: "100%", maxWidth: 420, borderRadius: "24px 24px 0 0", padding: "20px 24px 32px", maxHeight: "85vh", overflowY: "auto" }} onClick={e => e.stopPropagation()}>
        <div style={{ width: 36, height: 4, background: c.border, borderRadius: 2, margin: "0 auto 16px" }} />
        <h2 style={{ fontSize: 20, fontWeight: 700, color: c.text, fontFamily: "'Playfair Display', serif", margin: "0 0 4px" }}>Create Post</h2>
        <p style={{ fontSize: 12, color: c.textMuted, margin: "0 0 18px" }}>Share your wine experience with the community</p>

        <textarea value={text} onChange={e => setText(e.target.value)} placeholder="What did you think of this wine?" style={{ width: "100%", minHeight: 100, padding: 12, borderRadius: 12, border: `1px solid ${c.border}`, fontSize: 13, fontFamily: "inherit", resize: "vertical", marginBottom: 14, background: c.bgDark, color: c.text }} />

        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: c.textMuted, textTransform: "uppercase", marginBottom: 8 }}>Attach Wine (Optional)</div>
          {selectedWine ? (
            <div style={{ display: "flex", alignItems: "center", gap: 10, background: c.primaryFaint, borderRadius: 12, padding: 10 }}>
              <span style={{ fontSize: 22 }}>{selectedWine.img}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: c.primary }}>{selectedWine.name}</div>
                <div style={{ fontSize: 11, color: c.textMuted }}>{selectedWine.vintage} · {selectedWine.region}</div>
              </div>
              <button onClick={() => setSelectedWine(null)} style={{ background: "none", border: "none", fontSize: 16, cursor: "pointer", color: c.textMuted }}>×</button>
            </div>
          ) : (
            <div style={{ maxHeight: 160, overflowY: "auto", border: `1px solid ${c.border}`, borderRadius: 12, padding: 8, background: c.bgDark }}>
              {wines.map(w => (
                <div key={w.id} onClick={() => setSelectedWine(w)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 6px", cursor: "pointer", borderRadius: 8, transition: "background 0.15s" }} onMouseEnter={e => e.currentTarget.style.background = c.border} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <span style={{ fontSize: 18 }}>{w.img}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: c.text }}>{w.name}</div>
                    <div style={{ fontSize: 10, color: c.textMuted }}>{w.vintage} · {w.region}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <button onClick={onClose} style={{ width: "100%", padding: "12px", borderRadius: 12, background: c.primary, color: c.white, fontSize: 14, fontWeight: 600, border: "none", cursor: "pointer", marginBottom: 10 }}>Post</button>
        <button onClick={onClose} style={{ width: "100%", padding: "10px", border: `1px solid ${c.border}`, borderRadius: 12, background: "none", color: c.textMuted, fontSize: 12, cursor: "pointer" }}>Cancel</button>
      </div>
    </div>
  );
}

function WineDetailModal({ wine, onClose, theme }) {
  const c = theme === 'dark' ? COLORS.dark : COLORS.dark;
  if (!wine) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 200, display: "flex", alignItems: "flex-end", justifyContent: "center", animation: "fadeIn 0.2s" }} onClick={onClose}>
      <div style={{ background: c.bg, width: "100%", maxWidth: 420, borderRadius: "24px 24px 0 0", padding: "20px 24px 32px", maxHeight: "85vh", overflowY: "auto" }} onClick={e => e.stopPropagation()}>
        <div style={{ width: 36, height: 4, background: c.border, borderRadius: 2, margin: "0 auto 16px" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: c.primaryFaint, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>{wine.img}</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: c.text, fontFamily: "'Playfair Display', serif" }}>{wine.name}</div>
            <div style={{ fontSize: 12, color: c.textMuted }}>{wine.vintage} · {wine.region}, {wine.country}</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
          <span style={{ fontSize: 11, background: c.primaryFaint, color: c.primary, padding: "3px 10px", borderRadius: 20, fontWeight: 600 }}>{wine.grape}</span>
          <span style={{ fontSize: 11, background: c.bgDark, color: c.textMuted, padding: "3px 10px", borderRadius: 20 }}>${wine.price}</span>
          <span style={{ fontSize: 11, background: c.accentFaint, color: c.accent, padding: "3px 10px", borderRadius: 20, fontWeight: 600 }}>{wine.vineyard}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}>
          <SpiderChart data={[wine.sweetness, wine.body, wine.oak, wine.fruit, wine.acid]} size={180} theme={theme} />
        </div>
        <div style={{ background: c.bgDark, borderRadius: 12, padding: "12px 14px", marginBottom: 14 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: c.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Tasting Notes</div>
          <div style={{ fontSize: 13, color: c.text }}>{wine.notes}</div>
        </div>
        <div style={{ fontSize: 11, color: c.textMuted, marginBottom: 16 }}>Tried {wine.tried}</div>
        <button onClick={onClose} style={{ width: "100%", padding: "10px", border: "none", borderRadius: 12, background: c.primary, color: c.white, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Close</button>
      </div>
    </div>
  );
}

function SettingsModal({ onClose, theme, onThemeToggle }) {
  const c = theme === 'dark' ? COLORS.dark : COLORS.light;
  const [view, setView] = useState("main");

  const sections = [
    { key: "account", label: "Your Account", icon: "👤" },
    { key: "security", label: "Security & 2FA", icon: "🔒" },
    { key: "privacy", label: "Privacy", icon: "🛡️" },
    { key: "notifications", label: "Notifications", icon: "🔔" },
    { key: "data", label: "User Data", icon: "📊" },
  ];

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 300, display: "flex", alignItems: "flex-end", justifyContent: "center", animation: "fadeIn 0.2s" }} onClick={onClose}>
      <div style={{ background: c.bg, width: "100%", maxWidth: 420, borderRadius: "24px 24px 0 0", padding: "20px 24px 32px", maxHeight: "80vh", overflowY: "auto" }} onClick={e => e.stopPropagation()}>
        <div style={{ width: 36, height: 4, background: c.border, borderRadius: 2, margin: "0 auto 18px" }} />
        
        {view === "main" && (
          <>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: c.text, fontFamily: "'Playfair Display', serif", margin: "0 0 20px" }}>Settings</h2>
            
            {/* Dark mode toggle */}
            <div onClick={onThemeToggle} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", background: c.bgDark, borderRadius: 12, marginBottom: 12, cursor: "pointer" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 20 }}>{theme === 'dark' ? '🌙' : '☀️'}</span>
                <span style={{ fontSize: 14, fontWeight: 600, color: c.text }}>Dark Mode</span>
              </div>
              <div style={{ width: 44, height: 24, borderRadius: 12, background: theme === 'dark' ? c.primary : c.border, position: "relative", transition: "background 0.3s" }}>
                <div style={{ width: 20, height: 20, borderRadius: "50%", background: c.white, position: "absolute", top: 2, left: theme === 'dark' ? 22 : 2, transition: "left 0.3s" }} />
              </div>
            </div>

            {sections.map(s => (
              <div key={s.key} onClick={() => setView(s.key)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", background: c.bgDark, borderRadius: 12, marginBottom: 8, cursor: "pointer" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 18 }}>{s.icon}</span>
                  <span style={{ fontSize: 14, fontWeight: 600, color: c.text }}>{s.label}</span>
                </div>
                <span style={{ color: c.textLight }}>›</span>
              </div>
            ))}
          </>
        )}

        {view !== "main" && (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <span onClick={() => setView("main")} style={{ fontSize: 20, color: c.primary, cursor: "pointer" }}>←</span>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: c.text, fontFamily: "'Playfair Display', serif", margin: 0 }}>{sections.find(s => s.key === view)?.label}</h2>
            </div>
            <p style={{ fontSize: 13, color: c.textMuted, textAlign: "center", padding: "40px 20px" }}>Settings for {sections.find(s => s.key === view)?.label.toLowerCase()} coming soon...</p>
          </>
        )}

        <button onClick={onClose} style={{ marginTop: 14, width: "100%", padding: "10px", border: `1px solid ${c.border}`, borderRadius: 12, background: "none", color: c.textMuted, fontSize: 12, cursor: "pointer" }}>Close</button>
      </div>
    </div>
  );
}

function PostMenuModal({ onClose, theme }) {
  const c = theme === 'dark' ? COLORS.dark : COLORS.light;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 250, display: "flex", alignItems: "flex-end", justifyContent: "center", animation: "fadeIn 0.15s" }} onClick={onClose}>
      <div style={{ background: c.bg, width: "100%", maxWidth: 420, borderRadius: "20px 20px 0 0", padding: "12px 20px 28px" }} onClick={e => e.stopPropagation()}>
        <div style={{ width: 36, height: 4, background: c.border, borderRadius: 2, margin: "0 auto 16px" }} />
        {[
          { label: "Report Post", icon: "🚩", color: "#e74c3c" },
          { label: "Flag Content", icon: "⚠️", color: "#f39c12" },
          { label: "Not Interested", icon: "👎", color: c.textMuted },
        ].map(opt => (
          <div key={opt.label} onClick={onClose} style={{ padding: "14px 12px", borderRadius: 10, marginBottom: 6, cursor: "pointer", display: "flex", alignItems: "center", gap: 12, background: c.bgDark }}>
            <span style={{ fontSize: 18 }}>{opt.icon}</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: opt.color }}>{opt.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SearchModal({ onClose, wines, theme, onWineClick }) {
  const c = theme === 'dark' ? COLORS.dark : COLORS.light;
  const [query, setQuery] = useState("");
  const filtered = wines.filter(w => 
    w.name.toLowerCase().includes(query.toLowerCase()) || 
    w.region.toLowerCase().includes(query.toLowerCase()) ||
    w.vineyard.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div style={{ position: "fixed", inset: 0, background: c.bg, zIndex: 300, display: "flex", flexDirection: "column", animation: "fadeIn 0.2s" }}>
      <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: 12, borderBottom: `1px solid ${c.border}` }}>
        <span onClick={onClose} style={{ fontSize: 20, color: c.primary, cursor: "pointer" }}>←</span>
        <input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Search wines, regions, vineyards..." style={{ flex: 1, padding: "10px 14px", borderRadius: 12, border: `1px solid ${c.border}`, fontSize: 14, background: c.bgDark, color: c.text }} />
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "12px 20px" }}>
        {filtered.length === 0 && <p style={{ fontSize: 13, color: c.textMuted, textAlign: "center", marginTop: 40 }}>No results found</p>}
        {filtered.map(w => (
          <div key={w.id} onClick={() => { onWineClick(w); onClose(); }} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: `1px solid ${c.border}`, cursor: "pointer" }}>
            <span style={{ fontSize: 24 }}>{w.img}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: c.text }}>{w.name}</div>
              <div style={{ fontSize: 12, color: c.textMuted }}>{w.vintage} · {w.region} · {w.vineyard}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CommentsModal({ onClose, postId, theme }) {
  const c = theme === 'dark' ? COLORS.dark : COLORS.light;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 250, display: "flex", alignItems: "flex-end", justifyContent: "center", animation: "fadeIn 0.2s" }} onClick={onClose}>
      <div style={{ background: c.bg, width: "100%", maxWidth: 420, borderRadius: "24px 24px 0 0", padding: "20px 24px 32px", maxHeight: "85vh", overflowY: "auto" }} onClick={e => e.stopPropagation()}>
        <div style={{ width: 36, height: 4, background: c.border, borderRadius: 2, margin: "0 auto 16px" }} />
        <h2 style={{ fontSize: 18, fontWeight: 700, color: c.text, fontFamily: "'Playfair Display', serif", margin: "0 0 16px" }}>Comments</h2>
        <p style={{ fontSize: 13, color: c.textMuted, textAlign: "center", padding: "40px 20px" }}>Comments feature coming soon...</p>
        <button onClick={onClose} style={{ width: "100%", padding: "10px", border: `1px solid ${c.border}`, borderRadius: 12, background: "none", color: c.textMuted, fontSize: 12, cursor: "pointer" }}>Close</button>
      </div>
    </div>
  );
}

// ─── TABS ────────────────────────────────────────────────────────────────────
function GlobeTab({ theme, onWineClick }) {
  const [selectedWine, setSelectedWine] = useState(null);
  const [selectedCluster, setSelectedCluster] = useState(null);
  const c = theme === 'dark' ? COLORS.dark : COLORS.light;

  const handleWineClick = (wine) => {
    setSelectedWine(wine);
    if (onWineClick) onWineClick(wine);
  };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", position: "relative", overflow: "hidden", background: "#08101f" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 20, padding: "14px 20px", pointerEvents: "none", background: "linear-gradient(to bottom, rgba(8,16,31,0.7) 0%, transparent 100%)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: c.white, fontFamily: "'Playfair Display', serif", margin: 0 }}>Globe</h1>
          <GoldBadge theme={theme}>{WINES.length} Wines</GoldBadge>
        </div>
      </div>

      <div style={{ flex: 1, position: "relative" }}>
        <ThreeGlobe wines={WINES} onPinClick={handleWineClick} onClusterClick={setSelectedCluster} />
        <div style={{ position: "absolute", bottom: 14, left: 0, right: 0, textAlign: "center", pointerEvents: "none", zIndex: 5 }}>
          <span style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", letterSpacing: "0.07em" }}>DRAG · PINCH · TAP PINS</span>
        </div>
      </div>

      {selectedCluster && (
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: c.bg, borderRadius: "20px 20px 0 0", boxShadow: "0 -4px 24px rgba(0,0,0,0.18)", padding: "12px 20px 24px", zIndex: 50, animation: "slideUp 0.25s ease" }}>
          <div style={{ width: 36, height: 4, background: c.border, borderRadius: 2, margin: "0 auto 14px" }} />
          <div style={{ fontSize: 13, fontWeight: 700, color: c.primary, marginBottom: 2, fontFamily: "'Playfair Display', serif" }}>{selectedCluster[0].region}, {selectedCluster[0].country}</div>
          <div style={{ fontSize: 11, color: c.textMuted, marginBottom: 12 }}>{selectedCluster.length} wines from this region</div>
          {selectedCluster.map(w => (
            <div key={w.id} onClick={() => { setSelectedCluster(null); handleWineClick(w); }} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: `1px solid ${c.border}`, cursor: "pointer" }}>
              <span style={{ fontSize: 22 }}>{w.img}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: c.text }}>{w.name}</div>
                <div style={{ fontSize: 11, color: c.textMuted }}>{w.vintage}</div>
              </div>
              <span style={{ color: c.textLight, fontSize: 18 }}>›</span>
            </div>
          ))}
          <button onClick={() => setSelectedCluster(null)} style={{ marginTop: 10, width: "100%", padding: "8px", border: `1px solid ${c.border}`, borderRadius: 10, background: "none", color: c.textMuted, fontSize: 12, cursor: "pointer" }}>Close</button>
        </div>
      )}

      <WineDetailModal wine={selectedWine} onClose={() => setSelectedWine(null)} theme={theme} />
    </div>
  );
}

function CellarTab({ onCreatePost, theme, onWineClick, onSearch }) {
  const c = theme === 'dark' ? COLORS.dark : COLORS.light;
  const [liked, setLiked] = useState({});
  const [menuPost, setMenuPost] = useState(null);
  const [commentsPost, setCommentsPost] = useState(null);

  return (
    <div style={{ flex: 1, overflowY: "auto" }}>
      <div style={{ padding: "16px 20px 12px", background: c.bg, position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: c.text, fontFamily: "'Playfair Display', serif", margin: 0 }}>Cellar</h1>
          <div style={{ display: "flex", gap: 12 }}>
            <span onClick={onSearch} style={{ fontSize: 20, cursor: "pointer", color: c.textMuted }}>🔍</span>
            <span onClick={onCreatePost} style={{ fontSize: 20, cursor: "pointer", color: c.primary }}>＋</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 10, overflowX: "auto", paddingBottom: 4 }}>
          {["All","Trending","Community Favs"].map((f, i) => (
            <span key={f} style={{ fontSize: 11, fontWeight: 600, padding: "5px 12px", borderRadius: 20, whiteSpace: "nowrap", cursor: "pointer", background: i===0 ? c.primary : "transparent", color: i===0 ? c.white : c.textMuted, border: i===0 ? "none" : `1px solid ${c.border}` }}>{f}</span>
          ))}
        </div>
      </div>
      {SOCIAL_POSTS.map(post => (
        <div key={post.id} style={{ background: c.bg, padding: "16px 20px", borderBottom: `1px solid ${c.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <Avatar text={post.avatar} size={34} theme={theme} />
            <div style={{ flex: 1 }}><span style={{ fontSize: 13, fontWeight: 700, color: c.text }}>{post.user}</span><span style={{ fontSize: 11, color: c.textLight, marginLeft: 6 }}>{post.time}</span></div>
            <span onClick={() => setMenuPost(post.id)} style={{ fontSize: 18, color: c.textLight, cursor: "pointer" }}>···</span>
          </div>
          {post.wine && <div style={{ marginBottom: 10 }}><WineChip wine={post.wine} onClick={() => onWineClick(post.wine)} theme={theme} /></div>}
          <p style={{ fontSize: 13, color: c.text, margin: "0 0 12px", lineHeight: 1.5 }}>{post.text}</p>
          <div style={{ display: "flex", gap: 18 }}>
            <span onClick={() => setLiked(p => ({ ...p, [post.id]: !p[post.id] }))} style={{ fontSize: 13, color: liked[post.id] ? c.accent : c.textMuted, cursor: "pointer", fontWeight: liked[post.id] ? 700 : 400 }}>{liked[post.id] ? "♥" : "♡"} {post.likes + (liked[post.id]?1:0)}</span>
            <span onClick={() => setCommentsPost(post.id)} style={{ fontSize: 13, color: c.textMuted, cursor: "pointer" }}>💬 {post.comments}</span>
            <span style={{ fontSize: 13, color: c.textMuted, cursor: "pointer" }}>↗</span>
          </div>
        </div>
      ))}
      {menuPost && <PostMenuModal onClose={() => setMenuPost(null)} theme={theme} />}
      {commentsPost && <CommentsModal onClose={() => setCommentsPost(null)} postId={commentsPost} theme={theme} />}
    </div>
  );
}

function DiscoverTab({ theme, onWineClick }) {
  const c = theme === 'dark' ? COLORS.dark : COLORS.light;
  const [section, setSection] = useState("foryou");
  const [cart, setCart] = useState({});
  const [vineyardFilter, setVineyardFilter] = useState("");
  
  const vineyards = [...new Set(DISCOVER_WINES.map(w => w.vineyard))];
  const filtered = vineyardFilter ? DISCOVER_WINES.filter(w => w.vineyard === vineyardFilter) : DISCOVER_WINES;

  return (
    <div style={{ flex: 1, overflowY: "auto" }}>
      <div style={{ padding: "16px 20px 0", background: c.bg, position: "sticky", top: 0, zIndex: 10 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: c.text, fontFamily: "'Playfair Display', serif", margin: "0 0 12px" }}>Discover</h1>
        <div style={{ display: "flex", borderBottom: `2px solid ${c.border}` }}>
          {[{k:"foryou",l:"For You"},{k:"marketplace",l:"Marketplace"},{k:"trending",l:"Trending"}].map(t => (
            <button key={t.k} onClick={() => setSection(t.k)} style={{ flex: 1, padding: "8px 0", border: "none", background: "none", cursor: "pointer", fontSize: 12, fontWeight: section===t.k?700:500, color: section===t.k?c.primary:c.textMuted, borderBottom: section===t.k ? `2.5px solid ${c.accent}` : "2.5px solid transparent", marginBottom: -2 }}>{t.l}</button>
          ))}
        </div>
      </div>
      <div style={{ padding: "16px 20px" }}>
        {/* Vineyard filter */}
        {section === "marketplace" && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: c.textMuted, textTransform: "uppercase", marginBottom: 8 }}>Filter by Vineyard</div>
            <select value={vineyardFilter} onChange={e => setVineyardFilter(e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: `1px solid ${c.border}`, background: c.bgDark, color: c.text, fontSize: 13, cursor: "pointer" }}>
              <option value="">All Vineyards</option>
              {vineyards.map(v => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>
        )}

        {section === "foryou" && (
          <div style={{ background: `linear-gradient(135deg, ${c.primaryDark}, ${c.primary})`, borderRadius: 16, padding: 18, marginBottom: 18, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -20, right: -20, width: 100, height: 100, borderRadius: "50%", background: "rgba(255,255,255,0.06)" }} />
            <GoldBadge theme={theme}>✦ AI Match 94%</GoldBadge>
            <div style={{ fontSize: 17, fontWeight: 700, color: c.white, fontFamily: "'Playfair Display', serif", marginTop: 8 }}>Cayuga Estate Reserve</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", marginTop: 2 }}>Riesling · Finger Lakes, USA · $28</div>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.85)", margin: "10px 0 0", lineHeight: 1.5 }}>Based on your love of structured whites with high acidity, this is a top pick.</p>
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {(section === "marketplace" ? filtered : DISCOVER_WINES.slice(section === "foryou" ? 1 : 0)).map(w => (
            <div key={w.id} style={{ display: "flex", alignItems: "center", gap: 12, background: c.bgDark, borderRadius: 14, padding: "12px 14px", border: `1px solid ${c.border}` }}>
              <div onClick={() => onWineClick(w)} style={{ width: 44, height: 44, borderRadius: 12, background: c.primaryFaint, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, cursor: "pointer" }}>{w.img}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span onClick={() => onWineClick(w)} style={{ fontSize: 13, fontWeight: 700, color: c.text, cursor: "pointer" }}>{w.name}</span>
                  {section === "foryou" && <GoldBadge theme={theme} style={{ fontSize: 8, padding: "2px 5px" }}>{w.match}%</GoldBadge>}
                </div>
                <div style={{ fontSize: 11, color: c.textMuted }}>{w.grape} · {w.region} · <span style={{ color: c.primary, fontWeight: 600 }}>${w.price}</span></div>
                <div style={{ fontSize: 10, color: c.textLight, marginTop: 2 }}>⭐ {w.community} · {w.vineyard}</div>
              </div>
              <button onClick={() => setCart(p => ({...p, [w.id]: !p[w.id]}))} style={{ padding: "7px 12px", borderRadius: 10, border: "none", cursor: "pointer", fontSize: 11, fontWeight: 700, background: cart[w.id] ? c.accent : c.primary, color: c.white }}>{cart[w.id] ? "Added ✓" : "Add"}</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProfileTab({ theme, wines }) {
  const c = theme === 'dark' ? COLORS.dark : COLORS.light;
  const [showStats, setShowStats] = useState(false);
  const avg = (fn) => Math.round(wines.reduce((s, w) => s + fn(w), 0) / wines.length * 10) / 10;
  const spider = [avg(w=>w.sweetness), avg(w=>w.body), avg(w=>w.oak), avg(w=>w.fruit), avg(w=>w.acid)];
  const regions = [...new Set(wines.map(w => w.region))];
  const countries = [...new Set(wines.map(w => w.country))];

  if (showStats) return (
    <div style={{ flex: 1, overflowY: "auto" }}>
      <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: 10 }}>
        <span onClick={() => setShowStats(false)} style={{ fontSize: 20, color: c.primary, cursor: "pointer" }}>←</span>
        <h1 style={{ fontSize: 18, fontWeight: 700, color: c.text, fontFamily: "'Playfair Display', serif", margin: 0 }}>Wine Stats</h1>
      </div>
      <div style={{ padding: "0 20px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {[
          { l: "Total Wines", v: wines.length, i: "🍷", c: c.primary },
          { l: "Regions", v: regions.length, i: "🌍", c: c.primaryLight },
          { l: "Countries", v: countries.length, i: "🗺️", c: c.accent },
          { l: "Avg Price", v: `$${Math.round(wines.reduce((s,w)=>s+w.price,0)/wines.length)}`, i: "💰", c: c.accentLight },
          { l: "Top Grape", v: "Cab Sauv", i: "🍇", c: c.primaryDark },
          { l: "Top Region", v: "France", i: "📍", c: c.textMuted },
        ].map((s, i) => (
          <div key={i} style={{ background: c.bgDark, borderRadius: 14, padding: 16, border: `1px solid ${c.border}` }}>
            <div style={{ fontSize: 22, marginBottom: 6 }}>{s.i}</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: s.c, fontFamily: "'Playfair Display', serif" }}>{s.v}</div>
            <div style={{ fontSize: 11, color: c.textMuted }}>{s.l}</div>
          </div>
        ))}
      </div>
      <div style={{ padding: "20px 20px 0" }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: c.text, marginBottom: 10 }}>Regions Explored</div>
        {regions.map(r => {
          const cnt = wines.filter(w => w.region === r).length;
          return (
            <div key={r} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }}>
                <span style={{ color: c.text, fontWeight: 600 }}>{r}</span>
                <span style={{ color: c.textMuted }}>{cnt} wine{cnt>1?"s":""}</span>
              </div>
              <div style={{ height: 5, background: c.border, borderRadius: 3 }}>
                <div style={{ height: "100%", width: `${(cnt/wines.length)*100}%`, background: `linear-gradient(90deg, ${c.primary}, ${c.accent})`, borderRadius: 3 }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div style={{ flex: 1, overflowY: "auto" }}>
      <div style={{ padding: "16px 20px 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: c.text, fontFamily: "'Playfair Display', serif", margin: 0 }}>Profile</h1>
      </div>
      <div style={{ padding: "18px 20px 0", textAlign: "center" }}>
        <Avatar text="You" size={64} bg={`linear-gradient(135deg, ${c.primary}, ${c.primaryDark})`} theme={theme} />
        <div style={{ fontSize: 17, fontWeight: 700, color: c.text, fontFamily: "'Playfair Display', serif", marginTop: 10 }}>Your Palate</div>
        <div style={{ fontSize: 12, color: c.textMuted }}>Member since Jan 2025</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 24, marginTop: 12 }}>
          {[{v:wines.length,l:"Wines",c:c.primary},{v:regions.length,l:"Regions",c:c.accent}].map((s,i)=>(
            <div key={i} style={{ textAlign: "center" }}><div style={{ fontSize: 18, fontWeight: 800, color: s.c }}>{s.v}</div><div style={{ fontSize: 10, color: c.textMuted }}>{s.l}</div></div>
          ))}
        </div>
      </div>
      <div style={{ padding: "20px 20px 0", textAlign: "center" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 4 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: c.text, fontFamily: "'Playfair Display', serif" }}>Flavor Profile</span>
          <GoldBadge theme={theme}>Live</GoldBadge>
        </div>
        <div style={{ fontSize: 11, color: c.textMuted, marginBottom: 6 }}>Built from {wines.length} wines</div>
        <div style={{ display: "flex", justifyContent: "center" }}><SpiderChart data={spider} size={200} theme={theme} /></div>
        <div style={{ marginTop: 6 }}>
          {["Sweetness","Body","Oak","Fruit","Acid"].map((l, i) => (
            <div key={l} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <span style={{ fontSize: 11, color: c.textMuted, width: 62, textAlign: "right" }}>{l}</span>
              <div style={{ flex: 1, height: 5, background: c.border, borderRadius: 3 }}>
                <div style={{ height: "100%", width: `${(spider[i]/10)*100}%`, background: `linear-gradient(90deg, ${c.accent}, ${c.accentLight})`, borderRadius: 3 }} />
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, color: c.accent, width: 22 }}>{spider[i]}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ padding: "18px 20px 0" }}>
        <div onClick={() => setShowStats(true)} style={{ background: c.bgDark, border: `1px solid ${c.border}`, borderRadius: 14, padding: "14px 16px", display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: `linear-gradient(135deg, ${c.primaryFaint}, ${c.accentFaint})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🌍</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: c.text }}>Wine Stats</div>
            <div style={{ fontSize: 11, color: c.textMuted }}>{regions.length} regions · {countries.length} countries</div>
          </div>
          <span style={{ color: c.textLight, fontSize: 18 }}>›</span>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ────────────────────────────────────────────────────────────────
export default function VineyardApp() {
  const [tab, setTab] = useState("globe");
  const [theme, setTheme] = useState("light");
  const [showScanModal, setShowScanModal] = useState(false);
  const [showPostModal, setShowPostModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [selectedWine, setSelectedWine] = useState(null);
  const [myWines, setMyWines] = useState(WINES);

  const c = theme === 'dark' ? COLORS.dark : COLORS.light;

  const tabs = [
    { key: "cellar",   label: "Cellar",   icon: "🍾" },
    { key: "globe",    label: "Globe",    icon: "🌍" },
    { key: "discover", label: "Discover", icon: "✦"  },
    { key: "profile",  label: "Profile",  icon: "👤" },
  ];

  return (
    <div style={{ width: 390, height: 844, margin: "0 auto", background: c.bg, fontFamily: "'Inter', -apple-system, sans-serif", display: "flex", flexDirection: "column", borderRadius: 40, overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,0.18)", border: `1px solid ${c.border}`, position: "relative" }}>
      {/* Status bar */}
      <div style={{ height: 44, background: tab === "globe" ? "#08101f" : c.bg, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 28px", flexShrink: 0, transition: "background 0.3s" }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: tab === "globe" ? c.white : c.text }}>9:41</span>
        <div style={{ width: 120, height: 28, background: tab === "globe" ? c.white : c.text, borderRadius: 20 }} />
        <div style={{ display: "flex", gap: 4 }}>
          <span onClick={() => setShowSettingsModal(true)} style={{ fontSize: 12, color: tab === "globe" ? c.white : c.text, cursor: "pointer" }}>⚙️</span>
          <span style={{ fontSize: 12, color: tab === "globe" ? c.white : c.text }}>🔋</span>
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {tab === "cellar"   && <CellarTab onCreatePost={() => setShowPostModal(true)} theme={theme} onWineClick={setSelectedWine} onSearch={() => setShowSearchModal(true)} />}
        {tab === "globe"    && <GlobeTab theme={theme} onWineClick={setSelectedWine} />}
        {tab === "discover" && <DiscoverTab theme={theme} onWineClick={setSelectedWine} />}
        {tab === "profile"  && <ProfileTab theme={theme} wines={myWines} />}
      </div>

      {/* Scan Button (pill-shaped, sits above bottom nav) */}
      <div onClick={() => setShowScanModal(true)} style={{ position: "absolute", bottom: 94, left: "50%", transform: "translateX(-50%)", padding: "12px 32px", borderRadius: 100, background: `linear-gradient(135deg, ${c.primary}, ${c.primaryDark})`, boxShadow: `0 6px 20px ${c.primary}55, 0 2px 8px rgba(0,0,0,0.1)`, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, cursor: "pointer", zIndex: 100, transition: "all 0.2s", border: `2px solid ${c.bg}` }} onMouseEnter={e => { e.currentTarget.style.transform = "translateX(-50%) translateY(-2px)"; e.currentTarget.style.boxShadow = `0 8px 24px ${c.primary}66, 0 4px 12px rgba(0,0,0,0.15)`; }} onMouseLeave={e => { e.currentTarget.style.transform = "translateX(-50%) translateY(0)"; e.currentTarget.style.boxShadow = `0 6px 20px ${c.primary}55, 0 2px 8px rgba(0,0,0,0.1)`; }}>
        <span style={{ fontSize: 18 }}>📷</span>
        <span style={{ fontSize: 14, fontWeight: 700, color: c.white, letterSpacing: "0.03em" }}>Scan Wine</span>
      </div>

      {/* Bottom nav */}
      <div style={{ height: 82, background: c.bgDark, borderTop: `1px solid ${c.border}`, display: "flex", alignItems: "center", justifyContent: "space-around", padding: "0 10px", paddingBottom: 16, flexShrink: 0 }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{ flex: 1, border: "none", background: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, opacity: tab === t.key ? 1 : 0.45, transition: "opacity 0.2s" }}>
            <span style={{ fontSize: t.key === "discover" ? 18 : 20, color: tab === t.key ? c.primary : c.textMuted }}>{t.icon}</span>
            <span style={{ fontSize: 9.5, fontWeight: tab === t.key ? 700 : 500, color: tab === t.key ? c.primary : c.textMuted }}>{t.label}</span>
            {tab === t.key && <div style={{ width: 4, height: 4, borderRadius: "50%", background: c.accent }} />}
          </button>
        ))}
      </div>

      {/* Modals */}
      {showScanModal && <ScanModal onClose={() => setShowScanModal(false)} theme={theme} />}
      {showPostModal && <CreatePostModal wines={myWines} onClose={() => setShowPostModal(false)} theme={theme} onWineClick={setSelectedWine} />}
      {showSettingsModal && <SettingsModal onClose={() => setShowSettingsModal(false)} theme={theme} onThemeToggle={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} />}
      {showSearchModal && <SearchModal onClose={() => setShowSearchModal(false)} wines={[...myWines, ...DISCOVER_WINES]} theme={theme} onWineClick={setSelectedWine} />}
      {selectedWine && <WineDetailModal wine={selectedWine} onClose={() => setSelectedWine(null)} theme={theme} />}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap');
        @keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
        @keyframes fadeIn  { from { opacity: 0; }              to { opacity: 1; }              }
        * { -webkit-font-smoothing: antialiased; box-sizing: border-box; }
        ::-webkit-scrollbar { width: 0; }
      `}</style>
    </div>
  );
}
