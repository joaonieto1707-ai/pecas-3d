// Gera disjuntor.glb: disjuntor DIN monopolar em corte, com animações de disparo.
// Unidades em mm dentro do grupo raiz; a raiz é escalada para metros (0,001).
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { writeFileSync } from 'node:fs';

// FileReader mínimo para o exportador rodar no Node
globalThis.FileReader = class {
  readAsArrayBuffer(b) { b.arrayBuffer().then(r => { this.result = r; this.onloadend?.(); this.onload?.({ target: this }); }); }
  readAsDataURL(b) { b.arrayBuffer().then(r => { this.result = 'data:application/octet-stream;base64,' + Buffer.from(r).toString('base64'); this.onloadend?.(); this.onload?.({ target: this }); }); }
};

const M = (name, color, o = {}) => { const m = new THREE.MeshStandardMaterial({ color, roughness: .55, metalness: 0, ...o }); m.name = name; return m; };
const mat = {
  carcaca: M('Carcaca', 0xdfe6ee, { roughness: .6, transparent: true, opacity: .3, depthWrite: false }),
  frente: M('Frente', 0xdfe3e8, { roughness: .6 }),
  alavanca: M('Alavanca', 0x1f3a8a, { roughness: .4 }),
  cobre: M('Cobre', 0xc87533, { metalness: .85, roughness: .32 }),
  bobina: M('Bobina', 0xb5652a, { metalness: .7, roughness: .4 }),
  prata: M('Prata', 0xdfe3e8, { metalness: 1, roughness: .22 }),
  aco: M('Aco', 0x8d949e, { metalness: .9, roughness: .38 }),
  latao: M('Latao', 0xcaa448, { metalness: .9, roughness: .3 }),
  bimA: M('BimetalA', 0xb9bec5, { metalness: .9, roughness: .3 }),
  bimB: M('BimetalB', 0xd3a25e, { metalness: .9, roughness: .3 }),
  mola: M('Mola', 0x5c636e, { metalness: .9, roughness: .35 }),
  trilho: M('Trava', 0xe8711c, { roughness: .5 }),
  verde: M('Verde', 0x16a34a, { emissive: 0x0b5d2a, roughness: .5 }),
  vermelho: M('Vermelho', 0xdc2626, { emissive: 0x7a1010, roughness: .5 }),
  arco: M('Arco', 0xffe08a, { emissive: 0xffb020, emissiveIntensity: 2.2, roughness: .2 }),
};

const root = new THREE.Group(); root.name = 'Disjuntor'; root.scale.setScalar(0.001);
const box = (name, m, sx, sy, sz, x, y, z, parent = root) => { const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m); b.name = name; b.position.set(x, y, z); parent.add(b); return b; };
const cyl = (name, m, r, h, x, y, z, axis = 'y', parent = root, seg = 32) => {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); c.name = name; c.position.set(x, y, z);
  if (axis === 'z') c.rotation.x = Math.PI / 2; if (axis === 'x') c.rotation.z = Math.PI / 2; parent.add(c); return c;
};
const pivot = (name, x, y, z) => { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); root.add(g); return g; };

// ---------- Carcaça (um só material, para ficar transparente em "ver por dentro") ----------
const shell = new THREE.Group(); shell.name = 'Carcaca'; root.add(shell);
box('CorpoTraseiro', mat.carcaca, 18, 85, 45, 0, 42.5, 22.5, shell);
box('Frente', mat.carcaca, 18, 41, 25, 0, 42.5, 57.5, shell);
// parafusos dos bornes, na face de cima
for (const [n, y] of [['ParafusoInf', 9], ['ParafusoSup', 76]]) {
  const s = cyl(n, mat.aco, 3.2, 1.2, 0, y, 45.4, 'z');
  box(n + 'Fenda', mat.mola, 4.8, .8, .5, 0, y, 46.1);
}
const linha = new THREE.LineBasicMaterial({ color: 0x51627a }); linha.name = 'Aresta';
for (const m of [...shell.children]) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), linha); e.name = m.name + 'Aresta'; e.position.copy(m.position); e.rotation.copy(m.rotation); root.add(e); }
box('TravaTrilho', mat.trilho, 10, 5, 3, 0, 2.5, 1.5);
box('Visor', mat.frente, 10, 7, .6, 0, 30, 70.2);

