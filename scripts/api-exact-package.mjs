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

export function exactApiPackage({tarball, packageRoot}, digest) {
  if (!tarball || !packageRoot || hash(readFileSync(tarball)) !== digest) return false;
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
    return same(packageRoot, expected) && hash(readFileSync(tarball)) === digest;
  } finally {
    rmSync(scratch, {recursive: true});
  }
}
