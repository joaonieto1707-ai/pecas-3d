// Gera disjuntor.glb: minidisjuntor monopolar no padrão do WEG MDW-C16 (modelo didático),
// com tampa lateral transparente, trilho DIN, peças internas e animações.
// Medidas em mm dentro do grupo raiz; a raiz é escalada para metros (0,001).
// Uso: node disjuntor.mjs saida.glb etiqueta.png
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import { readFileSync, writeFileSync } from 'node:fs';

globalThis.FileReader = class {
  readAsArrayBuffer(b) { b.arrayBuffer().then(r => { this.result = r; this.onloadend?.(); this.onload?.({ target: this }); }); }
  readAsDataURL(b) { b.arrayBuffer().then(r => { this.result = 'data:application/octet-stream;base64,' + Buffer.from(r).toString('base64'); this.onloadend?.(); this.onload?.({ target: this }); }); }
};
const [OUT = 'disjuntor.glb', ETQ = 'etiqueta.png'] = process.argv.slice(2);

// ---------- materiais ----------
const M = (name, color, o = {}) => { const m = new THREE.MeshStandardMaterial({ color, roughness: .55, metalness: 0, ...o }); m.name = name; return m; };
const mat = {
  carcaca: M('Carcaca', 0xe9ecef, { roughness: .62 }),
  tampa: M('Tampa', 0xdfe6ee, { roughness: .4, transparent: true, opacity: .2, depthWrite: false }),
  etiqueta: M('Etiqueta', 0xffffff, { roughness: .7 }),
  furo: M('Furo', 0x17191d, { roughness: .9 }),
  alavanca: M('Alavanca', 0x2f3540, { roughness: .45 }),
  cobre: M('Cobre', 0xc8763a, { metalness: .85, roughness: .32 }),
  bobina: M('Bobina', 0xb4612a, { metalness: .75, roughness: .38 }),
  prata: M('Prata', 0xe3e6ea, { metalness: 1, roughness: .2 }),
  aco: M('Aco', 0x8e959f, { metalness: .9, roughness: .36 }),
  zinco: M('Zinco', 0xb9c0c8, { metalness: .9, roughness: .3 }),
  latao: M('Latao', 0xc9a447, { metalness: .9, roughness: .3 }),
  bimA: M('BimetalA', 0xb9bec5, { metalness: .9, roughness: .3 }),
  bimB: M('BimetalB', 0xd2a15b, { metalness: .9, roughness: .3 }),
  mola: M('Mola', 0x5a616c, { metalness: .9, roughness: .35 }),
  fibra: M('Fibra', 0xc7b08c, { roughness: .8 }),
  clipe: M('Clipe', 0x4b5563, { roughness: .6 }),
  verde: M('Verde', 0x16a34a, { emissive: 0x0f7a35, roughness: .5 }),
  vermelho: M('Vermelho', 0xdc2626, { emissive: 0x8a1212, roughness: .5 }),
  arco: M('Arco', 0xfff1b8, { emissive: 0xffb020, emissiveIntensity: 3, roughness: .2 }),
  calor: M('Calor', 0xff5a1f, { emissive: 0xff3d00, emissiveIntensity: 1.6, transparent: true, opacity: .45, depthWrite: false }),
  campo: M('Campo', 0x60a5fa, { emissive: 0x3b82f6, emissiveIntensity: 1.5, transparent: true, opacity: .55, depthWrite: false }),
  brilho: M('Brilho', 0xffb347, { emissive: 0xff8a00, emissiveIntensity: 1.8, transparent: true, opacity: .32, depthWrite: false }),
  corrente: M('Corrente', 0xfff3a0, { emissive: 0xffd400, emissiveIntensity: 2.2, roughness: .3 }),
};

