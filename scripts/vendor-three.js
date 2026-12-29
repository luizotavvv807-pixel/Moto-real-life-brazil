'use strict';
// Copies the pinned Three.js ES module into the public client folder.
// This runs automatically after npm install so the browser loads Three.js locally.
const fs = require('fs');
const path = require('path');
const source = path.join(path.dirname(require.resolve('three')), 'three.module.js');
const targetDir = path.resolve(__dirname, '../client/vendor');
const target = path.join(targetDir, 'three.module.js');
fs.mkdirSync(targetDir, { recursive: true });
fs.copyFileSync(source, target);
console.log(`Three.js local instalado em ${target}`);
