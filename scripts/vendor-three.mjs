import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const source = path.resolve('node_modules/three');
const target = path.resolve('vendor/three');
await mkdir(target, { recursive: true });
for (const [from, to] of [
  ['build/three.module.min.js', 'three.module.min.js'],
  ['build/three.core.min.js', 'three.core.min.js'],
  ['examples/jsm/controls/OrbitControls.js', 'OrbitControls.js'],
  ['LICENSE', 'LICENSE']
]) {
  await copyFile(path.join(source, from), path.join(target, to));
}