// indicador ON/OFF na frente
const ind = pivot('Indicador', 0, 30, 70.6);
const verde = box('IndicadorVerde', mat.verde, 8, 5, .4, 0, 0, 0, ind);
const verm = box('IndicadorVermelho', mat.vermelho, 8, 5, .4, 0, 0, .05, ind); verm.scale.set(.001, .001, .001);

// ---------- Alavanca ----------
const alav = pivot('Alavanca', 0, 47, 57);
box('AlavancaCorpo', mat.alavanca, 8, 6, 15, 0, 0, 8, alav);
box('AlavancaPonta', mat.alavanca, 8.6, 8, 3, 0, 0, 15.5, alav);
alav.rotation.x = -0.42; // ligado

// ---------- Bornes ----------
for (const [n, y] of [['BorneInferior', 9], ['BorneSuperior', 76]]) {
  box(n, mat.latao, 11, 8, 13, 0, y, 31);
  cyl(n + 'Rosca', mat.aco, 2.2, 12, 0, y, 39, 'z');
}

// ---------- Disparo magnético (curto-circuito) ----------
const coil = new THREE.Group(); coil.name = 'Bobina'; coil.position.set(0, 56, 22); root.add(coil);
cyl('BobinaNucleo', mat.aco, 5.4, 15, 0, 0, 0, 'y', coil);
for (let i = 0; i < 9; i++) {
  const t = new THREE.Mesh(new THREE.TorusGeometry(6, .85, 10, 40), mat.bobina); t.name = 'Espira' + i;
  t.rotation.x = Math.PI / 2; t.position.y = -6.8 + i * 1.7; coil.add(t);
}
box('LigacaoSuperior', mat.cobre, 4, 10, 3, 0, 68.5, 23);
box('LigacaoSuperior2', mat.cobre, 4, 3, 9, 0, 73.5, 27);
const embolo = pivot('Embolo', 0, 0, 0);
cyl('EmboloHaste', mat.prata, 1.8, 14, 0, 52, 22, 'y', embolo);
// contato fixo
box('ContatoFixoBraco', mat.cobre, 4, 2.5, 9, 0, 46.5, 21);
box('ContatoFixo', mat.prata, 4.4, 1.6, 3.4, 0, 44.6, 18.5);

// ---------- Contato móvel ----------
const movel = pivot('ContatoMovel', 0, 41, 37);
box('ContatoMovelBraco', mat.cobre, 4, 2.4, 19, 0, 0, -9.5, movel);
box('ContatoMovelPonta', mat.prata, 4.4, 1.8, 3.4, 0, 1.9, -18.5, movel);
cyl('ContatoMovelEixo', mat.aco, 1.6, 8, 0, 0, 0, 'x', movel);

// mola de abertura
const pts = []; for (let i = 0; i <= 140; i++) { const a = i / 140 * Math.PI * 2 * 7; pts.push(new THREE.Vector3(Math.cos(a) * 1.5, 29 + i / 140 * 10, 31 + Math.sin(a) * 1.5)); }
const mola = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, .35, 8), mat.mola); mola.name = 'MolaAbertura'; root.add(mola);

// ---------- Câmara de extinção do arco ----------
const cam = new THREE.Group(); cam.name = 'CamaraExtincao'; root.add(cam);
for (let i = 0; i < 8; i++) box('Placa' + i, mat.aco, 13, .7, 14, 0, 24 + i * 1.75, 14, cam);
box('CamaraLateral', mat.frente, .8, 14, 14, -6.9, 30, 14, cam);

// arco elétrico (só aparece no curto)
const arcoG = pivot('Arco', 0, 43, 19);
const arcoM = new THREE.Mesh(new THREE.CylinderGeometry(.9, 2.2, 16, 16), mat.arco); arcoM.name = 'ArcoChama'; arcoM.position.y = -8; arcoG.add(arcoM);
arcoG.scale.set(.001, .001, .001);

