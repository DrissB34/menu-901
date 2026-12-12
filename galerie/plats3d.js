/* Plats du 901 composés en 3D, ingrédient par ingrédient, d'après la carte.
   Tout est construit par le code (aucun fichier 3D externe). */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const V3 = THREE.Vector3, PI = Math.PI, DS = THREE.DoubleSide;

/* ---------- hasard reproductible ---------- */
let graine = 7;
const R = () => { graine = graine + 0x6D2B79F5 | 0; let t = Math.imul(graine ^ graine >>> 15, 1 | graine); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rr = (a, b) => a + R() * (b - a);
const bruit = (x, y, z) => (Math.sin(x * 1.7 + y * 2.3) + Math.sin(y * 1.9 + z * 2.7 + 1.3) + Math.sin(z * 2.1 + x * 1.3 + 2.1)) / 3;

/* ---------- textures et matières ---------- */
function tex(c1, c2, o = {}) {
  const s = 256, cv = document.createElement('canvas'); cv.width = cv.height = s;
  const x = cv.getContext('2d'); x.fillStyle = c1; x.fillRect(0, 0, s, s);
  for (let i = 0; i < (o.n || 90); i++) {
    const px = R() * s, py = R() * s, r = rr(8, 46), g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, c2); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalAlpha = rr(.08, .4); x.fillStyle = g; x.fillRect(px - r, py - r, 2 * r, 2 * r);
  }
  if (o.points) { x.globalAlpha = .9; x.fillStyle = o.points; for (let i = 0; i < (o.np || 300); i++) { x.beginPath(); x.arc(R() * s, R() * s, rr(.6, 1.7), 0, 7); x.fill(); } }
  if (o.lignes) { x.globalAlpha = .55; x.strokeStyle = o.lignes; x.lineWidth = o.lw || 5; for (let i = -s; i < s * 2; i += o.pas || 34) { x.beginPath(); x.moveTo(i, 0); x.bezierCurveTo(i + 30, s * .3, i - 10, s * .6, i + 40, s); x.stroke(); } }
  if (o.bandes) { o.bandes.forEach(([y, h, c]) => { x.globalAlpha = .85; x.fillStyle = c; x.fillRect(0, y * s, s, h * s); }); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (o.rep) t.repeat.set(o.rep, o.rep); return t;
}
function texGrain() {
  const s = 128, cv = document.createElement('canvas'); cv.width = cv.height = s;
  const x = cv.getContext('2d'), d = x.createImageData(s, s);
  for (let i = 0; i < s * s; i++) { const v = 90 + R() * 120; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; }
  x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t;
}
const grain = texGrain();
const M = (color, roughness = .7, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, side: DS, ...o });
const brillant = (color, roughness = .25, clearcoat = .8, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat, clearcoatRoughness: .2, side: DS, ...o });
const cuit = (c1, c2, roughness = .8, rep = 1, o = {}) => new THREE.MeshStandardMaterial({ map: tex(c1, c2, { rep, ...o }), roughness, bumpMap: grain, bumpScale: .7, side: DS });

const MAT = {
  ceramique: brillant('#f4efe3', .3, .7),
  bois: cuit('#8d5d36', '#5b381c', .7, 1, { lignes: '#4d2f17', lw: 2, pas: 14 }),
  pain: cuit('#d99c49', '#9b5718', .5), mie: M('#f3dfb4', .95), sesame: M('#f4e6c2', .6),
  steak: cuit('#5b3421', '#22100a', .92, 2), cheddar: brillant('#f7a51b', .42, .25),
  salade: cuit('#86ba45', '#4d8a22', .55), tomate: new THREE.MeshPhysicalMaterial({ map: tex('#d43a22', '#f27a55'), roughness: .3, clearcoat: .5, side: DS }),
  tomateCerise: brillant('#d6281c', .22, .9), cornichon: cuit('#8a9a34', '#56701c', .45), frit: cuit('#d8963a', '#9a5a1a', .85),
  saucePickles: brillant('#ecc9a0', .3, .6), sauceMiel: brillant('#dba622', .25, .8), miel: brillant('#d98e0c', .1, 1, { transparent: true, opacity: .88 }),
  poulet: cuit('#cf8a34', '#8a4c14', .95, 2), chevre: M('#f7f2e6', .75), confit: brillant('#5c2338', .3, .7),
  jambon: cuit('#74201f', '#3f0f10', .5), oignon: brillant('#a3477c', .4, .4), parmesan: M('#f3e3b1', .7), crouton: cuit('#e0ad62', '#a56a26', .9),
  balsamique: brillant('#2a1210', .15, 1), noix: cuit('#a06d3b', '#6a421f', .8, 2), pignon: M('#eedcaa', .6),
  burrata: new THREE.MeshPhysicalMaterial({ color: '#fcf9f1', roughness: .28, clearcoat: .5, sheen: 1, sheenColor: new THREE.Color('#ffffff') }),
  pesto: cuit('#55802a', '#2f5314', .6, 3), avocat: M('#d2db7c', .55), avocatPeau: M('#6f9238', .6),
  blanc: M('#fdfcf6', .4), jauneOeuf: brillant('#f3a10a', .15, 1), graineC: M('#e9d7a8', .6), graineN: M('#2a2420', .6),
  bacon: new THREE.MeshStandardMaterial({ map: tex('#7a2a22', '#4a1512', { bandes: [[.3, .09, '#e9c9a6'], [.62, .06, '#e3bd98']] }), roughness: .5, side: DS }),
  saumon: new THREE.MeshPhysicalMaterial({ map: tex('#f2804f', '#f79d6c', { lignes: '#fbd3b8', lw: 3, pas: 22 }), roughness: .35, clearcoat: .5, side: DS }),
  gaufre: cuit('#dda44c', '#a5601b', .7), brioche: cuit('#dfa650', '#9c5a1a', .55, .25),
  banane: cuit('#f4e3a6', '#e2c779', .6), choco: brillant('#3a2013', .35, .5), chocoLait: brillant('#6f4025', .3, .7), nutella: brillant('#4a2814', .2, .9),
  noisette: cuit('#b07a3c', '#7a4c1c', .6, 2), chantilly: M('#fffaf0', .55), mangue: brillant('#f6a31c', .35, .4), coulisMangue: brillant('#f5a012', .2, .9),
  passion: brillant('#f1b418', .15, 1), coco: M('#fffdf8', .8), framboise: brillant('#c2183c', .35, .5), coulisFramboise: brillant('#b9123a', .18, 1),
  groseille: brillant('#d30f22', .08, 1), pistache: M('#8fae45', .7), pistacheB: M('#7a5a3a', .7), pomme: brillant('#dd9a30', .25, .8),
  caramel: brillant('#c7781a', .15, 1), amande: cuit('#efdcb2', '#c89b5c', .6), cremeNoisette: brillant('#c59a6b', .3, .6), pralin: M('#d2a25a', .8),
  cremePistache: cuit('#a4b552', '#7d943a', .5, 2), kadaif: M('#dcaa48', .6), cookie: cuit('#d6a35c', '#a26a2a', .9, 2),
  velours: cuit('#a01f2c', '#6e121c', .9, .3), creme: M('#f8f2e7', .7), carotte: cuit('#b87430', '#8a4f1c', .9, .3, { points: '#e8862a', np: 160 }),
  citron: cuit('#f3db7a', '#e4c257', .85, .3, { points: '#2b2b33', np: 420 }), glace: brillant('#fffdf6', .3, .6), brownie: cuit('#3d2215', '#1f0f08', .8, .5),
  brownieDessus: brillant('#5d3622', .35, .5), orange: M('#ee8424', .6)
};

