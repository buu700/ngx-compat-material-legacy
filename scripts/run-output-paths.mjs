import {lstatSync, realpathSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {isAbsolute, join, relative, resolve, sep} from 'node:path';

function childPath(directory, target) {
  const rel = relative(directory, target);
  return rel && rel !== '..' && !rel.startsWith('..' + sep) && !isAbsolute(rel) ? rel : null;
}

function directoryPath(base, parts) {
  let path = base;
  for (const part of parts) {
    path = join(path, part);
    const info = lstatSync(path, {throwIfNoEntry: false});
    if (info && !info.isDirectory()) throw new Error(`Unsafe run directory: ${path}`);
  }
  return path;
}

export function draftRunDirectory(root, requested) {
  const artifacts = join(root, 'artifacts');
  const local = childPath(artifacts, requested);
  if (local) return directoryPath(root, ['artifacts', ...local.split(sep)]);

  const temp = resolve(tmpdir());
  const physicalTemp = realpathSync(temp);
  const scratch = childPath(temp, requested) ?? childPath(physicalTemp, requested);
  if (requested === artifacts || !scratch) {
    throw new Error('--out must be a subdirectory of artifacts/ or the system temp directory');
  }
  return directoryPath(physicalTemp, scratch.split(sep));
}

export function draftRunInputs(directory) {
  return directoryPath(directory, ['inputs']);
}

export function relativeRunFile(directory, target) {
  const path = childPath(directory, target);
  if (!path) throw new Error('The tarball must sit inside the run directory');
  return path.split(sep).join('/');
}

export function draftRunFile(directory, relativePath) {
  if (typeof relativePath !== 'string' || isAbsolute(relativePath) || relativePath.includes('\\')) {
    throw new Error(`Invalid run file path: ${relativePath}`);
  }
  const parts = relativePath.split('/');
  if (parts.some(part => !part || part === '.' || part === '..')) {
    throw new Error(`Invalid run file path: ${relativePath}`);
  }
  const path = join(directoryPath(directory, parts.slice(0, -1)), parts.at(-1));
  const info = lstatSync(path, {throwIfNoEntry: false});
  if (!info?.isFile() || info.nlink !== 1) throw new Error(`Missing, linked or non-regular run file: ${relativePath}`);
  return {path, info};
}