const root = new THREE.Group(); root.name = 'Disjuntor'; root.scale.setScalar(0.001);
const grupo = (name, parent = root) => { const g = new THREE.Group(); g.name = name; parent.add(g); return g; };
const box = (name, m, sx, sy, sz, x, y, z, parent = root) => { const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m); b.name = name; b.position.set(x, y, z); parent.add(b); return b; };
const cyl = (name, m, r, h, x, y, z, axis, parent = root, seg = 28) => {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); c.name = name; c.position.set(x, y, z);
  if (axis === 'z') c.rotation.x = Math.PI / 2; if (axis === 'x') c.rotation.z = Math.PI / 2; parent.add(c); return c;
};
const piv = (name, x, y, z, parent = root) => { const g = grupo(name, parent); g.position.set(x, y, z); return g; };
const tubo = (name, m, pts, r, parent = root, seg = 60) => { const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, 8), m); t.name = name; parent.add(t); return t; };
const mesh = (name, geo, m, parent) => { const o = new THREE.Mesh(geo, m); o.name = name; parent.add(o); return o; };

// ---------- carcaça: perfil lateral (z, y) do minidisjuntor ----------
// 18 mm de largura, ~89 mm de altura, frente de 45 mm, ~73,5 mm até a frente (catálogo WEG MDW, medidas aproximadas)
const perfil = (pts, rs) => {
  const s = new THREE.Shape(), n = pts.length;
  const P = i => pts[(i + n) % n], V = (a, b, r) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); return [a[0] + dx / L * r, a[1] + dy / L * r]; };
  for (let i = 0; i < n; i++) {
    const r = rs ? rs[i] : 0, c = P(i);
    const a = r ? V(c, P(i - 1), r) : c, b = r ? V(c, P(i + 1), r) : c;
    if (i === 0) s.moveTo(-a[0], a[1]); else s.lineTo(-a[0], a[1]);
    if (r) s.quadraticCurveTo(-c[0], c[1], -b[0], b[1]);
  }
  s.closePath(); return s;
};
const EXT = [[0, 0], [50.6, 0], [50.6, 20.1], [52.6, 22.1], [73.5, 22.1], [73.5, 67.1], [52.6, 67.1], [50.6, 69.1], [50.6, 89.2], [0, 89.2]];
const RAIOS = [2, 2, .8, .8, 2.2, 2.2, .8, .8, 2, 2];
const INT = [[1.6, 1.6], [49, 1.6], [49, 20.8], [52.1, 23.7], [71.9, 23.7], [71.9, 65.5], [52.1, 65.5], [49, 68.4], [49, 87.6], [1.6, 87.6]];
const extrudeX = (shape, depth, x0, bevel) => {
  const g = new THREE.ExtrudeGeometry(shape, bevel ? { depth, bevelEnabled: true, bevelThickness: .5, bevelSize: .5, bevelOffset: -.5, bevelSegments: 2, curveSegments: 6 } : { depth, bevelEnabled: false, curveSegments: 6 });
  g.rotateY(Math.PI / 2); g.translate(x0, 0, 0); return g;
};
const carc = grupo('G_Carcaca');
const anel = perfil(EXT, RAIOS); anel.holes.push(perfil(INT));
mesh('CarcacaContorno', extrudeX(anel, 14.8, -7.4), mat.carcaca, carc);
mesh('CarcacaFundo', extrudeX(perfil(EXT, RAIOS), 1.1, -8.5, true), mat.carcaca, carc);
mesh('TampaLateral', extrudeX(perfil(EXT, RAIOS), 1.1, 7.4, true), mat.tampa, carc);
// nervuras internas (paredes que separam os compartimentos)
box('NervuraBorneInf', mat.carcaca, 10.4, 1.6, 26, -2.2, 17.8, 29, carc);
box('NervuraBorneSup', mat.carcaca, 10.4, 1.6, 16, -2.2, 72, 36, carc);
box('NervuraCamara', mat.carcaca, 10.4, 1.6, 26, -2.2, 22.2, 21, carc);
box('NervuraFundo', mat.carcaca, 10.4, 27, 1.6, -2.2, 36.5, 7.2, carc);
// aberturas dos cabos (em cima e embaixo) e furos dos parafusos (nos ombros)
box('EntradaCaboSup', mat.furo, 9, .3, 12, 0, 89.3, 31, carc);
box('EntradaCaboInf', mat.furo, 9, .3, 12, 0, -.1, 31, carc);
for (const [n, y] of [['Sup', 80.7], ['Inf', 8.5]]) cyl('FuroParafuso' + n, mat.furo, 3.5, .3, 0, y, 50.7, 'z', carc);
// etiqueta frontal (17 x 44 mm) com a marcação
const placa = new THREE.PlaneGeometry(17, 44); const uv = placa.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
mesh('Etiqueta', placa, mat.etiqueta, carc).position.set(0, 44.6, 73.56);
// trava do trilho (embaixo) e trilho DIN 35 mm
const clip = grupo('G_Trava');
box('TravaCorpo', mat.clipe, 8, 6, 9, 0, 1.2, 9, clip);
box('TravaPuxador', mat.clipe, 8, 3, 3, 0, -2.6, 9, clip);
const trilho = grupo('G_Trilho');
box('TrilhoAbaInf', mat.zinco, 40, 5, 1, 0, 29.6, -.5, trilho);
box('TrilhoAbaSup', mat.zinco, 40, 5, 1, 0, 59.6, -.5, trilho);
box('TrilhoAlmaInf', mat.zinco, 40, 1, 7.5, 0, 31.6, -3.75, trilho);
box('TrilhoAlmaSup', mat.zinco, 40, 1, 7.5, 0, 57.6, -3.75, trilho);
box('TrilhoBase', mat.zinco, 40, 27, 1, 0, 44.6, -7, trilho);

