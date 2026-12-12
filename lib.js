/*
 * Measuring pressure: the barometer column for a given pressure, the manometer difference
 * for a gauge pressure, the pressure a column stands for, and absolute against gauge.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Pressure = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var G = 9.81;
  var FLUIDS = {
    mercury: { nameAr: 'الزئبق', density: 13595 },
    water: { nameAr: 'الماء', density: 1000 },
    oil: { nameAr: 'الزيت', density: 900 }
  };

  function fail(message) { throw new Error(message); }

  function positive(value, message) {
    var v = Number(value);
    if (!isFinite(v) || v <= 0) fail(message);
    return v;
  }

  function fluid(key) {
    var f = FLUIDS[key];
    if (!f) fail('السائل لازم يكون من القائمة: الزئبق أو الماء أو الزيت');
    return { key: key, nameAr: f.nameAr, density: f.density };
  }

  function list() {
    return Object.keys(FLUIDS).map(function (k) { return { key: k, nameAr: FLUIDS[k].nameAr, density: FLUIDS[k].density }; });
  }

  /* The column a pressure holds up: h = p / (rho g). Mercury needs 760 mm where water needs 10.3 m. */
  function column(pressurePa, fluidKey) {
    var p = positive(pressurePa, 'الضغط لازم يكون أكبر من صفر');
    var f = fluid(fluidKey);
    var h = p / (f.density * G);
    return { heightM: h, heightMm: h * 1000, heightCm: h * 100, fluid: f.nameAr, density: f.density };
  }

  /* The pressure a column stands for, which is how a manometer reading is turned into pascals. */
  function pressureOf(heightMm, fluidKey) {
    var h = Number(heightMm);
    if (!isFinite(h) || h <= 0) fail('ارتفاع العمود لازم يكون أكبر من صفر');
    var f = fluid(fluidKey);
    var p = f.density * G * h / 1000;
    return { pressurePa: p, pressureKpa: p / 1000, fluid: f.nameAr };
  }

  /* A manometer reads the difference between the gas and the air: the gauge pressure. */
  function manometer(gaugePa, fluidKey) {
    var p = Number(gaugePa);
    if (!isFinite(p)) fail('الضغط لازم يكون رقم');
    if (p === 0) fail('فرق الضغط صفر يعني العمودين متساويين، مفيش فرق تقيسه');
    var f = fluid(fluidKey);
    var h = p / (f.density * G);
    return { heightMm: h * 1000, heightCm: h * 100, above: p > 0, fluid: f.nameAr };
  }

  /* Absolute pressure is the gauge pressure plus the atmosphere over it. */
  function absolute(gaugePa, atmospherePa) {
    var g = Number(gaugePa);
    if (!isFinite(g)) fail('الضغط لازم يكون رقم');
    var atm = atmospherePa === undefined || atmospherePa === null || atmospherePa === '' ? 101325 : positive(atmospherePa, 'الضغط الجوي لازم يكون أكبر من صفر');
    return { absolutePa: g + atm, gaugePa: g, atmospherePa: atm };
  }

  return { G: G, fluids: list, fluid: fluid, column: column, pressureOf: pressureOf, manometer: manometer, absolute: absolute };
});
