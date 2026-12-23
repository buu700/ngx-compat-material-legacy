/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 *
 * Main-only current epoch; historical acquisition remains in the immutable caller module.
 */
import assert from 'node:assert/strict';
import {readFileSync,lstatSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {componentConfigPrior,componentConfigGraph,COMPONENT_CONFIG_PRIOR} from './component-config-caller-contracts.mjs';
export {componentConfigPrior,COMPONENT_CONFIG_PRIOR};
const ts=createRequire(import.meta.url)('typescript'), hash=value=>createHash('sha256').update(value).digest('hex');
const raw=root=>path=>{let cursor=root;for(const part of path.split('/')){assert.ok(part&&part!=='.'&&part!=='..');cursor=join(cursor,part);assert.equal(lstatSync(cursor).isSymbolicLink(),false);}assert.ok(lstatSync(cursor).isFile());return readFileSync(cursor);};
export const COMPONENT_CONFIG_CURRENT_MAIN='compatibility/rc/component-config-caller-current-main.json';
export const COMPONENT_CONFIG_LIVE_MAIN='compatibility/rc/component-config-caller-current-main-v2.json';
export const COMPONENT_CONFIG_PREVIOUS_SUCCESSOR='compatibility/rc/component-config-caller-current-main-v3.json';
export const COMPONENT_CONFIG_LIVE_SUCCESSOR='compatibility/rc/component-config-caller-current-main-v4.json';
export const COMPONENT_CONFIG_MOTION_SUCCESSOR='compatibility/rc/component-config-caller-current-main-v5.json';
const CURRENT_MAIN_PIN='044a5f30efde42550c4c03ba2d2b52f776363921c981892fb3c45a89ab3f1bc4', authenticated=new Set();
const LIVE_MAIN_PIN='961cd7d5b1d14610b9ca1463f1857e0905d09f300a526488fb6b9350a8aa6388';
const PREVIOUS_SUCCESSOR_PIN='146a34d8d826ba20618c0c3e93651b3bc15e2429f58a1aee8c57f7e281e58813';
const LIVE_SUCCESSOR_PIN='04d5ec190fee9b4708396761fc4747f8438a7f205c6265ecca13500064b9a9f6';
const MOTION_SUCCESSOR_PIN='d3578f59ec118ae34e1003309b54f8a9194a5bdc10400f4f488f0e1cb09f779b';
function original(root,parent,member){const key=JSON.stringify([root,parent,member.path,member.sha256]);if(authenticated.has(key))return;const bytes=execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',parent+':'+member.path],{cwd:root,maxBuffer:24*1024*1024,env:{...process.env,GIT_NO_LAZY_FETCH:'1'}});assert.equal(hash(bytes),member.sha256,'unauthenticated current configuration input '+member.path);assert.equal(bytes.length,member.bytes);authenticated.add(key);}

function continueConfigurationSource(root, read, epoch, continuation, predecessor, paths, terminal) {
  const bytes = read(continuation.path);
  assert.equal(hash(bytes), continuation.sha256, 'changed configuration source continuation');
  assert.ok(bytes.equals(raw(root)(continuation.path)));
  const next = JSON.parse(bytes);
  assert.equal(next.schema_version, 1);
  assert.equal(next.line, 'main');
  assert.equal(next.role, 'current-component-configuration-graph-successor');
  assert.deepEqual(next.predecessor, {...predecessor, bytes: read(predecessor.path).length});
  assert.equal(next.source_files, epoch.graph.length);
  assert.equal(next.selected_sources, epoch.selected_sources.length);
  assert.equal(next.peer_modules, epoch.peers.length);
  assert.deepEqual(next.transitions.map(row => row.before.path).sort(), paths);
  const git = (...args) => execFileSync('git', ['--no-replace-objects', '-c', 'gc.auto=0',
    '-c', 'maintenance.auto=0', ...args], {cwd: root, encoding: 'utf8',
    env: {...process.env, GIT_NO_LAZY_FETCH: '1'}}).trim();
  const {source_commit: commit} = next;
  git('merge-base', '--is-ancestor', epoch.source_commit, commit);
  git('merge-base', '--is-ancestor', commit, 'HEAD');
  assert.equal(git('rev-parse', commit + '^{tree}'), next.source_tree);
  const replacements = new Map();
  for (const {before, after, commits} of next.transitions) {
    assert.deepEqual(epoch.graph.find(member => member.path === before.path), before);
    assert.equal(after.path, before.path);
    assert.notEqual(after.sha256, before.sha256);
    assert.deepEqual(git('log', '--format=%H', '--reverse', epoch.source_commit + '..' + (terminal ? 'HEAD' : commit), '--', before.path).split('\n'), commits);
    original(root, epoch.source_commit, before);
    original(root, commit, after);
    replacements.set(after.path, after);
  }
  const edges = [...epoch.edges];
  if (continuation.path === COMPONENT_CONFIG_MOTION_SUCCESSOR) {
    const edge = {
      from: 'projects/ngx-material-legacy/legacy-core/pseudo-checkbox/pseudo-checkbox.ts',
      specifier: '../internal/legacy-animations',
      to: 'projects/ngx-material-legacy/legacy-core/internal/legacy-animations.ts',
    };
    assert.deepEqual(next.merged_import_edge, edge);
    const matches = edges.map((current, i) => current.from === edge.from &&
      current.specifier === edge.specifier && current.to === edge.to ? i : -1).filter(i => i >= 0);
    assert.equal(matches.length, 2, 'expected the two original pseudo-checkbox animation imports');
    edges.splice(matches[1], 1);
  }
  const update = members => members.map(member => replacements.get(member.path) ?? member);
  return {...epoch, source_commit: commit, graph: update(epoch.graph), selected_sources: update(epoch.selected_sources), edges};
}

export function componentConfigSource({root = process.cwd(), read = raw(root)} = {}) {
  const prior = componentConfigPrior({root, read});
  assert.equal(prior.line, 'main', 'current epoch is main-only');
  let epoch = prior;
  if (prior.line === 'main') {
    const bytes = read(COMPONENT_CONFIG_CURRENT_MAIN);
    assert.equal(hash(bytes), CURRENT_MAIN_PIN, 'changed current configuration epoch');
    const previous = JSON.parse(bytes);
    assert.equal(previous.line, 'main');
    assert.equal(previous.source_commit, 'fdef9be37d516b922efc5301c8f16d0e456f4d48');
    for (const member of [...previous.graph, ...previous.metadata, previous.alias_allowlist]) original(root, previous.source_commit, member);
    const live = read(COMPONENT_CONFIG_LIVE_MAIN);
    assert.equal(hash(live), LIVE_MAIN_PIN, 'changed live configuration epoch');
    epoch = JSON.parse(live);
    assert.equal(epoch.schema_version, 2);
    assert.equal(epoch.line, 'main');
    assert.equal(epoch.source_commit, 'fe19811e9caf0979d30ee440d84a8bcaa06de1bb');
    assert.deepEqual(epoch.predecessor, {path: COMPONENT_CONFIG_CURRENT_MAIN, sha256: CURRENT_MAIN_PIN, bytes: bytes.length});
    assert.equal(epoch.prior_sha256, hash(read(COMPONENT_CONFIG_PRIOR)));
    assert.deepEqual(epoch.selected_sources.map(member => member.path), prior.sources.map(member => member.path));
    const oldMembers = new Map(previous.graph.map(member => [member.path, member]));
    assert.deepEqual(new Set(epoch.graph.map(member => member.path)), new Set(oldMembers.keys()));
    const changed = epoch.graph.map(after => ({before: oldMembers.get(after.path), after})).filter(({before, after}) => before.sha256 !== after.sha256);
    assert.equal(changed.length, 12);
    assert.deepEqual(changed, epoch.changed);
    assert.deepEqual(epoch.metadata, previous.metadata);
    assert.deepEqual(epoch.peers, previous.peers);
    for (const member of [...epoch.graph, ...epoch.metadata, epoch.alias_allowlist]) original(root, epoch.source_commit, member);
    const previousRef = {path: COMPONENT_CONFIG_PREVIOUS_SUCCESSOR, sha256: PREVIOUS_SUCCESSOR_PIN};
    epoch = continueConfigurationSource(root, read, epoch, previousRef,
      {path: COMPONENT_CONFIG_LIVE_MAIN, sha256: LIVE_MAIN_PIN}, [
        'projects/ngx-material-legacy/legacy-autocomplete/internal/autocomplete-trigger-base.ts',
        'projects/ngx-material-legacy/legacy-form-field/form-field.ts',
      ], false);
    const liveRef = {path: COMPONENT_CONFIG_LIVE_SUCCESSOR, sha256: LIVE_SUCCESSOR_PIN};
    epoch = continueConfigurationSource(root, read, epoch, liveRef, previousRef,
      ['projects/ngx-material-legacy/legacy-select/internal/select-base.ts'], true);
    epoch = continueConfigurationSource(root, read, epoch,
      {path: COMPONENT_CONFIG_MOTION_SUCCESSOR, sha256: MOTION_SUCCESSOR_PIN}, liveRef, [
        'projects/ngx-material-legacy/legacy-core/internal/legacy-animations.ts',
        'projects/ngx-material-legacy/legacy-core/pseudo-checkbox/pseudo-checkbox.ts',
      ], true);
  }
  for (const member of [...(epoch.selected_sources || prior.sources), epoch.alias_allowlist]) {
    assert.equal(hash(read(member.path)), member.sha256, 'changed raw configuration caller ' + member.path);
  }
  const graph = componentConfigGraph({root, selected: prior.selected, read});
  assert.deepEqual([...graph.sources].map(([path, text]) => ({path, sha256: hash(text),
    bytes: Buffer.byteLength(text)})), epoch.graph, 'changed complete configuration source graph');
  assert.deepEqual(graph.metadata, epoch.metadata);
  assert.deepEqual(graph.edges, epoch.edges);
  assert.deepEqual(graph.peers, epoch.peers);
  const files = new Map([...graph.sources].map(([path, text]) =>
    [path, ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true)]));
  const options = {noResolve: true, noLib: true, types: [], target: ts.ScriptTarget.ES2022,
    experimentalDecorators: true}, host = ts.createCompilerHost(options);
  host.getSourceFile = path => files.get(path.startsWith(root + '/') ? path.slice(root.length + 1) : path);
  const checker = ts.createProgram([...files.keys()].map(path => join(root, path)), options, host).getTypeChecker();
  const facts = prior.selected.map(selected => {
    const row = selected.original_row, path = 'projects/ngx-material-legacy/' + row.file, source = files.get(path);
    const candidates = [];
    for (const statement of source.statements) {
      const clause = ts.isImportDeclaration(statement) ? statement.importClause?.namedBindings :
        ts.isExportDeclaration(statement) ? statement.exportClause : null;
      for (const spec of clause?.elements ?? []) if ((spec.propertyName ?? spec.name).text === row.symbol) {
        candidates.push({statement, spec, module: statement.moduleSpecifier?.text});
      }
      if ((ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement) ||
        ts.isClassDeclaration(statement)) && statement.name?.text === row.symbol) {
        candidates.push({statement, spec: statement, module: null});
      }
      if (ts.isVariableStatement(statement)) for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name) && declaration.name.text === row.symbol) {
          candidates.push({statement, spec: declaration, module: null});
        }
      }
    }
    assert.equal(candidates.length, 1, 'missing/ambiguous configuration role ' + row.file + ':' + row.symbol);
    const binding = candidates[0], symbol = checker.getSymbolAtLocation(binding.spec.name);
    assert.ok(symbol, 'unbound configuration role');
    const occurrences = [];
    function visit(node) {
      if (ts.isIdentifier(node) && node !== binding.spec.name && node !== binding.spec.propertyName &&
        checker.getSymbolAtLocation(node) === symbol) {
        occurrences.push({line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
          parent_kind: ts.SyntaxKind[node.parent.kind], expression: node.parent.getText(source)});
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
    return {file: row.file, module: row.module, symbol: row.symbol, ledger: selected.ledger,
      candidate_source_sha256: hash(source.text), current_peer_use: binding.module === row.module,
      current_module: binding.module, binding: {local_name: binding.spec.name.text,
        kind: ts.SyntaxKind[binding.spec.kind], line: source.getLineAndCharacterOfPosition(binding.spec.getStart(source)).line + 1,
        text: binding.statement.getText(source)}, occurrences,
      public_reexport: ts.isExportSpecifier(binding.spec),
      complete_context_members: [{kind: 'SourceFile', line: 1, sha256: hash(source.text), text: source.text}]};
  });
  return {prior, epoch, ...graph, facts, source_closures_prepared: 0,
    scope: 'Raw complete source and checker-bound local/import/reexport identity only; genuine types and runtime remain separate.'};
}