// ---------- bornes (gaiola + parafuso Phillips) ----------
const bornes = grupo('G_Bornes');
for (const [n, y] of [['Sup', 80.7], ['Inf', 8.5]]) {
  box('Gaiola' + n, mat.zinco, 10, 11, 14, 0, y, 31, bornes);
  box('GaiolaVao' + n, mat.furo, 7, 6, 14.2, 0, y + (n === 'Sup' ? 1.5 : -1.5), 31, bornes);
  cyl('ParafusoHaste' + n, mat.aco, 1.8, 12, 0, y, 44.5, 'z', bornes);
  cyl('ParafusoCabeca' + n, mat.aco, 2.7, 1.6, 0, y, 50.2, 'z', bornes);
  box('ParafusoFendaA' + n, mat.furo, 3.6, .7, .5, 0, y, 51.05, bornes);
  box('ParafusoFendaB' + n, mat.furo, .7, 3.6, .5, 0, y, 51.05, bornes);
}

// ---------- disparo magnético: bobina, culatra e êmbolo ----------
const mag = grupo('G_Bobina');
box('LigacaoSuperiorA', mat.cobre, 4, 2, 9, 0, 75, 27.5, mag);
box('LigacaoSuperiorB', mat.cobre, 4, 4.5, 2, 0, 72.5, 22, mag);
const nucleo = piv('Bobina', 0, 62, 22, mag);
cyl('BobinaCarretel', mat.fibra, 4.4, 16.4, 0, 0, 0, 'y', nucleo);
for (let i = 0; i < 10; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(5.3, .78, 10, 40), mat.bobina); t.name = 'Espira' + i; t.rotation.x = Math.PI / 2; t.position.y = -7.2 + i * 1.6; nucleo.add(t); }
box('CulatraTopo', mat.aco, 8, 1.2, 14, 0, 71.2, 21.5, mag);
box('CulatraBase', mat.aco, 8, 1.2, 14, 0, 52.8, 21.5, mag);
box('CulatraFundo', mat.aco, 8, 19.6, 1.2, 0, 62, 15, mag);
const embolo = piv('Embolo', 0, 0, 0, mag);
cyl('EmboloCorpo', mat.zinco, 1.9, 12, 0, 60, 22, 'y', embolo);
cyl('EmboloPino', mat.prata, .9, 6, 0, 52, 22, 'y', embolo);
const campo = piv('CampoMagnetico', 0, 62, 22, mag);
for (const [n, dz] of [['A', -8.5], ['B', 8.5]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(8.5, .35, 8, 48), mat.campo); t.name = 'Campo' + n; t.rotation.y = Math.PI / 2; t.scale.set(1, 1.45, 1); t.position.z = dz; campo.add(t); }
campo.scale.setScalar(.001);