/* ---------- outils de forme ---------- */
function mesh(g, m) { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; }
function groupe(h, ...enfants) { const g = new THREE.Group(); enfants.forEach(e => g.add(e)); g.userData.h = h; return g; }
function bosse(g, amp, f = 1) {
  const p = g.attributes.position, v = new V3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const l = v.length() || 1; v.multiplyScalar(1 + amp * bruit(v.x * f, v.y * f, v.z * f) / l); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
function tour(points, seg = 56) { return new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), seg); }
function flaque(r, h, amp = .12) { /* disque épais au bord irrégulier */
  const g = new THREE.CylinderGeometry(r, r * 1.03, h, 44, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + amp * Math.sin(3 * a + 1) + amp * .6 * Math.sin(7 * a + 2); p.setX(i, x * k); p.setZ(i, z * k); }
  g.translate(0, h / 2, 0); g.computeVertexNormals(); return g;
}
function essaim(geo, mat, n, place) { /* beaucoup de petits éléments d'un coup */
  const im = new THREE.InstancedMesh(geo, mat, n), d = new THREE.Object3D();
  for (let i = 0; i < n; i++) { d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); place(d, i); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
  im.castShadow = im.receiveShadow = true; return im;
}
const surDisque = (rad, y = 0, min = 0) => { const r = min + Math.sqrt(R()) * (rad - min), a = R() * 2 * PI; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
function filet(mat, L, W, n, rayon = .12, yFn = null) { /* filet de sauce en zigzag */
  const pts = []; for (let i = 0; i <= n; i++) { const x = -L + 2 * L * i / n, z = (i % 2 ? 1 : -1) * W * rr(.6, 1); pts.push(new V3(x, yFn ? yFn(Math.hypot(x, z)) : 0, z)); }
  const o = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 10, rayon, 6), mat); if (!yFn) o.scale.y = .55; return o;
}

/* ---------- vaisselle ---------- */
const vaisselle = o => { o.userData.vaisselle = true; return o; };
const assiette = () => vaisselle(mesh(tour([[0, 0], [7, 0], [11.5, .7], [12, 1], [11.8, 1.1], [11.2, .85], [8, .35], [0, .35]], 72), MAT.ceramique));
const bol = () => vaisselle(mesh(tour([[0, 0], [3.2, 0], [3.7, .3], [8.3, 3.8], [8.7, 4.35], [8.4, 4.45], [7.9, 4], [3.4, .8], [0, .7]], 72), MAT.ceramique));
const planche = () => { const o = vaisselle(mesh(new THREE.CylinderGeometry(7.6, 7.5, .6, 64), MAT.bois)); o.position.y = .3; return o; };
const Y_ASSIETTE = .36;

/* ---------- feuilles ---------- */
const geoFeuille = {};
function feuilleGeo(type, ph) {
  const cle = type + ph; if (geoFeuille[cle]) return geoFeuille[cle];
  const g = new THREE.PlaneGeometry(1, 1, 6, 10), p = g.attributes.position, roq = type === 'roquette';
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2, v = p.getY(i) + .5;
    let w = Math.pow(Math.sin(PI * Math.min(1, v * .96 + .04)), .65);
    if (roq) w *= .5 + .5 * Math.abs(Math.sin(v * 8 + ph));
    const x = u * w * (roq ? .55 : .8);
    p.setXYZ(i, x, (v - .5) * (roq ? 3 : 2.3), .7 * x * x + .18 * Math.sin(v * 5 + ph) + .1 * Math.sin(u * 3 + ph * 2) * w);
  }
  g.computeVertexNormals(); return geoFeuille[cle] = g;
}
const matFeuille = {};
const POUSSES = ['#6fa53a', '#8cbf4a', '#4f8a2c', '#a3c95a', '#7db040', '#6b2d4a'], ROQUETTE = ['#3f7a26', '#4f8f2e', '#356a20', '#5a9a34'];
function feuille(type, palette) {
  const c = palette[Math.floor(R() * palette.length)];
  const o = mesh(feuilleGeo(type, Math.floor(R() * 3)), matFeuille[c] || (matFeuille[c] = M(c, .55)));
  o.rotation.order = 'YXZ'; o.rotation.set(-PI / 2 + rr(-.6, .6), R() * 2 * PI, rr(-.4, .4)); o.scale.setScalar(rr(.9, 1.5)); return o;
}
function lit(n, rad, y0, bombe, type = 'pousse', palette = POUSSES) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) { const f = feuille(type, palette), [x, , z] = surDisque(rad), r = Math.hypot(x, z); f.position.set(x, y0 + bombe * (1 - (r / rad) ** 2) * rr(.5, 1), z); g.add(f); }
  return g;
}

