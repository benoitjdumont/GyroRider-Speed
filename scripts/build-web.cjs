/**
 * Assemble les fichiers web de GyroRider dans dist/ (le webDir de Capacitor).
 * Aucune dépendance : index.html est l'application, public/ contient ses ressources.
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
fs.copyFileSync(path.join(root, 'index.html'), path.join(dist, 'index.html'));
fs.cpSync(path.join(root, 'public'), dist, { recursive: true });

const files = fs.readdirSync(dist);
console.log('dist/ prêt :', files.join(', '));