// ---------- contatos ----------
const cont = grupo('G_Contatos');
box('ContatoFixoBraco', mat.cobre, 4, 1.8, 9, 0, 51.6, 19, cont);
box('ContatoFixoDesce', mat.cobre, 4, 3, 1.8, 0, 52.4, 22.6, cont);
box('ContatoFixo', mat.prata, 4.4, 1.4, 3.4, 0, 50, 16, cont);
const movel = piv('ContatoMovel', 0, 46, 40, cont);
box('ContatoMovelBraco', mat.cobre, 4, 2.2, 25, 0, 1.2, -12.5, movel);
box('ContatoMovelPonta', mat.prata, 4.4, 1.2, 3.4, 0, 2.7, -24, movel);
cyl('ContatoMovelEixo', mat.aco, 1.5, 7, 0, 0, 0, 'x', movel);
tubo('MolaAbertura', mat.mola, Array.from({ length: 141 }, (_, i) => { const a = i / 140 * Math.PI * 2 * 7; return [Math.cos(a) * 1.4, 37 + i / 140 * 7.5, 34 + Math.sin(a) * 1.4]; }), .32, cont, 400);

// ---------- câmara de extinção do arco ----------
const cam = grupo('G_Camara');
box('GuiaArcoFixo', mat.cobre, 4, 1.4, 6.6, 0, 50.4, 11.9, cam);
box('GuiaArcoFixoDesce', mat.aco, 4, 26, 1.2, 0, 37.4, 9.4, cam);
box('GuiaArcoMovel', mat.aco, 4, 20, 1.2, 0, 33.5, 31.4, cam);
const placaShape = new THREE.Shape([[-4.5, 0], [4.5, 0], [4.5, 17], [1.6, 17], [0, 13], [-1.6, 17], [-4.5, 17]].map(p => new THREE.Vector2(...p)));
for (let i = 0; i < 9; i++) { const g = new THREE.ExtrudeGeometry(placaShape, { depth: .6, bevelEnabled: false }); const p = mesh('PlacaDivisora' + i, g, mat.aco, cam); p.position.set(0, 24, 12.2 + i * 2); }
box('CamaraSuporte', mat.fibra, .8, 18, 19, -5.1, 32.5, 21, cam);
// arco elétrico: entre os contatos, depois correndo pelas guias e dividido nas placas
const arco1 = piv('ArcoContato', 1.6, 46.8, 16, cam); cyl('ArcoContatoChama', mat.arco, .75, 5, 0, 0, 0, 'y', arco1, 12); arco1.scale.setScalar(.001);
const arco2 = piv('ArcoMovel', 2.6, 45, 20.5, cam); cyl('ArcoMovelChama', mat.arco, .95, 21, 0, 0, 0, 'z', arco2, 12); arco2.scale.setScalar(.001);
const arco3 = piv('ArcoDividido', 0, 33, 0, cam);
for (let i = 0; i < 8; i++) box('ArcoPedaco' + i, mat.arco, 6.4, 5.5, 1.2, 2.6, 0, 13.5 + i * 2, arco3);
box('ArcoBrilho', mat.brilho, 11, 10, 19, 1, 0, 21, arco3);
arco3.scale.setScalar(.001);

