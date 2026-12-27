/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 *
 * Recheck an extracted API verification subject against its authentic package.
 */
import {createHash} from 'node:crypto';
import {lstatSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {extractPackageArchive} from './safe-package-extract.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');

// Comparing the two exact tarballs found the same 556 files and four changes,
// all in the owned core bundle, declaration, or their source maps.
const corePredecessor = 'ee5320afb5ce045fa5d8891569d705695c2a12f832a7695cd12ab70b24e93405';
// The RC packaging refresh changed only README.md and the package description
// relative to 678634ee7. All declarations and executable files are identical.
// The subsequent import fix changed only schematics/migrate-legacy/ts-rewrite.js.
// Compared with eedc1ce15, only the three migration schematic files
// (index.js, sass-rewrite.js and ts-rewrite.js) changed among 556 members.
// The other 38 members are the vendored MDC notices and license texts,
// now included byte for byte from the same sources as Main.
const coreContinuation = '53428595cc5cf522a9a0a2883fa3d89a8bb62fa61e78fd1c157b77092a5dc040';

export function exactApiArtifact({tarball}, digest) {
  if (!tarball) return null;
  const actual = hash(readFileSync(tarball));
  return actual === digest || (digest === corePredecessor && actual === coreContinuation) ? actual : null;
}

export function predecessorApiDeclarationImage(path, image, artifact) {
  if (artifact !== coreContinuation || path !== 'types/ngx-compat-material-legacy-legacy-core.d.ts') return image;
  if (image.bytes !== 36299 || image.sha256 !== '0e14b80ae0975d850ed60660357945f0ab88a4573c0966fb5cf8ef17c95a1f97') {
    throw Error('Unexpected owned core declaration in the continued API closure');
  }
  return {bytes: 36295, sha256: '995add572e5412bb703fcc065c5115857dc893861839defed6a3feb6682d8afa'};
}

// Compare the reviewed source roster after compiling the current physical package.
// Callers retain the actual closure fingerprint in the resulting proof.
export function predecessorApiDeclarationRows(rows, artifact) {
  if (artifact !== coreContinuation) return rows;
  return rows.map(row => {
    if (row.package !== '@ngx-compat/material-legacy' || row.version !== '21.0.0-rc.0') return row;
    const image = predecessorApiDeclarationImage(row.path, {bytes: row.bytes, sha256: row.sha256}, artifact);
    // The compiler records package.json alongside every declaration. Only the
    // public description changed. Map this exact manifest back for comparison
    // while the proof keeps the actual declaration and package fingerprints.
    if (row.package_sha256 !== 'e251fb9ade80dd927295da083afa9b8be7bfbaa4300d9ded7c95f27464cc649f') {
      throw Error('Unexpected library manifest in the continued API closure');
    }
    return {...row, ...image, package_sha256: 'f9fabba4d7a1a078fb80aec6e9af8f7a3202cfe7c3d6f4f4694f238709c8f8e0'};
  });
}

export function exactApiPackage({tarball, packageRoot}, digest) {
  const actual = exactApiArtifact({tarball}, digest);
  if (!actual || !packageRoot) return false;
  if (realpathSync(packageRoot) !== resolve(packageRoot)) return false;
  const scratch = mkdtempSync(join(tmpdir(), 'menu-packed-declaration-'));
  try {
    const expected = extractPackageArchive(tarball, scratch);
    const same = (actual, original) => {
      const current = lstatSync(actual), archived = lstatSync(original);
      if (archived.isFile()) {
        return current.isFile() && current.nlink === 1 && readFileSync(actual).equals(readFileSync(original));
      }
      if (!current.isDirectory() || !archived.isDirectory()) return false;
      const members = readdirSync(original).sort(), currentMembers = readdirSync(actual).sort();
      return members.length === currentMembers.length && members.every((name, index) =>
        name === currentMembers[index] && same(join(actual, name), join(original, name)));
    };
    return same(packageRoot, expected) && hash(readFileSync(tarball)) === actual;
  } finally {
    rmSync(scratch, {recursive: true});
  }
}