/* ---------- ingrédients ---------- */
const G = {
  tomateCerise: new THREE.SphereGeometry(.75, 22, 12, 0, 2 * PI, 0, PI / 2),
  crouton: bosse(new THREE.BoxGeometry(.9, .9, .9, 3, 3, 3), .07, 2),
  bandePoulet: (() => { const g = new THREE.IcosahedronGeometry(1, 4); g.scale(1.9, .55, .75); bosse(g, .13, 2.6); return g; })(),
  copeau: (() => { const g = new THREE.PlaneGeometry(1.7, .9, 8, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, .5 * x * x + .1 * Math.sin(x * 4)); } g.computeVertexNormals(); return g; })(),
  tranche: (() => { const g = new THREE.PlaneGeometry(3.2, 1.9, 14, 6); g.rotateX(-PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, .28 * Math.sin(x * 2.2) + .12 * Math.sin(z * 3.1 + x)); } g.computeVertexNormals(); return g; })(),
  noix: bosse(new THREE.IcosahedronGeometry(.55, 3), .12, 5),
  bille: new THREE.SphereGeometry(1, 16, 12),
  croissant: (() => { const s = new THREE.Shape(); s.absarc(0, 0, 2.4, PI * .08, PI * .92, false); s.absarc(0, -.9, 2.2, PI * .86, PI * .14, true); const g = new THREE.ExtrudeGeometry(s, { depth: .26, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2, curveSegments: 20 }); g.center(); return g; })(),
  chantilly: (() => {
    const N = 44, Mm = 56, H = 2.7, pos = [], idx = [];
    for (let i = 0; i <= N; i++) { const v = i / N, env = Math.pow(1 - v, .75) * (1 + .16 * Math.sin(v * PI * 5.2 + .6)); for (let j = 0; j <= Mm; j++) { const a = j / Mm * 2 * PI, r = 1.75 * env * (1 + .17 * Math.cos(7 * (a + v * 2.6))); pos.push(Math.cos(a) * r, v * H, Math.sin(a) * r); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < Mm; j++) { const a = i * (Mm + 1) + j, b = a + Mm + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  })()
};
const tomateCerise = () => mesh(G.tomateCerise, MAT.tomateCerise);
const anneauOignon = () => { const o = mesh(new THREE.TorusGeometry(rr(.7, 1.2), .1, 8, 30), MAT.oignon); o.rotation.set(PI / 2 + rr(-.4, .4), 0, rr(-.4, .4)); return o; };
const trancheJambon = () => { const o = mesh(G.tranche, MAT.jambon); o.rotation.set(rr(-.3, .3), R() * 2 * PI, rr(-.5, .5)); return o; };
const chantilly = (s = 1) => { const o = mesh(G.chantilly, MAT.chantilly); o.scale.setScalar(s); return o; };
const billes = (mat, n, rad, y, taille, ech = [1, 1, 1]) => essaim(G.bille, mat, n, d => { d.position.set(...surDisque(rad, y)); const s = taille * rr(.7, 1.2); d.scale.set(s * ech[0], s * ech[1], s * ech[2]); d.rotation.set(R() * 3, R() * 6, R() * 3); });
const eclats = (mat, n, rad, y, taille = .16) => essaim(new THREE.IcosahedronGeometry(1, 0), mat, n, d => { d.position.set(...surDisque(rad, y)); d.scale.setScalar(taille * rr(.6, 1.3)); d.rotation.set(R() * 6, R() * 6, R() * 6); });
function eventail(n, fabrique, pas = .55) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const o = fabrique(i); o.position.x += (i - (n - 1) / 2) * pas; g.add(o); } return g; }
function avocat() { return eventail(6, () => { const o = mesh(G.croissant, [MAT.avocat, MAT.avocatPeau]); o.rotation.set(-PI / 2 + .55, 0, 0); o.scale.setScalar(.85); o.position.y = .45; return o; }, .5); }
function oeuf() { const b = mesh(flaque(2.2, .16, .13), MAT.blanc), j = mesh(G.bille, MAT.jauneOeuf); j.scale.set(.8, .45, .8); j.position.set(.2, .22, .1); return groupe(.6, b, j); }
function gaufre() {
  const g = groupe(1.35), base = mesh(bosse(new THREE.BoxGeometry(9, .6, 9, 8, 1, 8), .05, 1), MAT.gaufre); base.position.y = .3; g.add(base);
  for (let i = 0; i < 6; i++) for (const sens of [0, 1]) { const b = mesh(new THREE.BoxGeometry(sens ? .34 : 8.9, .78, sens ? 8.9 : .34), MAT.gaufre), c = -4.3 + i * 1.72; b.position.set(sens ? c : 0, .95, sens ? 0 : c); g.add(b); }
  g.rotation.y = .5; return g;
}
function brioche() {
  const s = new THREE.Shape(); s.moveTo(-3.4, 0); s.lineTo(3.4, 0); s.quadraticCurveTo(3.9, 0, 3.9, .5); s.lineTo(3.7, 4.2);
  s.bezierCurveTo(5.2, 5.4, 3.6, 7.6, 0, 7.6); s.bezierCurveTo(-3.6, 7.6, -5.2, 5.4, -3.7, 4.2); s.lineTo(-3.9, .5); s.quadraticCurveTo(-3.9, 0, -3.4, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.8, bevelEnabled: true, bevelSize: .2, bevelThickness: .2, bevelSegments: 4, curveSegments: 24 });
  g.rotateX(-PI / 2); g.translate(0, .2, 3.8); const o = mesh(g, MAT.brioche); o.rotation.y = -.35; return groupe(2.2, o);
}

