/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, realpathSync} from 'node:fs';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {isDeepStrictEqual} from 'node:util';
import {exactApiArtifact, exactApiPackage, predecessorApiDeclarationImage, predecessorApiDeclarationRows} from './api-exact-package.mjs';
import {menuDeclarationClosure, menuHarnessClosureFingerprint} from './api-menu-harness-contract.mjs';

const require = createRequire(import.meta.url);
const hash = raw => createHash('sha256').update(raw).digest('hex');

export function readSignatureEvidence(url, digest) {
  const raw = readFileSync(url);
  assert.equal(hash(raw), digest);
  const evidence = JSON.parse(raw);
  assert.equal(evidence.line, '21.x');
  return evidence;
}

export function prepareExactSignatureFixture(surface, declarations, context, {evidence, digest, fixtureName, count}) {
  if (!context?.tarball || !context.packageRoot || !context.referenceRoot) return null;
  try {
    const ts = require('typescript');
    assert.equal(ts.version, evidence.compiler);
    assert.equal(process.versions.node, '24.21.0');
    const artifact = exactApiArtifact(context, evidence.artifact);
    if (!artifact || !exactApiPackage(context, artifact)) return null;
    for (const [path, expected] of Object.entries(evidence.tagged)) {
      assert.equal(hash(readFileSync(join(context.referenceRoot, path))), expected);
    }
    const rows = new Map(evidence.symbols.map(row => [row.id, row]));
    assert.equal(rows.size, count);
    for (const [id, row] of rows) {
      const matches = surface.symbols.filter(symbol => symbol.symbol_id === id);
      assert.equal(matches.length, 1);
      assert.equal(hash(JSON.stringify(matches[0].shape)), row.shape);
    }
    const names = Object.keys(evidence.files).map(name => {
      const file = declarations.get(name), candidate = join(context.packageRoot, 'types', name);
      assert.equal(realpathSync(file.fileName), realpathSync(candidate));
      const bytes = readFileSync(candidate);
      assert.ok(bytes.equals(Buffer.from(file.text)));
      const previous = predecessorApiDeclarationImage('types/' + name, {bytes: bytes.length, sha256: hash(bytes)}, artifact);
      assert.equal(previous.sha256, evidence.files[name]);
      return file.fileName;
    });
    const fixture = join(context.packageRoot, 'types', fixtureName);
    assert.equal(hash(evidence.fixture), evidence.fixtureSha);
    const options = {strict: true, skipLibCheck: false, noEmit: true, module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ES2022};
    const host = ts.createCompilerHost(options), getSource = host.getSourceFile.bind(host);
    host.getSourceFile = (path, ...args) => path === fixture ?
      ts.createSourceFile(path, evidence.fixture, ts.ScriptTarget.Latest, true) : getSource(path, ...args);
    const program = ts.createProgram([...names, fixture], options, host);
    assert.equal(ts.getPreEmitDiagnostics(program).length, 0);
    const closure = menuDeclarationClosure({getSourceFiles: () => program.getSourceFiles().filter(file => file.fileName !== fixture)});
    assert.equal(closure.length, evidence.closure.sources);
    assert.equal(menuHarnessClosureFingerprint(predecessorApiDeclarationRows(closure, artifact)), evidence.closure.sha256);
    const proof = Object.freeze({artifact_sha256: artifact, evidence_sha256: digest,
      declaration_closure_sha256: menuHarnessClosureFingerprint(closure), typescript: ts.version});
    return (symbol, file, signature) => {
      const row = rows.get(symbol.symbol_id);
      if (!row || hash(JSON.stringify(symbol.shape)) !== row.shape || hash(JSON.stringify(signature)) !== row.signature) return null;
      const name = 'ngx-compat-material-legacy-' + symbol.family + '.d.ts', expected = evidence.files[name];
      if (!file || file !== declarations.get(name) || hash(file.text) !== expected ||
          hash(readFileSync(file.fileName)) !== expected || hash(readFileSync(context.tarball)) !== artifact) return null;
      const differences = signature.rows.filter(item => item.status === 'mismatch');
      if (!isDeepStrictEqual(differences, row.rows) || !isDeepStrictEqual(signature.blocking, row.blocking)) return null;
      return {differences, proof, settled: signature.rows.filter(item => item.status !== 'mismatch')};
    };
  } catch {
    return null;
  }
}
