# Amer Karim · Barometer and Manometer

Measuring pressure with a column of liquid: the barometer height, why water would need a ten metre tube, the manometer difference for a gauge pressure, and absolute against gauge. In Arabic.

**Live:** https://amerkarim996.github.io/Amer-Karim-Barometer-and-Manometer/

## What it does

1. **The barometer column.** `h = p/(ρg)` for mercury, water or oil. Standard atmosphere holds 759.8 mm of mercury, which is the 760 mm every textbook quotes, and 10.33 m of water, which is why nobody builds a water barometer.
2. **From the column back to the pressure.** A reading in millimetres turned into pascals, which is how a barometer scale is read: 760 mm of mercury is 101.35 kPa.
3. **The manometer.** The difference the instrument measures between a gas and the air, with the side the column rises on. A positive gauge pressure lifts the mercury towards the open side; a negative one drops it the other way, and the page says which.
4. **Absolute against gauge.** Absolute pressure is the gauge pressure plus the atmosphere over it, and the page keeps the two apart because mixing them is the usual mistake.

A pressure of zero, a column height of zero or below, a fluid that is not in the list, and a manometer reading of exactly zero (no difference to measure) are refused in Arabic.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Pressure.column(101325, 'mercury').heightMm    // 759.8 mm
Pressure.column(101325, 'water').heightM       // 10.33 m
Pressure.pressureOf(760, 'mercury').pressureKpa // 101.35 kPa
Pressure.manometer(2000, 'mercury').heightMm   // 15.0 mm
Pressure.absolute(20000).absolutePa            // 121325 Pa
```

## Tests

```bash
npm test
```

Thirteen tests with the built-in `node:test` runner: the 760 mm mercury column, the ten metre water column, the lighter fluid needing a taller column with the density ratio, the 760 mm reading back as 101.35 kPa, the 200 mm reading, the 2 kPa manometer difference and its negative, water needing a taller manometer than mercury, absolute pressure both ways, six refusals with their Arabic messages, the three fluids and their densities, the library in a bare `vm` context, and the page loading that same library without carrying the constants itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
