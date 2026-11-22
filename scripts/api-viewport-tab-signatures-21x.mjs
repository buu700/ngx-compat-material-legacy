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
import {exactApiPackage} from './api-exact-package.mjs';
import {menuDeclarationClosure, menuHarnessClosureFingerprint} from './api-menu-harness-contract.mjs';

const require = createRequire(import.meta.url);
const evidenceUrl = new URL('../compatibility/rc/api/viewport-tab-signatures-21x.json', import.meta.url);
const hash = raw => createHash('sha256').update(raw).digest('hex');
const unchanged = (_symbol, _file, signature) => signature;
const tabBodyPosition = 'legacy-tabs/primary/MatLegacyTabBodyPositionState';
const tabBodyBase = 'legacy-tabs/primary/_MatLegacyTabBodyBase';

export function prepareViewportTabSignatures(surface, declarations, context) {
  if (!context?.tarball || !context.packageRoot || !context.referenceRoot) return unchanged;
  try {
    const raw = readFileSync(evidenceUrl);
    assert.equal(hash(raw), '1fcb0fc5fc1d0fb3377e797f5bd5eb290181e1f4bce8b38e11c9261adc03b242');
    const evidence = JSON.parse(raw), ts = require('typescript');
    assert.equal(evidence.line, '21.x');
    assert.equal(ts.version, evidence.compiler);
    assert.equal(process.versions.node, '24.21.0');
    if (!exactApiPackage(context, evidence.artifact)) return unchanged;
    for (const [path, digest] of Object.entries(evidence.tagged)) {
      assert.equal(hash(readFileSync(join(context.referenceRoot, path))), digest);
    }
    const rows = new Map(evidence.symbols.map(row => [row.id, row]));
    assert.equal(rows.size, 8);
    for (const [id, row] of rows) {
      const matches = surface.symbols.filter(symbol => symbol.symbol_id === id);
      assert.equal(matches.length, 1);
      assert.equal(hash(JSON.stringify(matches[0].shape)), row.shape);
    }
    const names = Object.keys(evidence.files).map(name => {
      const file = declarations.get(name);
      const candidate = join(context.packageRoot, 'types', name);
      assert.equal(realpathSync(file.fileName), realpathSync(candidate));
      assert.equal(hash(file.text), evidence.files[name]);
      assert.equal(hash(readFileSync(candidate)), evidence.files[name]);
      return file.fileName;
    });
    const fixture = join(context.packageRoot, 'types', '__legacy_viewport_signature_consumer__.ts');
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
    assert.equal(menuHarnessClosureFingerprint(closure), evidence.closure.sha256);
    const proof = {artifact_sha256: evidence.artifact, evidence_sha256: hash(raw),
      declaration_closure_sha256: evidence.closure.sha256, typescript: ts.version};
    return (symbol, file, signature) => {
      const row = rows.get(symbol.symbol_id);
      if (!row || hash(JSON.stringify(symbol.shape)) !== row.shape || hash(JSON.stringify(signature)) !== row.signature) return signature;
      const name = 'ngx-compat-material-legacy-' + symbol.family + '.d.ts';
      const digest = evidence.files[name];
      if (!file || file !== declarations.get(name) || hash(file.text) !== digest ||
          hash(readFileSync(file.fileName)) !== digest || hash(readFileSync(context.tarball)) !== evidence.artifact) return signature;
      const differences = signature.rows.filter(item => item.status === 'mismatch');
      if (!isDeepStrictEqual(differences, row.rows) || !isDeepStrictEqual(signature.blocking, row.blocking)) return signature;
      const settled = signature.rows.filter(item => item.status !== 'mismatch');
      if (symbol.symbol_id === tabBodyPosition) {
        settled.push({...differences[0], status: 'intentional-legacy-difference', proof,
          rationale: 'The exported alias accepts exactly the five tagged tab body positions. Strict consumers reject an unrecognized position.'});
      } else if (symbol.symbol_id === tabBodyBase) {
        for (const item of differences) {
          settled.push({...item, status: 'intentional-legacy-difference', proof,
            rationale: 'The owned tab body exposes the lifecycle method and visibility getter. A strict subclass can call the inherited method and read the boolean getter.'});
        }
      } else {
        settled.push({historical: differences[0].historical, owned: differences[1].owned,
          status: 'intentional-legacy-difference', proof,
          rationale: 'The owned viewport type remains structurally compatible with the supported peer ViewportRuler. Strict clients accept the previous viewport argument and reject an incomplete viewport.'});
      }
      return {...signature, blocking: [], rows: settled};
    };
  } catch {
    return unchanged;
  }
}
