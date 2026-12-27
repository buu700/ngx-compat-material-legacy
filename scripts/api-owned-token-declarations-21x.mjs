/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import {createHash} from 'node:crypto';
import {readFileSync, realpathSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {lifecycleApiEvidence, exactApiArtifact, exactApiPackage, predecessorApiDeclarationRows} from './api-exact-package.mjs';
import {menuDeclarationClosure, menuHarnessClosureFingerprint} from './api-menu-harness-contract.mjs';

const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL('..', import.meta.url));
const hash = raw => createHash('sha256').update(raw).digest('hex');
const evidenceHash = '7187403f21f6ddb291b51e85b5dac417660fe900877712b74d83b242e4719126';
const contracts = {
  'legacy-select/primary/MAT_LEGACY_SELECT_SCROLL_STRATEGY': {
    family: 'select',
    alias: 'MAT_SELECT_SCROLL_STRATEGY',
    type: 'InjectionToken<() => ScrollStrategy>',
    original: "token MAT_SELECT_SCROLL_STRATEGY 'mat-select-scroll-strategy'",
    owned: 'const MAT_LEGACY_SELECT_SCROLL_STRATEGY:InjectionToken<()=>ScrollStrategy>',
    consumer: [
      "import {MAT_LEGACY_SELECT_SCROLL_STRATEGY as token} from './ngx-compat-material-legacy-legacy-select';",
      "import {InjectionToken} from '@angular/core';",
      "import {ScrollStrategy} from '@angular/cdk/overlay';",
      'const a: InjectionToken<() => ScrollStrategy> = token; void a;',
    ].join(' '),
    rationale: 'The owned select provides a distinct scroll strategy token. Packed module metadata and real Angular Injector requests show that the public Material token cannot replace the legacy constructor dependency.',
  },
  'legacy-tabs/primary/MAT_LEGACY_TAB': {
    family: 'tabs',
    alias: 'MAT_TAB',
    type: 'InjectionToken<any>',
    original: "token MAT_TAB 'MAT_TAB'",
    owned: 'const MAT_LEGACY_TAB:InjectionToken<any>',
    consumer: [
      "import {MAT_LEGACY_TAB as legacy} from './ngx-compat-material-legacy-legacy-tabs';",
      "import {MAT_TAB as modern} from '@angular/material/tabs';",
      "import {InjectionToken} from '@angular/core';",
      'const a: InjectionToken<any> = legacy; const b: typeof modern = legacy; const c: typeof legacy = modern; void [a,b,c];',
    ].join(' '),
    rationale: 'The owned tab exports its own token with the original public shape. Packed useExisting metadata and real Angular Injector requests show that the modern token does not resolve the legacy provider.',
  },
};