// ---------- disparo térmico: bimetal ----------
const term = grupo('G_Bimetal');
box('LigacaoInferiorA', mat.cobre, 4, 2, 9, 0, 13.6, 38, term);
const bim = piv('Bimetal', 0, 14.6, 42.6, term);
box('BimetalLaminaA', mat.bimA, 5, 23, .9, 0, 11.5, -.45, bim);
box('BimetalLaminaB', mat.bimB, 5, 23, .9, 0, 11.5, .45, bim);
const calor = piv('Calor', 0, 0, 0, bim); box('CalorBrilho', mat.calor, 6.6, 23.6, 3.2, 0, 11.5, 0, calor); calor.scale.setScalar(.001);
cyl('ParafusoCalibracao', mat.latao, .9, 4, 0, 33.5, 45.2, 'z', term);
tubo('Cordoalha', mat.cobre, [[0, 36.6, 42.6], [0, 40, 45.5], [0, 44, 44.5], [0, 46.5, 41]], .85, term, 40);

// ---------- mecanismo: alavanca, trava e barra de disparo ----------
const mec = grupo('G_Mecanismo');
const barra = piv('BarraDisparo', 0, 40, 38.4, mec); box('BarraDisparoPeca', mat.mola, 3, 10, 1.6, 0, -2, 0, barra);
const trava = piv('Trava', 0, 50, 47, mec); box('TravaPeca', mat.aco, 3.4, 2, 8, 0, 0, -1, trava);
const alav = piv('Alavanca', 0, 44.6, 64, mec);
cyl('AlavancaCubo', mat.alavanca, 3, 7, 0, 0, 0, 'x', alav);
box('AlavancaHaste', mat.alavanca, 7, 4.4, 16, 0, 0, 8, alav);
for (let i = 0; i < 3; i++) box('AlavancaRanhura' + i, mat.furo, 7.2, .5, .6, 0, 2.25, 11.5 + i * 1.6, alav);
box('AlavancaBiela', mat.aco, 1.4, 1.4, 9, 0, -2.6, -5.5, alav).rotation.x = .3;
const molaTorcao = new THREE.Mesh(new THREE.TorusGeometry(3.8, .3, 8, 40), mat.mola); molaTorcao.name = 'MolaAlavanca'; molaTorcao.rotation.y = Math.PI / 2; alav.add(molaTorcao);
// indicador de estado (janela na frente)
const ind = piv('Indicador', 0, 33.85, 73.7, mec);
box('IndicadorVerde', mat.verde, 6.2, 2.8, .3, 0, 0, 0, ind);
const verm = box('IndicadorVermelho', mat.vermelho, 6.2, 2.8, .3, 0, 0, .05, ind); verm.scale.setScalar(.001);

const ON = -0.44, OFF = 0.44, ABERTO = -0.22, Z = .001;
alav.rotation.x = ON;

// ---------- corrente elétrica: partículas pelo caminho da corrente ----------
const caminho = [];
const push = (...p) => caminho.push(new THREE.Vector3(...p));
push(3.4, 83, 31); push(3.4, 76.5, 30); push(3.4, 73.5, 24.5);
for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2 * 4; caminho.push(new THREE.Vector3(6.9 * Math.cos(a), 69.8 - i / 64 * 15.6, 22 + 6.9 * Math.sin(a))); }
push(3.4, 52.4, 20); push(3.4, 51.2, 16.5); push(3.4, 49, 16); push(3.4, 48.6, 26); push(3.4, 47.6, 37);
push(3.4, 45.5, 43.5); push(3.4, 41, 45.4); push(3.4, 36.5, 43.6); push(3.4, 25, 43.6); push(3.4, 16, 43.4); push(3.4, 13.6, 37); push(3.4, 9.5, 31);
const curva = new THREE.CatmullRomCurve3(caminho, false, 'centripetal');
const NP = 16, parts = [];
const gCor = grupo('G_Corrente');
for (let i = 0; i < NP; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.95, 10, 8), mat.corrente); s.name = 'Eletron' + i; s.position.copy(curva.getPointAt(i / NP)); gCor.add(s); parts.push(s); }