/* ---------- burgers : couches séparées, pour la vue éclatée ---------- */
const B = {
  painBas() { const m = mesh(new THREE.CircleGeometry(4.75, 40), MAT.mie); m.rotation.x = -PI / 2; m.position.y = 1.51; return groupe(1.5, mesh(tour([[0, 0], [4.5, 0], [5, .35], [5.05, 1.1], [4.8, 1.5], [0, 1.5]]), MAT.pain), m); },
  painHaut() {
    const Rb = 5.1, H = 3.3, prof = r => H * Math.pow(1 - Math.pow(Math.min(1, r / Rb), 2.6), .6), pts = [[0, 0]];
    for (let i = 24; i >= 0; i--) pts.push([Rb * i / 24, prof(Rb * i / 24)]);
    const dome = mesh(bosse(tour(pts, 64), .06, .6), new THREE.MeshPhysicalMaterial({ map: MAT.pain.map, roughness: .42, clearcoat: .35, clearcoatRoughness: .4, side: DS }));
    const m = mesh(new THREE.CircleGeometry(4.9, 40), MAT.mie); m.rotation.x = PI / 2; m.position.y = -.01;
    const haut = new V3(0, 1, 0), n = new V3();
    const s = essaim(new THREE.SphereGeometry(.13, 8, 6), MAT.sesame, 80, d => {
      const r = Rb * Math.sqrt(R()) * .82, a = R() * 2 * PI, pente = (prof(r + .05) - prof(r)) / .05;
      d.position.set(Math.cos(a) * r, prof(r) + .03, Math.sin(a) * r); n.set(-pente * Math.cos(a), 1, -pente * Math.sin(a)).normalize();
      d.quaternion.setFromUnitVectors(haut, n); d.rotateY(R() * 6); d.scale.set(1, .45, 1.7);
    });
    return groupe(3.3, dome, m, s);
  },
  steak() { const g = bosse(new THREE.CylinderGeometry(5.15, 5.15, 1.15, 44, 3), .15, 1.3); g.translate(0, .6, 0); return groupe(1.15, mesh(g, MAT.steak)); },
  cheddar() {
    const g = new THREE.PlaneGeometry(9.4, 9.4, 22, 22); g.rotateX(-PI / 2); g.rotateY(PI / 4); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z); if (d > 4.9) { const k = d - 4.9; p.setY(i, -Math.pow(k, 1.25) * .8); p.setX(i, x * (1 - k * .05)); p.setZ(i, z * (1 - k * .05)); } }
    g.computeVertexNormals(); const o = mesh(g, MAT.cheddar); o.position.y = .07; return groupe(.14, o);
  },
  salade() {
    const g = new THREE.RingGeometry(.01, 5.9, 56, 7); g.rotateX(-PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x); p.setY(i, .18 + .3 * Math.sin(a * 8 + r) * (r / 5.9) ** 2 + .1 * bruit(x, 0, z)); }
    g.computeVertexNormals(); return groupe(.4, mesh(g, MAT.salade));
  },
  tomates() { const g = groupe(.4); for (let i = 0; i < 3; i++) { const t = mesh(new THREE.CylinderGeometry(2.3, 2.3, .4, 30), MAT.tomate), a = i * 2.094; t.position.set(Math.cos(a) * 2.3, .2, Math.sin(a) * 2.3); g.add(t); } return g; },
  cornichons() { const g = groupe(.2); for (let i = 0; i < 5; i++) { const c = mesh(new THREE.CylinderGeometry(1, 1, .18, 22), MAT.cornichon), a = i * 1.257 + .4; c.position.set(Math.cos(a) * 2.6, .1, Math.sin(a) * 2.6); g.add(c); } return g; },
  oignonsFrits() { return groupe(.55, essaim(new THREE.TorusGeometry(.36, .09, 5, 10, PI * 1.3), MAT.frit, 70, d => { d.position.set(...surDisque(4.2, rr(.1, .5))); d.rotation.set(R() * 3, R() * 6, R() * 3); })); },
  sauce: mat => () => groupe(.14, mesh(flaque(4.4, .14), mat)),
  poulet() { const g = new THREE.IcosahedronGeometry(1, 5); g.scale(4.9, .9, 4.6); bosse(g, .3, .9); bosse(g, .1, 3.5); g.translate(0, .95, 0); return groupe(1.75, mesh(g, MAT.poulet)); },
  chevre() { const g = groupe(.55); for (const x of [-1.95, 1.95]) { const c = mesh(new THREE.CylinderGeometry(2, 2.05, .55, 30), MAT.chevre); c.position.set(x, .28, x * .2); g.add(c); } return g; },
  miel() { return groupe(.1, mesh(flaque(3.7, .1, .2), MAT.miel)); },
  roquette() { const g = groupe(.4); for (let i = 0; i < 18; i++) { const f = feuille('roquette', ROQUETTE), a = i / 18 * 2 * PI; f.rotation.set(-PI / 2 + rr(-.15, .15), -a + PI / 2, 0); f.position.set(Math.cos(a) * 4, rr(.1, .3), Math.sin(a) * 4); g.add(f); } return g; },
  confit() { const g = new THREE.IcosahedronGeometry(1, 4); g.scale(3.8, .3, 3.6); bosse(g, .16, 2); g.translate(0, .28, 0); return groupe(.5, mesh(g, MAT.confit)); },
  jambon() { const g = groupe(.45); for (let i = 0; i < 3; i++) { const t = trancheJambon(), a = i * 2.094; t.position.set(Math.cos(a) * 1.9, .25, Math.sin(a) * 1.9); g.add(t); } return g; }
};
function burger(couches) {
  const g = new THREE.Group(), pile = new THREE.Group(); g.add(planche(), pile); pile.position.y = .6;
  let y = 0; const liste = couches.map(([nom, f]) => { const o = f(); o.position.y = y; o.userData.y0 = y; y += o.userData.h; pile.add(o); return { nom, obj: o }; });
  return { groupe: g, couches: liste };
}