export function ownedTokenDeclarationProof(symbol, file, context) {
  const contract = Object.hasOwn(contracts, symbol?.symbol_id) ? contracts[symbol.symbol_id] : null;
  if (!contract || !file?.fileName || !context?.referenceRoot) return null;
  try {
    const raw = readFileSync(join(root, 'compatibility/rc/api/owned-token-declarations-21x.json'));
    if (hash(raw) !== evidenceHash) return null;
    const evidence = JSON.parse(raw), ts = require('typescript');
    const artifact = exactApiArtifact(context, evidence.artifact);
    const previous = evidence.results[contract.family];
    const proof = contract.family === 'tabs' ? lifecycleApiEvidence(artifact, 'tabs', previous) : previous;
    if (!artifact || evidence.line !== '21.x' || ts.version !== evidence.typescript || process.version !== evidence.node ||
        symbol.kind !== 'primary' || symbol.family !== 'legacy-' + contract.family || symbol.name !== proof.exported ||
        hash(JSON.stringify(symbol.shape)) !== proof.shape || hash(file.text) !== proof.candidate ||
        proof.constructedProvidersVerified !== true || !exactApiPackage(context, artifact)) return null;
    for (const [path, digest] of Object.entries(proof.tagged)) {
      if (hash(readFileSync(join(context.referenceRoot, path))) !== digest) return null;
    }
    const basename = 'ngx-compat-material-legacy-legacy-' + contract.family;
    const declaration = join(context.packageRoot, 'types', basename + '.d.ts');
    if (realpathSync(file.fileName) !== realpathSync(declaration) ||
        !readFileSync(declaration).equals(Buffer.from(file.text))) return null;
    const bundle = join(context.packageRoot, 'fesm2022', basename + '.mjs'), mapBytes = readFileSync(bundle + '.map');
    if (hash(readFileSync(bundle)) !== proof.bundle || hash(mapBytes) !== proof.sourceMap) return null;
    const map = JSON.parse(mapBytes);
    for (const [path, digest] of Object.entries(proof.sources)) {
      if (hash(readFileSync(join(root, 'projects/ngx-material-legacy', path))) !== digest) return null;
      const mapped = map.sources.map((member, index) => member.endsWith('/' + path) ? index : -1).filter(index => index >= 0);
      if (mapped.length > 1 || (!path.endsWith('/public-api.ts') && mapped.length !== 1) ||
          (mapped.length === 1 && hash(map.sourcesContent[mapped[0]]) !== digest)) return null;
    }
    const peer = createRequire(bundle);
    for (const [name, version] of Object.entries(proof.versions)) {
      if (JSON.parse(readFileSync(peer.resolve(name + '/package.json'))).version !== version) return null;
    }
    for (const [name, digest] of Object.entries(proof.peerEntries)) {
      if (hash(readFileSync(peer.resolve(name))) !== digest) return null;
    }
    const options = {strict: true, skipLibCheck: false, noEmit: true, module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ES2022};
    const fixture = join(dirname(file.fileName), '__owned_legacy_token_contract__.ts');
    const host = ts.createCompilerHost(options), original = host.getSourceFile.bind(host);
    host.getSourceFile = (path, version, ...args) => path === fixture ?
      ts.createSourceFile(path, contract.consumer, version, true) : original(path, version, ...args);
    const program = ts.createProgram([file.fileName, fixture], options, host);
    if (ts.getPreEmitDiagnostics(program).length) return null;
    const sources = menuDeclarationClosure({getSourceFiles: () => program.getSourceFiles().filter(source => source.fileName !== fixture)});
    if (sources.length !== proof.count || menuHarnessClosureFingerprint(predecessorApiDeclarationRows(sources, artifact)) !== proof.closure) return null;
    const checker = program.getTypeChecker(), actual = program.getSourceFile(file.fileName);
    const exported = checker.getExportsOfModule(checker.getSymbolAtLocation(actual)).filter(item => item.name === proof.exported);
    if (exported.length !== 1 || !(exported[0].flags & ts.SymbolFlags.Alias)) return null;
    const target = checker.getAliasedSymbol(exported[0]), declarationNode = target.valueDeclaration;
    if (target.name !== contract.alias || !declarationNode || !ts.isVariableDeclaration(declarationNode) ||
        checker.typeToString(checker.getTypeAtLocation(declarationNode)) !== contract.type) return null;
    return {artifact_sha256: artifact, source_evidence_sha256: evidenceHash, declaration_sha256: proof.candidate,
      bundle_sha256: proof.bundle, typescript: ts.version, declaration_closure_sha256: menuHarnessClosureFingerprint(sources),
      peer_versions: proof.versions, role: 'Exact 21.x packed declaration and independently executed provider identity'};
  } catch {
    return null;
  }
}

export function settleOwnedTokenDeclaration(symbol, file, signature, context) {
  const contract = Object.hasOwn(contracts, symbol?.symbol_id) ? contracts[symbol.symbol_id] : null;
  if (!contract || signature.blocking.length !== 2 ||
      !signature.blocking.includes(contract.original) || !signature.blocking.includes(contract.owned)) return signature;
  const rows = signature.rows.filter(row => row.status === 'mismatch');
  if (rows.length !== 2 ||
      !rows.some(row => row.historical === contract.original && row.owned === null) ||
      !rows.some(row => row.historical === null && row.owned === contract.owned)) return signature;
  const proof = ownedTokenDeclarationProof(symbol, file, context);
  if (!proof) return signature;
  return {...signature, blocking: [], rows: signature.rows.map(row => rows.includes(row) ?
    {...row, status: 'intentional-legacy-difference', rationale: contract.rationale, proof} : row)};
}
