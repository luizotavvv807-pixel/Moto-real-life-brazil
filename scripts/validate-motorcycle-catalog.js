const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync('client/game.js', 'utf8');
const match = source.match(/const vehicleCatalog=\\[([\\s\\S]*?)\\n\\];/);
if (!match) throw new Error('vehicleCatalog not found');
const bikes = [...match[1].matchAll(/\\{name:'([^']+)',type:'moto'[\\s\\S]*?asset:'([^']+)'/g)]
  .map(([, name, asset]) => ({ name, asset }));
if (!bikes.length) throw new Error('No motorcycle entries found');
const names = new Set();
const assets = new Set();
for (const bike of bikes) {
  if (names.has(bike.name)) throw new Error('Duplicate motorcycle name: ' + bike.name);
  if (assets.has(bike.asset)) throw new Error('Repeated motorcycle 3D asset: ' + bike.asset);
  names.add(bike.name);
  assets.add(bike.asset);
  const file = path.join('client', 'models', bike.asset + '.glb');
  if (!fs.existsSync(file)) throw new Error('Missing motorcycle model: ' + file);
}
console.log('Motorcycle catalog OK: ' + bikes.length + ' unique bikes with distinct GLB files.');