/* ---------- salades ---------- */
function salade(type) {
  const g = new THREE.Group(), RAD = 5.4, Y0 = 2.6, BOMBE = 2.1, yT = r => Y0 + BOMBE * (1 - Math.min(1, r / RAD) ** 2) + .3;
  const pose = (o, r, a, dy = 0) => { o.position.set(Math.cos(a) * r, yT(r) + dy, Math.sin(a) * r); g.add(o); return o; };
  g.add(bol(), type === 'burrata' ? lit(85, RAD, Y0, BOMBE, 'roquette', ROQUETTE) : lit(75, RAD, Y0, BOMBE));
  const tomates = (n, r) => { for (let i = 0; i < n; i++) pose(tomateCerise(), r + rr(-.5, .5), i / n * 2 * PI + rr(-.2, .2), -.15); };
  const oignons = n => { for (let i = 0; i < n; i++) pose(anneauOignon(), rr(1, 5), R() * 6.3, .15); };
  if (type === 'cesar') {
    for (let i = 0; i < 5; i++) { const p = pose(mesh(G.bandePoulet, MAT.poulet), 2.3, -.75 + i * .38, .25); p.rotation.set(rr(-.15, .15), .75 - i * .38 + PI / 2, rr(-.2, .2)); }
    for (let i = 0; i < 10; i++) { const c = pose(mesh(G.copeau, MAT.parmesan), rr(.5, 5.2), 2 + R() * 3.4, .3); c.rotation.set(R() * 3, R() * 6, R() * 3); }
    for (let i = 0; i < 8; i++) { const c = pose(mesh(G.crouton, MAT.crouton), rr(2.5, 5.5), R() * 6.3, .2); c.rotation.set(R() * 3, R() * 3, R() * 3); }
    tomates(6, 4.6); oignons(5);
    const f = filet(MAT.balsamique, 4.6, 2.6, 9, .07, yT); f.position.y = .12; g.add(f);
  } else if (type === 'cevenole') {
    for (let i = 0; i < 3; i++) {
      const t = new THREE.Group(), pain = mesh(new THREE.CylinderGeometry(1.8, 1.8, .45, 28), MAT.crouton), ch = mesh(new THREE.CylinderGeometry(1.15, 1.2, .4, 26), MAT.chevre), mi = mesh(G.bille, MAT.miel);
      pain.scale.z = .75; ch.position.y = .42; mi.scale.set(.75, .12, .7); mi.position.y = .66; t.add(pain, ch, mi);
      pose(t, 2.5, i * 2.094 + .3, .15).rotation.set(rr(-.15, .15), R() * 6, rr(-.15, .15));
    }
    for (let i = 0; i < 4; i++) pose(trancheJambon(), 4.3, i * 1.57 + 1.2, .25);
    for (let i = 0; i < 8; i++) pose(mesh(G.noix, MAT.noix), rr(1, 5.4), R() * 6.3, .2).rotation.set(R() * 6, R() * 6, 0);
    tomates(5, 5); oignons(4);
  } else {
    const b = mesh(bosse(new THREE.SphereGeometry(2.2, 40, 28), .06, .8), MAT.burrata); b.scale.y = .78; b.position.y = yT(0) + .9; g.add(b);
    for (let i = 0; i < 4; i++) pose(trancheJambon(), 4.1, i * 1.57 + .5, .25);
    for (let i = 0; i < 7; i++) { const p = pose(mesh(G.bille, MAT.pesto), rr(2.6, 4.8), R() * 6.3, .05); p.scale.set(rr(.5, .9), .14, rr(.5, .9)); }
    const p = mesh(G.bille, MAT.pesto); p.scale.set(.9, .14, .8); p.position.y = yT(0) + 2.55; g.add(p);
    tomates(7, 5);
    g.add(essaim(G.bille, MAT.pignon, 22, d => { const [x, , z] = surDisque(5.4, 0, 2.3); d.position.set(x, yT(Math.hypot(x, z)) + .15, z); d.scale.set(.17, .13, .36); d.rotation.set(R(), R() * 6, R()); }));
  }
  return { groupe: g };
}

/* ---------- gaufres salées ---------- */
function gaufreSalee(type) {
  const g = new THREE.Group(), w = gaufre(), Y = Y_ASSIETTE + 1.36; w.position.y = Y_ASSIETTE; g.add(assiette(), w);
  const tas = lit(16, 2.3, Y + .2, 1.1); tas.position.set(-1.9, 0, -2.2); g.add(tas);
  const av = avocat(); av.position.set(-2, Y, 2.1); av.rotation.y = .5; g.add(av);
  const o = oeuf(); o.position.set(1.7, Y, 1.5); g.add(o);
  for (const [x, z] of [[4.4, -.6], [-4.6, .2], [.4, 4.5], [-5.6, -4.2], [5.6, 4]]) { const t = tomateCerise(); t.position.set(x, Math.hypot(x, z) > 6 ? Y_ASSIETTE + .1 : Y, z); g.add(t); }
  if (type === 'bacon') for (let i = 0; i < 3; i++) {
    const geo = new THREE.PlaneGeometry(4.4, 1.15, 26, 3); geo.rotateX(-PI / 2); const p = geo.attributes.position; for (let k = 0; k < p.count; k++) p.setY(k, .2 * Math.sin(p.getX(k) * 3.3 + i));
    geo.computeVertexNormals(); const b = mesh(geo, MAT.bacon); b.position.set(2 + i * .25, Y + .28 + i * .16, -2.1 + i * .5); b.rotation.y = .5 + i * .45; g.add(b);
  }
  if (type === 'poulet') for (let i = 0; i < 3; i++) { const p = mesh(G.bandePoulet, MAT.poulet); p.scale.setScalar(1.15); p.position.set(1.9 + i * .2, Y + .6 + i * .12, -2.5 + i * 1.05); p.rotation.set(0, .35 + i * .2, .12); g.add(p); }
  if (type === 'saumon') for (let i = 0; i < 3; i++) { const s = mesh(G.tranche, MAT.saumon); s.position.set(1.8 + i * .5, Y + .35 + i * .2, -2.6 + i * .9); s.rotation.set(.35, i * 1.1, .2); g.add(s); }
  const gr = billes(MAT.graineC, 46, 3.6, Y + .12, .09, [1, .6, 1.7]), gn = billes(MAT.graineN, 30, 3.6, Y + .12, .07, [1, .6, 1.6]); g.add(gr, gn);
  return { groupe: g };
}

