import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import P from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');
const near = (got, want, tol) => Math.abs(got - want) <= tol;

test('standard atmosphere holds up 760 mm of mercury', () => {
  const c = P.column(101325, 'mercury');
  assert.ok(near(c.heightMm, 759.8, 0.5));
});

test('the same atmosphere would need a ten metre water column', () => {
  const c = P.column(101325, 'water');
  assert.ok(near(c.heightM, 10.33, 0.02));
});

test('a lighter fluid needs a taller column for the same pressure', () => {
  const hg = P.column(50000, 'mercury').heightM;
  const oil = P.column(50000, 'oil').heightM;
  assert.ok(oil > hg);
  assert.ok(near(oil / hg, 13595 / 900, 1e-9));
});

test('760 mm of mercury is 101.3 kPa back again', () => {
  const p = P.pressureOf(760, 'mercury');
  assert.ok(near(p.pressurePa, 101353, 20));
  assert.ok(near(p.pressureKpa, 101.35, 0.05));
});

test('a 200 mm mercury manometer reads about 26.7 kPa', () => {
  const p = P.pressureOf(200, 'mercury');
  assert.ok(near(p.pressureKpa, 26.67, 0.05));
});

test('a 2 kPa gauge pressure lifts 15 mm of mercury', () => {
  const m = P.manometer(2000, 'mercury');
  assert.ok(near(m.heightMm, 15.0, 0.1));
  assert.equal(m.above, true);
});

test('a negative gauge pressure drops the column the other way', () => {
  const m = P.manometer(-2000, 'mercury');
  assert.ok(near(m.heightMm, -15.0, 0.1));
  assert.equal(m.above, false);
});

test('the same pressure needs a much taller water column in a manometer', () => {
  assert.ok(P.manometer(2000, 'water').heightMm > P.manometer(2000, 'mercury').heightMm);
});

test('absolute pressure is gauge plus atmosphere', () => {
  const a = P.absolute(20000);
  assert.ok(near(a.absolutePa, 121325, 1e-9));
  assert.ok(near(P.absolute(-30000, 100000).absolutePa, 70000, 1e-9));
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => P.column(0, 'mercury'), /الضغط لازم يكون أكبر من صفر/);
  assert.throws(() => P.column(1000, 'honey'), /السائل لازم يكون من القائمة/);
  assert.throws(() => P.pressureOf(0, 'mercury'), /ارتفاع العمود لازم يكون أكبر من صفر/);
  assert.throws(() => P.pressureOf(-5, 'water'), /ارتفاع العمود لازم يكون أكبر من صفر/);
  assert.throws(() => P.manometer(0, 'mercury'), /فرق الضغط صفر يعني العمودين متساويين/);
  assert.throws(() => P.absolute(1000, 0), /الضغط الجوي لازم يكون أكبر من صفر/);
});

test('the three fluids are listed with their densities', () => {
  assert.deepEqual(P.fluids().map((f) => f.nameAr), ['الزئبق', 'الماء', 'الزيت']);
  assert.equal(P.fluid('mercury').density, 13595);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.Pressure);
  assert.ok(near(sandbox.Pressure.column(101325, 'mercury').heightMm, 759.8, 0.5));
});

test('the page loads the same library and carries no densities of its own', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  ['Pressure.column', 'Pressure.pressureOf', 'Pressure.manometer', 'Pressure.absolute'].forEach((call) => {
    assert.ok(pageSource.includes(call), 'the page must call ' + call);
  });
  assert.ok(!/13595|9\.81/.test(pageSource), 'the page must not carry the constants itself');
});
