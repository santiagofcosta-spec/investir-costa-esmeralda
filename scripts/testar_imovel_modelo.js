// Teste do bloco "O imóvel" (imovel-modelo.js). Rodar: node scripts/testar_imovel_modelo.js
const assert = require('assert');
const path = require('path');
const raiz = path.resolve(__dirname, '..');
global.window = { SITE_CONFIG: { referenciaMercado: { mesesAlta: 4, admTemporada: 20, irAluguel: 10, despesasAnoPctValor: 0.53, aluguelMensalPctValor: 0.45 } } };
global.document = { getElementById: () => null };
require(path.join(raiz, 'dados/referencias.js'));
require(path.join(raiz, 'imovel-modelo.js'));
const I = window.IMOVEL;
let n = 0; const ok = (nome, f) => { f(); n++; console.log('ok -', nome); };

ok('padrão (apto 3 suítes, 110 m², até 100 m) = valores que já estão no ar', () => {
  const r = I.calc(I.PADRAO);
  assert.deepStrictEqual([r.valor, r.bruto, r.adm, r.ir, r.desp, r.liq], [1881000, 95806, 19161, 9581, 9969, 57095]);
  assert.strictEqual((r.renda * 100).toFixed(1), '3.0');
  assert.strictEqual(((r.renda + 0.123) * 100).toFixed(1), '15.3');
});
ok('conta impressa fecha ao real em todas as faixas e tipos', () => {
  for (const t of ['estudio', 'flat', 'semsuite', 'suites']) for (const f of I.FAIXAS) {
    const r = I.calc({ tipo: t, dorm: 2, suites: 1, area: 70, dist: f.d });
    assert.strictEqual(r.bruto - r.adm - r.ir - r.desp, r.liq, `${t} ${f.pt}`);
  }
});
ok('valor e diária caem com a distância (monótono, 0 a 5 km)', () => {
  let v = Infinity, d = Infinity;
  for (let m = 0; m <= 5000; m += 5) { const r = I.calc({ ...I.PADRAO, dist: m }); assert(r.valor <= v && r.dA <= d, `em ${m} m`); v = r.valor; d = r.dA; }
  const a100 = I.calc({ ...I.PADRAO, dist: 100 }), a300 = I.calc({ ...I.PADRAO, dist: 200 });
  assert(a300.m2 < a100.m2, '100–300 m não pode ser mais caro que até 100 m');
});
ok('diária sobe com dormitórios e mais ainda com suítes', () => {
  const c = (d, s) => I.calc({ tipo: s ? 'suites' : 'semsuite', dorm: d, suites: s, area: I.TIPICA[d], dist: 100 }).dA;
  assert(c(1, 0) < c(2, 0) && c(2, 0) < c(3, 0));
  assert(c(3, 0) < c(3, 1) && c(3, 1) < c(3, 3));
  assert(I.calc({ tipo: 'semsuite', dorm: 3, suites: 0, area: 110, dist: 100 }).valor < I.calc(I.PADRAO).valor);
});
ok('área e distância sem teto; área mínima 20 m² com aviso', () => {
  assert(I.calc({ ...I.PADRAO, area: 800 }).valor > 10e6);
  assert(I.calc({ ...I.PADRAO, dist: 3000 }).valor > 0);
  assert.deepStrictEqual(I.validar({ area: 10, dist: 100 }), ['area']);
  assert.deepStrictEqual(I.validar({ area: 25, dist: -5 }), ['dist']);
  assert.deepStrictEqual(I.validar({ area: 25, dist: 0 }), []);
});
ok('tipo manda nos dormitórios e suítes', () => {
  assert.deepStrictEqual(I.normalizar({ tipo: 'estudio', dorm: 3, suites: 2, area: 30, dist: 0 }).dorm, 0);
  assert.strictEqual(I.normalizar({ tipo: 'semsuite', dorm: 3, suites: 2 }).suites, 0);
  assert.strictEqual(I.normalizar({ tipo: 'suites', dorm: 2, suites: 0 }).suites, 1);
  assert.strictEqual(I.normalizar({ tipo: 'suites', dorm: 2, suites: 3 }).suites, 2);
});
console.log(`\n${n} testes passaram`);