/* ---------- brioches perdues et gaufres sucrées ---------- */
function sucre(type) {
  const g = new THREE.Group(), enBrioche = ['bananachoc', 'golden', 'dubai'].includes(type), base = enBrioche ? brioche() : gaufre();
  base.position.y = Y_ASSIETTE; g.add(assiette(), base);
  const Y = Y_ASSIETTE + base.userData.h + .02, dessus = new THREE.Group(); dessus.position.y = Y; g.add(dessus);
  const ch = chantilly(1); ch.position.set(-1.7, 0, -1.4); dessus.add(ch);
  const pose = (o, x, z, y = 0) => { o.position.set(x, y, z); dessus.add(o); return o; };
  const coulis = (mat, r = .12) => { const f = filet(mat, 3.4, 2.5, 10, r); f.rotation.y = .6; f.position.y = .06; dessus.add(f); };
  if (type === 'bananachoc') {
    for (let i = 0; i < 9; i++) { const b = mesh(new THREE.CylinderGeometry(.85, .85, .32, 22), MAT.banane); pose(b, .2 + (i % 3) * 1.25 - (i > 5 ? .5 : 0), -1 + Math.floor(i / 3) * 1.45, .2 + (i % 2) * .12).rotation.set(rr(-.25, .25), 0, rr(-.25, .25)); }
    coulis(MAT.nutella, .15);
    dessus.add(billes(MAT.noisette, 14, 3.2, .35, .36), essaim(new THREE.ConeGeometry(.17, .22, 8), MAT.choco, 40, d => { d.position.set(...surDisque(3.4, .3)); d.rotation.set(rr(-.5, .5), 0, rr(-.5, .5)); }));
  } else if (type === 'tropical') {
    for (let i = 0; i < 14; i++) pose(mesh(bosse(new THREE.BoxGeometry(.85, .85, .85, 2, 2, 2), .05, 2), MAT.mangue), rr(-.6, 3.2), rr(-2.6, 2.8), .45).rotation.set(R(), R() * 3, R());
    for (let i = 0; i < 5; i++) { const p = new THREE.Group(), j = mesh(G.bille, MAT.passion); j.scale.set(.6, .2, .55); p.add(j, billes(MAT.graineN, 5, .4, .14, .1, [1, .7, 1.5])); pose(p, rr(-3, 2.8), rr(-3, 3), .1); }
    for (let i = 0; i < 12; i++) pose(mesh(G.copeau, MAT.coco), rr(-3, 3), rr(-3, 3), .7).rotation.set(R() * 3, R() * 6, R() * 3);
    coulis(MAT.coulisMangue);
  } else if (type === 'berry') {
    for (let i = 0; i < 8; i++) pose(essaim(new THREE.SphereGeometry(.17, 8, 6), MAT.framboise, 46, (d, k) => { const v = k / 45, a = k * 2.4, r = .5 * Math.sin(PI * (.16 + .8 * v)); d.position.set(Math.cos(a) * r, .1 + v * .95, Math.sin(a) * r); }), rr(-.4, 3.2), rr(-2.8, 2.8), 0).rotation.set(rr(-.5, .5), R() * 6, rr(-.5, .5));
    for (let i = 0; i < 4; i++) pose(billes(MAT.groseille, 6, .6, .28, .27), rr(-3, 2.6), rr(-.5, 3), 0);
    coulis(MAT.coulisFramboise); dessus.add(eclats(MAT.pistache, 46, 3.5, .22), eclats(MAT.pistacheB, 14, 3.5, .22, .12));
  } else if (type === 'golden') {
    for (let i = 0; i < 7; i++) { const p = mesh(G.croissant, MAT.pomme); p.scale.set(.75, .75, 2.4); pose(p, .1 + i * .52, -1.6 + i * .5, .5).rotation.set(-PI / 2 + .5, .5, 0); }
    coulis(MAT.caramel, .14);
    dessus.add(essaim(new THREE.CylinderGeometry(.46, .46, .04, 14), MAT.amande, 30, d => { d.position.set(...surDisque(3.5, rr(.25, .6))); d.scale.z = .55; d.rotation.set(rr(-.6, .6), R() * 6, rr(-.6, .6)); }));
  } else if (type === 'kinderella') {
    coulis(MAT.nutella, .15); const f = filet(MAT.cremeNoisette, 3.2, 2.4, 9, .13); f.rotation.y = -.7; f.position.y = .1; dessus.add(f);
    for (let i = 0; i < 4; i++) { const b = mesh(new THREE.CapsuleGeometry(.55, 1, 6, 14), MAT.chocoLait); b.scale.y = .9; pose(b, .9 + (i % 2) * 1.5, -1.2 + Math.floor(i / 2) * 2.2 + (i % 2) * .5, .55).rotation.set(0, rr(-.6, .6), PI / 2); }
    dessus.add(eclats(MAT.pralin, 60, 3.6, .2, .1), billes(MAT.noisette, 8, 3.2, .35, .34));
  } else {
    pose(mesh(flaque(2.7, .35, .16), MAT.cremePistache), .9, .6, 0);
    dessus.add(essaim(new THREE.CylinderGeometry(.03, .03, 1.5, 4), MAT.kadaif, 260, d => { const [x, , z] = surDisque(2.5, 0); d.position.set(x + .9, rr(.4, .95), z + .6); d.rotation.set(PI / 2 + rr(-.35, .35), 0, R() * 6); }));
    coulis(MAT.chocoLait, .14); dessus.add(eclats(MAT.pistache, 50, 3.4, .5, .15));
  }
  return { groupe: g };
}