// faixas das partículas: andam de t0 a t1 (uma volta a cada T segundos) e somem fora desse intervalo
function trilhaCorrente(dur, T, t0, t1) {
  const tracks = [];
  parts.forEach((p, i) => {
    const ts = [], ps = [], ss = [];
    for (let k = 0; k <= Math.round(dur / .05); k++) {
      const t = Math.min(k * .05, dur); ts.push(t);
      const tt = Math.max(t0, Math.min(t, t1));
      const u = ((i / NP + (tt - t0) / T) % 1 + 1) % 1;
      ps.push(...curva.getPointAt(u).toArray());
      const vis = t >= t0 && t <= t1 && u > .012 && u < .985;
      ss.push(...(vis ? [1, 1, 1] : [Z, Z, Z]));
    }
    tracks.push(new THREE.VectorKeyframeTrack(p.name + '.position', ts, ps), new THREE.VectorKeyframeTrack(p.name + '.scale', ts, ss));
  });
  return tracks;
}

// ---------- animações ----------
const q = (x) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, 0, 0));
const rot = (name, times, angles) => new THREE.QuaternionKeyframeTrack(name + '.quaternion', times, angles.flatMap(a => q(a).toArray()));
const scl = (name, times, s) => new THREE.VectorKeyframeTrack(name + '.scale', times, s.flatMap(v => Array.isArray(v) ? v : [v, v, v]));
const pos = (name, times, pts) => new THREE.VectorKeyframeTrack(name + '.position', times, pts.flat());
const repouso = (dur) => [ // tudo na posição de ligado
  rot('Alavanca', [0, dur], [ON, ON]), rot('ContatoMovel', [0, dur], [0, 0]), rot('Bimetal', [0, dur], [0, 0]),
  rot('BarraDisparo', [0, dur], [0, 0]), rot('Trava', [0, dur], [0, 0]), pos('Embolo', [0, dur], [[0, 0, 0], [0, 0, 0]]),
  scl('IndicadorVerde', [0, dur], [1, 1]), scl('IndicadorVermelho', [0, dur], [Z, Z]),
  scl('ArcoContato', [0, dur], [Z, Z]), scl('ArcoMovel', [0, dur], [Z, Z]), scl('ArcoDividido', [0, dur], [Z, Z]),
  pos('ArcoMovel', [0, dur], [[2.6, 45, 20.5], [2.6, 45, 20.5]]),
  scl('Calor', [0, dur], [Z, Z]), scl('CampoMagnetico', [0, dur], [Z, Z]),
];
const sobrepoe = (base, novas) => { const nomes = new Set(novas.map(t => t.name)); return [...base.filter(t => !nomes.has(t.name)), ...novas]; };
const desarma = (t) => [ // trava solta, contato abre, alavanca desce, indicador fica vermelho
  rot('Trava', [0, t, t + .1, 99], [0, 0, .5, .5]),
  rot('ContatoMovel', [0, t + .05, t + .2, 99], [0, 0, ABERTO, ABERTO]),
  rot('Alavanca', [0, t + .1, t + .4, 99], [ON, ON, OFF, OFF]),
  scl('IndicadorVerde', [0, t + .25, t + .26, 99], [1, 1, Z, Z]),
  scl('IndicadorVermelho', [0, t + .25, t + .26, 99], [Z, Z, 1, 1]),
];
const corta = (tracks, dur) => tracks.map(tr => { // limita as chaves à duração do clipe
  const n = tr.getValueSize(), ts = [], vs = [];
  for (let i = 0; i < tr.times.length; i++) { const t = Math.min(tr.times[i], dur); if (ts.length && t <= ts[ts.length - 1]) continue; ts.push(t); vs.push(...tr.values.slice(i * n, i * n + n)); }
  return new tr.constructor(tr.name, ts, vs);
});

