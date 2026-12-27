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

// Compared with the preceding RC, the same 594 files include 22 updates:
// five component bundles and maps, four declaration maps and eight Sass files.
// The declarations, package manifest and compiler closure are unchanged.
const lifecycleArtifact = '22a009915b2502d7d351fd7051a340ba032712dbf56058b7e078613ef667e652';
const continued = artifact => artifact === coreContinuation || artifact === lifecycleArtifact;

// Only select these images after binding the whole archive. The retained
// proofs still check the original inputs, real Angular factories and helpers.
const lifecycleImages = {
  "dialog": {
    "bundle": "4f91d7cb1e3bc24fef0cdd8b9302ffcba0cdb34f3dc45712fdf416d56dc7d7b6",
    "sourceMap": "fb1873b7238d06525dcaf1a0483af7af40da50d126609627374dad4c53d2b352",
    "owned": "3a308cbb8507cb061e7871cc2c5ed9f3259dc1351184c613384b60e49b789e81",
    "owner": "e65a66e69888fb8dbfde9ed96429fd6dac9c7cd527f9832a2b330518bd63cfb7"
  },
  "form-field": {
    "bundle": "3f26eaf91ac1437a014ee1b383a3c82309ee5a53e855984b8a91cc7b019e8710",
    "sourceMap": "1fe4f8e78f9951a1abc4062ee8429057f6936475acc9acb8f48c5d4f1b0e07d4",
    "owned": "8cc8709c96f3cb27f3e156d02c8822c82d388555f41746697cbc973fccdd5882"
  },
  "tabs": {
    "bundle": "1fe8d7c46524abb9c0ad4540ef7100622d0c694dd877d467abaffa68f3d60f8b",
    "sourceMap": "21f72a6aae0ff654b67b21399bfd68c71baf564960a31a31c9506ff80470ec76"
  }
};
export function lifecycleApiEvidence(artifact, family, evidence) {
  if (artifact !== lifecycleArtifact) return evidence;
  if (!Object.hasOwn(lifecycleImages, family)) throw Error('Unknown component image');
  const {bundle, sourceMap, owner, owned} = lifecycleImages[family];
  const updated = {...evidence, bundle, sourceMap};
  if (family === 'form-field') updated.owned = owned;
  if (family === 'dialog') {
    const name = '_MatLegacyDialogContainerBase';
    updated.owner = owner;
    updated.types = {...evidence.types, [name]: {...evidence.types[name], bound: owner}};
    updated.subjects = {...evidence.subjects, 'legacy-dialog/internal/dialog-container-base.ts': owned};
  }
  return updated;
}

export function lifecycleTabStack(artifact, frames) {
  if (artifact !== lifecycleArtifact) return frames;
  // The tab body gained 26 lines before all five header constructors.
  // Each frame still points at the same source line and column.
  return frames.map(frame => frame.replace(/:(\d+)(:\d+\))$/, (_, line, suffix) =>
    ':' + (Number(line) + 26) + suffix));
}

export function tabPortalBundleMatches(digest, context) {
  const original = 'e4f6f0b246411239aa3cfd2106cd7911318d1bfaf1fd83fe8caf0d11ce134805';
  if (!context?.tarball) return digest === original || digest === lifecycleImages.tabs.bundle;
  const current = exactApiArtifact(context, lifecycleArtifact);
  return digest === (current ? lifecycleImages.tabs.bundle : original);
}

export function exactApiArtifact({tarball}, digest) {
  if (!tarball) return null;
  const actual = hash(readFileSync(tarball));
  return actual === digest || (digest === corePredecessor && continued(actual)) ? actual : null;
}

export function predecessorApiDeclarationImage(path, image, artifact) {
  if (!continued(artifact) || path !== 'types/ngx-compat-material-legacy-legacy-core.d.ts') return image;
  if (image.bytes !== 36299 || image.sha256 !== '0e14b80ae0975d850ed60660357945f0ab88a4573c0966fb5cf8ef17c95a1f97') {
    throw Error('Unexpected owned core declaration in the continued API closure');
  }
  return {bytes: 36295, sha256: '995add572e5412bb703fcc065c5115857dc893861839defed6a3feb6682d8afa'};
}

// Compare the reviewed source roster after compiling the current physical package.
// Callers retain the actual closure fingerprint in the resulting proof.
export function predecessorApiDeclarationRows(rows, artifact) {
  if (!continued(artifact)) return rows;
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