/* ---------- desserts en vitrine ---------- */
function part(couches, angle = .62, rayon = 7) {
  const g = new THREE.Group(); let y = 0;
  for (const [h, mat] of couches) { const s = new THREE.Shape(); s.moveTo(0, 0); s.absarc(0, 0, rayon, -angle / 2, angle / 2, false); s.lineTo(0, 0); const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 16 }); geo.rotateX(-PI / 2); geo.translate(-rayon / 2, y + h, 0); g.add(mesh(geo, mat)); y += h; }
  g.userData.h = y; return g;
}
function vitrine(type) {
  const g = new THREE.Group(), Y = Y_ASSIETTE * .7, a = assiette(); a.scale.set(.68, .7, .68); g.add(a);
  const pose = (o, x, y, z) => { o.position.set(x, y, z); g.add(o); return o; };
  if (type === 'cookies') {
    const cookie = () => { const c = new THREE.Group(), geo = bosse(new THREE.CylinderGeometry(2.7, 2.9, .6, 40, 2), .13, 1.8); geo.translate(0, .3, 0); c.add(mesh(geo, MAT.cookie), essaim(new THREE.SphereGeometry(.26, 10, 6, 0, 6.3, 0, PI / 2), MAT.choco, 16, d => { d.position.set(...surDisque(2.3, .56)); d.scale.setScalar(rr(.7, 1.3)); })); return c; };
    pose(cookie(), -1.6, Y, .6); const c2 = pose(cookie(), 2.2, Y + .45, -.6); c2.rotation.set(0, 1, -.32);
    const c3 = pose(cookie(), -1.2, Y + .62, -.4); c3.rotation.y = 2; c3.scale.setScalar(.92);
  } else if (type === 'redvelvet') {
    const p = pose(part([[1.1, MAT.velours], [.3, MAT.creme], [1.1, MAT.velours], [.3, MAT.creme], [1.1, MAT.velours], [.35, MAT.creme]]), 0, Y, 0); p.rotation.y = .5;
    const e = eclats(MAT.velours, 40, 1, 0, .1); e.position.set(1.6, Y + 4.28, -.9); e.scale.set(2.2, 1, 1); e.rotation.y = .5; g.add(e);
  } else if (type === 'carrot') {
    const p = pose(part([[1.25, MAT.carotte], [.3, MAT.creme], [1.25, MAT.carotte], [.3, MAT.creme], [1.25, MAT.carotte], [.4, MAT.creme]]), 0, Y, 0); p.rotation.y = .5;
    for (const [x, z] of [[.4, -.2], [2.2, -1.2], [1.6, .1]]) pose(mesh(G.noix, MAT.noix), x, Y + 4.95, z);
    const c = pose(mesh(new THREE.ConeGeometry(.28, 1, 12), MAT.orange), 2.7, Y + 4.9, -.9); c.rotation.set(PI / 2, 0, .9);
  } else if (type === 'citron') {
    const s = new THREE.Shape(); s.moveTo(-2.4, 0); s.lineTo(2.4, 0); s.lineTo(2.6, 3); s.bezierCurveTo(2.9, 4.6, 1.4, 5.3, 0, 5.3); s.bezierCurveTo(-1.4, 5.3, -2.9, 4.6, -2.6, 3); s.lineTo(-2.4, 0);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 1.3, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 2, curveSegments: 18 });
    for (let i = 0; i < 3; i++) { const t = pose(mesh(geo, MAT.citron), -1.6 + i * 1.5, Y + .1, 1 - i * 1.2); t.rotation.set(-.22 - i * .16, .5, 0); }
    const z = pose(mesh(G.bille, M('#f6d23a', .5)), 4.6, Y + .5, 2.4); z.scale.set(1.3, 1.05, 1.05);
  } else {
    const b = bosse(new THREE.BoxGeometry(5, 1.8, 5, 8, 3, 8), .06, 1); b.translate(0, .9, 0); const bas = pose(mesh(b, MAT.brownie), 0, Y, 0); bas.rotation.y = .5;
    const d = flaque(2.75, .16, .05); const haut = pose(mesh(new THREE.BoxGeometry(4.95, .16, 4.95, 10, 1, 10), MAT.brownieDessus), 0, Y + 1.86, 0); haut.rotation.y = .5; d.dispose();
    for (let i = 0; i < 7; i++) pose(mesh(G.noix, MAT.noix), rr(-1.8, 1.8), Y + 2.05, rr(-1.8, 1.8)).rotation.set(R() * 6, R() * 6, 0);
    const p = pose(mesh(bosse(new THREE.BoxGeometry(2.2, 1.7, 2.2, 4, 3, 4), .06, 1.5), MAT.brownie), 5.2, Y + .85, 2.6); p.rotation.y = 1.1;
  }
  return { groupe: g };
}

/* ---------- la carte des plats ---------- */
const PLATS = {
  cesar: () => salade('cesar'), cevenole: () => salade('cevenole'), burrata: () => salade('burrata'),
  'w-bacon': () => gaufreSalee('bacon'), 'w-chicken': () => gaufreSalee('poulet'), 'w-saumon': () => gaufreSalee('saumon'),
  classic: () => burger([['Pain boulanger', B.painBas], ['Sauce pickles maison', B.sauce(MAT.saucePickles)], ['Salade', B.salade], ['Tomates', B.tomates], ['Steak du boucher 120 g', B.steak], ['Cheddar', B.cheddar], ['Cornichons', B.cornichons], ['Oignons frits', B.oignonsFrits], ['Pain boulanger', B.painHaut]]),
  honey: () => burger([['Pain boulanger', B.painBas], ['Sauce moutarde-miel maison', B.sauce(MAT.sauceMiel)], ['Roquette', B.roquette], ['Poulet croustillant', B.poulet], ['Chèvre', B.chevre], ['Miel', B.miel], ['Confit d\'oignons', B.confit], ['Pain boulanger', B.painHaut]]),
  twin: () => burger([['Pain boulanger', B.painBas], ['Sauce pickles maison', B.sauce(MAT.saucePickles)], ['Salade', B.salade], ['Tomate', B.tomates], ['Steak du boucher 120 g', B.steak], ['Cheddar', B.cheddar], ['Steak du boucher 120 g', B.steak], ['Cheddar', B.cheddar], ['Jambon de bœuf', B.jambon], ['Cornichons', B.cornichons], ['Oignons frits', B.oignonsFrits], ['Pain boulanger', B.painHaut]]),
  bananachoc: () => sucre('bananachoc'), tropical: () => sucre('tropical'), berry: () => sucre('berry'), golden: () => sucre('golden'), kinderella: () => sucre('kinderella'), dubai: () => sucre('dubai'),
  cookies: () => vitrine('cookies'), redvelvet: () => vitrine('redvelvet'), citron: () => vitrine('citron'), carrot: () => vitrine('carrot'), brownie: () => vitrine('brownie')
};
export const PLATS_3D = Object.keys(PLATS);
const semer = id => { graine = 7 + id.length * 31 + id.charCodeAt(0); };
function jeter(o) { o.traverse(x => { if (x.geometry && !Object.values(G).includes(x.geometry) && !Object.values(geoFeuille).includes(x.geometry)) x.geometry.dispose(); }); }

/* Éclairage commun : lumière principale chaude et rasante, contre-jour froid qui détoure le plat. */
function eclairer(scene, rendu, ambiance) {
  scene.environment = new THREE.PMREMGenerator(rendu).fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = ambiance;
  const cle = new THREE.DirectionalLight('#ffe9cc', 3.1); cle.position.set(-13, 17, 9); cle.castShadow = true;
  cle.shadow.mapSize.set(2048, 2048); cle.shadow.radius = 8; cle.shadow.bias = -.0006; cle.shadow.normalBias = .04;
  Object.assign(cle.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 70 });
  const contre = new THREE.DirectionalLight('#e4ecff', 1.7); contre.position.set(8, 9, -15);
  const debouche = new THREE.DirectionalLight('#fff6ea', .55); debouche.position.set(10, 6, 12);
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.ShadowMaterial({ opacity: .5 })); sol.rotation.x = -PI / 2; sol.receiveShadow = true;
  scene.add(cle, contre, debouche, sol);
}
function nouveauRendu(o = {}) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, ...o });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.1; return r;
}