const T = 3.2;
const ligado = new THREE.AnimationClip('Ligado', T, [...repouso(T), ...trilhaCorrente(T, T, 0, T)]);
const DS = 6, tS = 3.4;
const sobre = new THREE.AnimationClip('Sobrecarga', DS, corta(sobrepoe(repouso(DS), [
  rot('Bimetal', [0, .4, tS, DS], [0, 0, -0.2, -0.2]),
  scl('Calor', [0, .4, tS, tS + 1.6, DS], [Z, .3, 1, Z, Z]),
  rot('BarraDisparo', [0, tS - .2, tS, DS], [0, 0, .32, .32]),
  ...desarma(tS),
  ...trilhaCorrente(DS, T / 1.3, 0, tS + .15),
]), DS));
const DC = 4.5, tC = .7;
const curto = new THREE.AnimationClip('CurtoCircuito', DC, corta(sobrepoe(repouso(DC), [
  scl('CampoMagnetico', [0, .25, .45, .9, 1.4, DC], [Z, Z, 1, 1.15, Z, Z]),
  pos('Embolo', [0, .45, .6, DC], [[0, 0, 0], [0, 0, 0], [0, -3.6, 0], [0, -3.6, 0]]),
  ...desarma(tC - .05),
  scl('ArcoContato', [0, .66, .72, .9, 1.0, DC], [Z, Z, 1, 1.2, Z, Z]),
  scl('ArcoMovel', [0, .9, .98, 1.3, 1.45, DC], [Z, Z, [1, 1, .7], [1, 1, 1], Z, Z]),
  pos('ArcoMovel', [0, .9, 1.35, DC], [[2.6, 45, 20.5], [2.6, 45, 20.5], [2.6, 41.8, 20.5], [2.6, 41.8, 20.5]]),
  scl('ArcoDividido', [0, 1.35, 1.45, 1.9, 2.3, DC], [Z, Z, 1, 1, Z, Z]),
  ...trilhaCorrente(DC, T / 4, 0, tC),
]), DC));
const DL = 1.4;
const liga = new THREE.AnimationClip('Ligar', DL, corta(sobrepoe(repouso(DL), [
  rot('Alavanca', [0, .55, DL], [OFF, ON, ON]),
  rot('Trava', [0, .4, DL], [.5, 0, 0]),
  rot('ContatoMovel', [0, .5, .65, DL], [ABERTO, ABERTO, 0, 0]),
  scl('IndicadorVerde', [0, .6, .61, DL], [Z, Z, 1, 1]),
  scl('IndicadorVermelho', [0, .6, .61, DL], [1, 1, Z, Z]),
  ...trilhaCorrente(DL, T, .65, DL),
]), DL));

const scene = new THREE.Scene(); scene.add(root);
new GLTFExporter().parse(scene, async (glb) => {
  // coloca a imagem da etiqueta como textura do material "Etiqueta"
  const io = new NodeIO().registerExtensions(KHRONOS_EXTENSIONS); const doc = await io.readBinary(new Uint8Array(glb));
  const tex = doc.createTexture('etiqueta').setImage(readFileSync(ETQ)).setMimeType('image/png');
  const m = doc.getRoot().listMaterials().find(x => x.getName() === 'Etiqueta'); m.setBaseColorTexture(tex);
  const out = await io.writeBinary(doc); writeFileSync(OUT, Buffer.from(out));
  console.log('glb', (out.byteLength / 1024).toFixed(0), 'KB ·', [ligado, sobre, curto, liga].map(c => c.name + ' ' + c.tracks.length).join(', '));
}, (e) => { console.error(e); process.exit(1); }, { binary: true, animations: [ligado, sobre, curto, liga] });