// ---------- Disparo térmico (sobrecarga) ----------
box('LigacaoInferior', mat.cobre, 4, 3, 10, 0, 13, 39);
const bim = pivot('Bimetal', 0, 14, 42);
box('BimetalLaminaA', mat.bimA, 6, 22, .9, 0, 11, -.45, bim);
box('BimetalLaminaB', mat.bimB, 6, 22, .9, 0, 11, .45, bim);
// cordoalha flexível do bimetal ao contato móvel
const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 35, 42), new THREE.Vector3(0, 38, 44), new THREE.Vector3(0, 41, 40), new THREE.Vector3(0, 41, 37.5)]), 40, .9, 8), mat.cobre);
cord.name = 'Cordoalha'; root.add(cord);
// barra de disparo
const barra = pivot('BarraDisparo', 0, 44, 44);
box('BarraDisparoPeca', mat.mola, 3, 2, 10, 0, 0, 0, barra);

// ---------- Animações ----------
const q = (x) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, 0, 0));
const rot = (name, times, angles) => new THREE.QuaternionKeyframeTrack(name + '.quaternion', times, angles.flatMap(a => q(a).toArray()));
const scl = (name, times, s) => new THREE.VectorKeyframeTrack(name + '.scale', times, s.flatMap(v => [v, v, v]));
const pos = (name, times, ys) => new THREE.VectorKeyframeTrack(name + '.position', times, ys.flatMap(y => [0, y, 0]));
const ON = -0.42, OFF = 0.42, ABERTO = -0.34, Z = .001;

const sobre = new THREE.AnimationClip('Sobrecarga', 5, [
  rot('Bimetal', [0, .4, 2.6, 5], [0, 0, -0.22, -0.22]),
  pos('BarraDisparo', [0, 2.5, 2.8, 5], [44, 44, 44, 44]),
  rot('BarraDisparo', [0, 2.4, 2.7, 5], [0, 0, 0.35, 0.35]),
  rot('ContatoMovel', [0, 2.7, 2.9, 5], [0, 0, ABERTO, ABERTO]),
  rot('Alavanca', [0, 2.75, 3.05, 5], [ON, ON, OFF, OFF]),
  scl('IndicadorVerde', [0, 2.9, 2.91, 5], [1, 1, Z, Z]),
  scl('IndicadorVermelho', [0, 2.9, 2.91, 5], [Z, Z, 1, 1]),
  scl('Arco', [0, 5], [Z, Z]),
]);
const curto = new THREE.AnimationClip('CurtoCircuito', 4, [
  pos('Embolo', [0, .5, .65, 4], [0, 0, -4.5, -4.5]),
  rot('ContatoMovel', [0, .62, .75, 4], [0, 0, ABERTO, ABERTO]),
  scl('Arco', [0, .64, .7, .9, 1.15, 1.4, 4], [Z, Z, .8, 1.15, .9, Z, Z]),
  rot('Arco', [0, .7, 1.2, 4], [0, 0, 0.55, 0.55]),
  rot('Alavanca', [0, .75, 1.05, 4], [ON, ON, OFF, OFF]),
  scl('IndicadorVerde', [0, .9, .91, 4], [1, 1, Z, Z]),
  scl('IndicadorVermelho', [0, .9, .91, 4], [Z, Z, 1, 1]),
  rot('Bimetal', [0, 4], [0, 0]),
]);
const liga = new THREE.AnimationClip('Ligar', 1.2, [
  rot('Alavanca', [0, .5, 1.2], [OFF, ON, ON]),
  rot('ContatoMovel', [0, .45, .6, 1.2], [ABERTO, ABERTO, 0, 0]),
  pos('Embolo', [0, 1.2], [0, 0]), rot('Bimetal', [0, 1.2], [0, 0]), rot('BarraDisparo', [0, 1.2], [0, 0]),
  scl('IndicadorVerde', [0, .55, .56, 1.2], [Z, Z, 1, 1]),
  scl('IndicadorVermelho', [0, .55, .56, 1.2], [1, 1, Z, Z]),
  scl('Arco', [0, 1.2], [Z, Z]),
]);

const scene = new THREE.Scene(); scene.add(root);
new GLTFExporter().parse(scene, (glb) => {
  writeFileSync(process.argv[2] || 'disjuntor.glb', Buffer.from(glb));
  console.log('glb', (glb.byteLength / 1024).toFixed(0), 'KB');
}, (e) => { console.error(e); process.exit(1); }, { binary: true, animations: [sobre, curto, liga] });
