/* Materiales PBR con texturas reales y luz de entorno HDRI (Fase 2 del taller v2).
   Carga progresiva: primero se ve el taller de siempre; cuando llegan las texturas, cada material gana relieve (normal)
   y rugosidad reales, sin cambiar su color (cada mundo conserva su paleta).
   Texturas CC0 en WebP: madera "Oak Veneer 01", cuero "Brown Leather" (Poly Haven) y papel
   "Paper 003" (ambientCG). HDRI "Art Studio" (Poly Haven) reducido a 512 px con su rango HDR (419 KB), solo en escritorio. */
import { R, S, T, lite, touch } from './01-escena.js';
import { deskMat } from './03-mesa.js';

const ligero = lite || touch;
const BASE = import.meta.env.BASE_URL;
const carga = new T.TextureLoader();
const maxA = Math.min(8, R.capabilities.getMaxAnisotropy());
/* tipo de material -> repetición de la textura y fuerza del relieve */
const SETS = { madera: { rep: [24, 16], n: .55 }, metal: { rep: [1.5, 1.5], n: .45 }, papel: { rep: [1, 1], n: .6 }, cuero: { rep: [2, 2], n: .7 } };

const textura = (nombre, rep) => new Promise(ok => carga.load(`${BASE}texturas/${nombre}.webp`, t => {
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = maxA; ok(t);
}, undefined, () => ok(null)));

/* Metal cepillado propio: vetas finas en un sentido y algunos rayones. Se dibuja un relieve en canvas y de él salen
   el mapa normal (diferencias finitas) y el de rugosidad (rayones más ásperos). Unos 30 ms una sola vez; 0 KB de descarga. */
function cepillado(n = 512) {
  const h = document.createElement('canvas'); h.width = h.height = n; const g = h.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 2600; i++) { const v = 100 + Math.random() * 56 | 0; g.fillStyle = `rgba(${v},${v},${v},${.25 + Math.random() * .35})`; g.fillRect(Math.random() * n - 60, Math.random() * n, 40 + Math.random() * 260, 1); }
  g.strokeStyle = 'rgba(40,40,40,.55)';
  for (let i = 0; i < 40; i++) { g.lineWidth = .6 + Math.random(); const x = Math.random() * n, y = Math.random() * n, a = Math.random() * Math.PI, l = 20 + Math.random() * 90; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  const d = g.getImageData(0, 0, n, n).data, H = (x, y) => d[(((y + n) % n) * n + ((x + n) % n)) * 4] / 255;
  const nc = document.createElement('canvas'); nc.width = nc.height = n; const nctx = nc.getContext('2d'), img = nctx.createImageData(n, n), o = img.data;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * 2.5, dy = (H(x, y + 1) - H(x, y - 1)) * 2.5, l = Math.hypot(dx, dy, 1), i = (y * n + x) * 4;
    o[i] = (-dx / l * .5 + .5) * 255; o[i + 1] = (dy / l * .5 + .5) * 255; o[i + 2] = (1 / l * .5 + .5) * 255; o[i + 3] = 255;
  }
  nctx.putImageData(img, 0, 0);
  const rc = document.createElement('canvas'); rc.width = rc.height = n; const r = rc.getContext('2d');
  r.fillStyle = '#a6a6a6'; r.fillRect(0, 0, n, n); r.globalAlpha = .35; r.drawImage(h, 0, 0);
  const mk = c => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...SETS.metal.rep); t.anisotropy = maxA; t.colorSpace = T.NoColorSpace; return t; };
  return { n: mk(nc), r: mk(rc) };
}

/* qué material es cada uno: marcados a mano (mesa, cuero) o deducidos (metal = metalness alto; papel = hojas con textura) */
deskMat.userData.pbr = 'madera';
const tipo = mt => mt.userData.pbr || (mt.metalness >= .8 ? 'metal' : (mt.map && mt.roughness >= .9 && mt.side === T.DoubleSide ? 'papel' : null));

async function materiales() {
  const usar = ligero ? ['madera', 'papel'] : ['madera', 'metal', 'papel', 'cuero'];   /* en celular solo lo liviano y sin rugosidad */
  const tex = {};
  await Promise.all(usar.map(async k => {
    if (k === 'metal') { tex.metal = cepillado(); return; }   /* propio, generado aquí: no se descarga */
    const { rep } = SETS[k];
    const [n, r] = await Promise.all([textura(`${k}_normal`, rep), ligero ? null : textura(`${k}_rugosidad`, rep)]);
    tex[k] = { n, r };
  }));
  const vistos = new Set();
  S.traverse(o => {
    if (!o.isMesh) return;
    [].concat(o.material).forEach(mt => {
      if (!mt || !mt.isMeshStandardMaterial || vistos.has(mt)) return;
      vistos.add(mt);
      const k = tipo(mt), t = k && tex[k];
      if (!t || !t.n) return;
      mt.normalMap = t.n; mt.normalScale.set(SETS[k].n, SETS[k].n);
      if (t.r) { mt.roughnessMap = t.r; mt.roughness = Math.min(1, mt.roughness * (k === 'metal' ? 2.3 : 1.5)); }   /* el mapa promedia ~.65; el metal queda satinado (gastado), sin reflejos de espejo */
      if (k !== 'madera') mt.bumpMap = null;   /* el relieve real reemplaza al microrrelieve genérico */
      mt.needsUpdate = true;
    });
  });
}

async function entornoHDRI() {
  if (ligero) return;
  const { HDRLoader } = await import('three/examples/jsm/loaders/HDRLoader.js');
  new HDRLoader().load(`${BASE}hdri/art_studio_512.hdr`, hdr => {
    const pm = new T.PMREMGenerator(R), viejo = S.environment;
    S.environment = pm.fromEquirectangular(hdr).texture;
    hdr.dispose(); pm.dispose(); if (viejo) viejo.dispose();
  }, undefined, () => {});
}

/* después de que el taller ya se dibujó al menos una vez */
/* cuando el navegador queda libre: no compite con la primera pintura ni con la intro */
const libre = window.requestIdleCallback || (f => setTimeout(f, 1200));
requestAnimationFrame(() => libre(() => { materiales().catch(() => {}); entornoHDRI().catch(() => {}); }, { timeout: 4000 }));