/* ---------- le studio photo : une image du plat pour la carte ---------- */
let studio = null;
export async function photographier(id, w, h, serre = 1) {
  if (!studio) { const rendu = nouveauRendu({ preserveDrawingBuffer: true }), scene = new THREE.Scene(); eclairer(scene, rendu, .5); studio = { rendu, scene, cam: new THREE.PerspectiveCamera(24, 1, .5, 400) }; }
  const { rendu, scene, cam } = studio;
  semer(id); const plat = PLATS[id]().groupe; scene.add(plat);
  /* Cadrage serré sur la nourriture : l'assiette peut sortir du cadre, comme sur une vraie photo culinaire. */
  plat.updateMatrixWorld(true);
  const b = new THREE.Box3(); plat.traverse(o => { if ((o.isMesh || o.isInstancedMesh) && !o.userData.vaisselle) b.expandByObject(o); });
  const s = b.getSize(new V3()), c = b.getCenter(new V3()), l = Math.max(s.x, s.z);
  cam.aspect = w / h; cam.updateProjectionMatrix();
  const t = Math.tan(cam.fov * PI / 360), d = Math.max((s.y + l * .45) / 2 / t, l / 2 / (t * cam.aspect)) * 1.18 * serre;
  const cible = new V3(c.x, b.min.y + s.y * .45, c.z);
  cam.position.setFromSphericalCoords(d, 1.1, .62).add(cible); cam.lookAt(cible);
  rendu.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); rendu.setSize(w, h, false); rendu.render(scene, cam);
  const blob = await new Promise(ok => rendu.domElement.toBlob(ok, 'image/webp', .9));
  scene.remove(plat); jeter(plat);
  return blob ? URL.createObjectURL(blob) : null;
}

/* ---------- la visionneuse ---------- */
export function creerVisionneuse(boite, etiquettes) {
  const rendu = nouveauRendu();
  rendu.setPixelRatio(Math.min(devicePixelRatio, 2));
  boite.prepend(rendu.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .5, 400);
  eclairer(scene, rendu, .6);

  const ctrl = new OrbitControls(cam, rendu.domElement);
  ctrl.enableDamping = true; ctrl.dampingFactor = .08; ctrl.enablePan = false; ctrl.minPolarAngle = .25; ctrl.maxPolarAngle = 1.5; ctrl.autoRotateSpeed = 1.5;
  rendu.domElement.style.touchAction = 'pan-y';
  let surTouche = () => {}; ctrl.addEventListener('start', () => { ctrl.autoRotate = false; surTouche(); });

  let plat = null, couches = null, e = 0, eCible = 0, cadre = null, actif = false, dernier = 0;
  const ECART = 1.55, v = new V3();
  const distance = (l, h) => { const t = Math.tan(cam.fov * PI / 360); return Math.max(h / 2 / t, l / 2 / (t * cam.aspect)) * 1.12; };
  function taille() { const w = boite.clientWidth, h = boite.clientHeight; if (!w || !h) return; rendu.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (cadre) cadrer(false); }
  new ResizeObserver(taille).observe(boite);
  function cadrer(placer) {
    const b = new THREE.Box3().setFromObject(plat), s = b.getSize(new V3()), c = b.getCenter(new V3()), l = Math.max(s.x, s.z) * .9, extra = couches ? ECART * (couches.length - 1) : 0;
    const hBase = s.y - extra * e;
    cadre = { y0: b.min.y + hBase * .42, d0: distance(l, hBase + l * .32), y1: b.min.y + (hBase + extra) * .5, d1: distance(l * 2.4, (hBase + extra) * 1.3 + l * .3) };
    ctrl.minDistance = cadre.d0 * .45; ctrl.maxDistance = cadre.d1 * 1.5;
    if (placer) { ctrl.target.set(c.x, cadre.y0, c.z); cam.position.setFromSphericalCoords(cadre.d0, 1.08, .45).add(ctrl.target); ctrl.update(); }
  }
  function image(t) {
    if (!actif) return; requestAnimationFrame(image);
    const dt = Math.min(.05, (t - dernier) / 1000 || 0); dernier = t;
    if (couches) {
      const bouge = Math.abs(eCible - e) > .001; e += (eCible - e) * (1 - Math.exp(-dt * 4.5)); if (!bouge) e = eCible;
      const n = couches.length;
      couches.forEach((c, i) => { const k = Math.min(1, Math.max(0, e * 1.4 - (n - 1 - i) / (n - 1) * .4)), s = k * k * (3 - 2 * k); c.obj.position.y = c.obj.userData.y0 + ECART * i * s; });
      if (bouge) { ctrl.target.y = cadre.y0 + (cadre.y1 - cadre.y0) * e; v.copy(cam.position).sub(ctrl.target).setLength(cadre.d0 + (cadre.d1 - cadre.d0) * e); cam.position.copy(ctrl.target).add(v); }
      const w = boite.clientWidth, h = boite.clientHeight;
      couches.forEach((c, i) => { c.obj.getWorldPosition(v); v.y += c.obj.userData.h / 2; v.project(cam); c.el.style.top = ((1 - v.y) / 2 * h) + 'px'; c.el.style.opacity = Math.max(0, e * 2 - 1); });
    }
    ctrl.update(); rendu.render(scene, cam);
  }
  function vider() { if (!plat) return; scene.remove(plat); plat.traverse(o => { if (o.geometry && !Object.values(G).includes(o.geometry) && !Object.values(geoFeuille).includes(o.geometry)) o.geometry.dispose(); }); plat = null; couches = null; etiquettes.replaceChildren(); }
  return {
    ouvrir(id, tourner) {
      vider(); graine = 7 + id.length * 31 + id.charCodeAt(0);
      const p = PLATS[id](); plat = p.groupe; couches = p.couches || null; e = eCible = 0; scene.add(plat);
      if (couches) couches.forEach((c, i) => { c.el = document.createElement('span'); c.el.textContent = c.nom; c.el.className = i % 2 ? 'droite' : 'gauche'; etiquettes.append(c.el); });
      taille(); cadrer(true); ctrl.autoRotate = tourner;
      if (!actif) { actif = true; requestAnimationFrame(image); }
      return { couches: couches ? couches.map(c => c.nom) : null };
    },
    eclater(oui) { eCible = oui ? 1 : 0; if (oui) ctrl.autoRotate = false; },
    recentrer() { eCible = 0; e = 0; cadrer(true); },
    rotation(oui) { ctrl.autoRotate = oui; },
    tourne: () => ctrl.autoRotate,
    geste(libre) { rendu.domElement.style.touchAction = libre ? 'none' : 'pan-y'; },
    surTouche(f) { surTouche = f; },
    arreter() { actif = false; }
  };
}
