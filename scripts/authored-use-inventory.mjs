/** Structural equality with the frozen authored-use roster; not semantic proof. */
export function authoredUseInventory(expected, candidate) {
  const key = row => row && ['file','module','symbol'].every(field => typeof row[field] === 'string' && row[field].length)
    ? JSON.stringify([row.file,row.module,row.symbol]) : null;
  const wanted = new Set(expected.map(key));
  const seen = new Set();
  let duplicates = 0, outside = 0, invalid = 0, open = 0;
  const rows = Array.isArray(candidate?.symbol_uses) ? candidate.symbol_uses : [];
  for (const row of rows) {
    const id = key(row);
    if (!id) { invalid++; continue; }
    if (seen.has(id)) duplicates++;
    seen.add(id);
    if (!wanted.has(id)) outside++;
    if (row.disposition !== 'closed' || row.status !== 'reviewed') open++;
  }
  const missing = [...wanted].filter(id => !seen.has(id)).length;
  const complete = wanted.size === expected.length && !wanted.has(null)
    && Array.isArray(candidate?.symbol_uses) && rows.length === expected.length
    && missing === 0 && duplicates === 0 && outside === 0 && invalid === 0;
  return {complete, expected: expected.length, observed: rows.length, missing, duplicates, outside, invalid, open};
}

/** Exact source-bound review records are required in addition to roster labels.
 * Binding validates evidence identity; complete semantic audit still reviews
 * the recorded conclusions and their independent API/behavior receipts.
 */
export function authoredUseReviewEvidence(candidate, line, readMember, sha256) {
  return evaluateAuthoredUseReview(candidate, line, readMember, sha256, null);
}

const compareEvidenceBytes = Buffer.compare;

function evaluateAuthoredUseReview(candidate, line, readMember, sha256, physicalSuccessor, physicalGuard, historicalEvidence) {
  const rows=Array.isArray(candidate?.symbol_uses)?candidate.symbol_uses:[];
  const insufficient=[];
  const parsedReviews = physicalGuard ? new Map() : null;
  const verifiedBytes = physicalGuard ? new Map() : null;
  const matchesDigest = (path, bytes, expected) => {
    const previous = verifiedBytes?.get(path);
    if (previous?.digest === expected && compareEvidenceBytes(bytes, previous.bytes) === 0) return true;
    if (sha256(bytes) !== expected) return false;
    verifiedBytes?.set(path, {bytes, digest: expected});
    return true;
  };
  let reviewed=0;
  for (const row of rows) {
    if (row.disposition !== 'closed' || row.status !== 'reviewed') continue;
    let valid=false;
    try {
      const ref=row.source_review;
      if (!ref || typeof ref.path !== 'string' || !ref.path.startsWith('compatibility/f10/authored-use-reviews/')
          || !/^[0-9a-f]{64}$/.test(ref.sha256 || '')) throw Error('missing review');
      const bytes=readMember(ref.path);
      if (!bytes || !bytes.length || !matchesDigest(ref.path, bytes, ref.sha256)) throw Error('changed review');
      // Each reference gets a fresh read. Byte equality to a verified image
      // avoids hashing and parsing shared unchanged evidence for every row.
      let body = parsedReviews?.get(ref.sha256);
      if (body === undefined) {
        body = JSON.parse(bytes.toString('utf8'));
        parsedReviews?.set(ref.sha256, body);
      }
      if (body.schema_version!==1 || body.line!==line || body.status!=='reviewed'
          || !Array.isArray(body.reviews)) throw Error('wrong review scope');
      const matches=body.reviews.filter(r=>r.file===row.file && r.module===row.module && r.symbol===row.symbol);
      if (matches.length!==1) throw Error('missing or ambiguous use');
      const review=matches[0];
      if (!['stable-public-peer','owned-replacement','removed-use','test-only'].includes(review.conclusion)
          || typeof review.decision!=='string' || review.decision.trim().length<80
          || typeof review.reviewer!=='string' || !review.reviewer.trim()
          || !Array.isArray(review.independent_evidence) || !review.independent_evidence.length) throw Error('missing source judgment');
      const source=readMember('projects/ngx-material-legacy/'+row.file);
      if (physicalGuard && !physicalGuard(row,review,ref,source)) throw Error('physical retired-use guard');
      if (!source || !source.length || !/^[0-9a-f]{64}$/.test(review.candidate_source_sha256 || '')
          || sha256(source)!==review.candidate_source_sha256) {
        if (!physicalSuccessor || !physicalSuccessor(row, review, ref, source)) throw Error('stale source');
      }
      if (review.conclusion==='test-only' && !/(?:^|\/)testing\/|\.spec\.ts$/.test(row.file)) throw Error('production use');
      for (const evidence of review.independent_evidence) {
        if (!evidence || typeof evidence.path!=='string' || (evidence.path===ref.path || evidence.path==='projects/ngx-material-legacy/'+row.file)
            || !/^[0-9a-f]{64}$/.test(evidence.sha256 || '')) throw Error('invalid evidence');
        const data = historicalEvidence?.(row, ref, evidence) ?? readMember(evidence.path);
        if (!data || !data.length || !matchesDigest(evidence.path, data, evidence.sha256)) {
          throw Error('missing or changed independent evidence');
        }
      }
      valid=true;
    } catch { /* Unproved closed labels remain failed. */ }
    if (valid) reviewed++;
    else insufficient.push({file:row.file,module:row.module,symbol:row.symbol});
  }
  return {reviewed,insufficient:insufficient.length,insufficient_uses:insufficient};
}

/* Experimental physical-only owner. Disabled until an independently reviewed
 * source-successor packet is adopted. Do not substitute candidate-controlled
 * evidence, root, reader or validator callback for these module-owned pins. */
import {createHash} from 'node:crypto';
import {readFileSync, lstatSync, realpathSync, readdirSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {isDeepStrictEqual} from 'node:util';
import {bidiProductSuccessors, bidiWrapperPredecessors, inspectBidiEpoch} from './prepare-bidi-physical-epoch.mjs';
import {mainTooltipRoutingSource} from './tooltip-material16-routing-epoch.mjs';
import {inspectA11yCallerReview} from './a11y-caller-reviews.mjs';
const bidiOwnerRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const bidiSeed = 'compatibility/f10/authored-dependency-inventory-seed.json';
const bidiRoster = 'compatibility/f10/authored-dependency-dispositions.json';
const bidiPriorReview = 'compatibility/f10/authored-use-reviews/public-bidi-module-boundary.json';
const bidiPins = 'scripts/bidi-physical-pins.json';
const bidiBase = '0c25c56282d805aaed351b94a9729303462bfb2a';
const bidiBarrelBase = '8f9f724615ede1b0af0e2c4c347449c5952710e5';
// Mechanical adapter: physical owner verifies every decision against the independent packet.
const bidiSuccessorReview = "compatibility/f10/authored-use-reviews/frozen-public-bidi-retired-source-v1.json";
const bidiSuccessorHash = "7a2f68a993197d6df546f1007d81c6fa0baeb65b5d8872a407ae5c6c9ad0be4b";
const bidiHash = x => createHash('sha256').update(x).digest('hex');
const bidiKey = r => JSON.stringify([r.file,r.module,r.symbol]);
const bidiRetained = new Set(['legacy-core/internal/common-module.ts','legacy-core/pseudo-checkbox/pseudo-checkbox-module.ts']);
const bidiEpochPath='compatibility/rc/bidi-product-epoch-f9-v1.json',bidiEpochHash='36b43501c1f3d4b76464f02d1f3e10432d87485ab394dee889de0864500461d9';
const bidiEpochReviewPath='compatibility/rc/bidi-product-epoch-f9-source-review-v1.json',bidiEpochReviewHash='b0cea442074ea95c08eb90d55fb19c895582ed764ee371ff9eb7edefd089098e';
const ngRetiredPath='compatibility/f10/authored-use-reviews/frozen-ngmodule-retired-source-f9-v1.json',ngRetiredHash='3c650e459c3592297655f6d362054eab3697ae17c41697f9e8404b427b1de631';
const bidiEpochCommit='f9aac126ea70fd83731b62305c07fdb993aa3334',commonDeletion='cd716775d7a61d434413b4b7671b27237ceff38c';

let bidiPhysicalActive = false;
let bidiPhysicalReentered = false;
function physicalMember(path, absentAllowed = false) {
  if (typeof path !== 'string' || path.includes('\\')) throw Error('invalid member path');
  const parts = path.split('/'); if (parts.some(x => !x || x==='.' || x==='..')) throw Error('invalid path part');
  let current = bidiOwnerRoot;
  for (let i=0;i<parts.length;i++) {
    current=join(current,parts[i]); let stat;
    try { stat=lstatSync(current); } catch(error) {
      if (error.code==='ENOENT' && absentAllowed) return null;
      throw error;
    }
    if (stat.isSymbolicLink()) throw Error('symlink');
    if (i===parts.length-1) { if (!stat.isFile()) throw Error('not a regular file'); }
    else if (!stat.isDirectory()) throw Error('not a directory');
  }
  return readFileSync(current);
}
function bidiGit(...args) {
  const env={...process.env,GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1',GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null'};
  for(const k of ['GIT_DIR','GIT_WORK_TREE','GIT_INDEX_FILE','GIT_COMMON_DIR','GIT_OBJECT_DIRECTORY','GIT_ALTERNATE_OBJECT_DIRECTORIES','GIT_CONFIG_COUNT','GIT_CONFIG_PARAMETERS','GIT_NAMESPACE','GIT_REPLACE_REF_BASE','GIT_EXEC_PATH','GIT_SHALLOW_FILE'])delete env[k];
  return execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:bidiOwnerRoot,env,maxBuffer:16*1024*1024});
}
function need(value,message) {if(!value) throw Error(message);}

// The original roster is immutable. Only the reviewed use identities may
// consume the two later motion bodies or cite the old provider as evidence.
function motionUseSuccessors(rosterBytes) {
  const packetPath='compatibility/rc/main-motion-current-use-review-v1.json';
  const images=new Map();
  function bind(path,digest) {
    const bytes=physicalMember(path);
    need(bidiHash(bytes)===digest,'motion source drift '+path);
    images.set(path,bytes);
    return bytes;
  }
  const packet=JSON.parse(bind(packetPath,'9bd1952ab5a74ca4e55004ff5d1f4cb8f06552041538416201d2cfbc9b875090'));
  need(packet.roster_sha256===bidiHash(rosterBytes),'motion roster changed');
  const uses=new Map(packet.entries.map(row=>[bidiKey(row),row]));
  need(uses.size===38 && packet.entries.length===38,'motion review population');
  const transitions=JSON.parse(bind('compatibility/rc/a11y-caller-current-source-continuation-main-v5.json',
    'c638899b112ab4d2da5756ca87f8383671ce00e9377ad41fee3c3fd1131c2beb')).transitions;
  const archived=new Map();
  for(const {before,after,commits} of transitions){
    const path=before.path;
    const old=bidiGit('show',bidiEpochCommit+':'+path);
    need(bidiHash(old)===before.sha256 && before.path===after.path,'unexpected motion predecessor');
    const history=bidiGit('log','--reverse','--format=%H',bidiEpochCommit+'..HEAD','--',path);
    need(history.toString().trim()===commits.join('\n'),'unexpected motion history');
    const current=bind(path,after.sha256);
    need(current.equals(bidiGit('show',commits.at(-1)+':'+path)),'unexpected motion source');
    archived.set(path,old);
  }
  function match(row,ref,role){
    const entry=uses.get(bidiKey(row));
    return entry?.role===role && isDeepStrictEqual(ref,entry.review) ? entry : null;
  }
  return {
    source(row,review,ref,source){
      const entry=match(row,ref,'changed_source');
      if(!entry||entry.conclusion!==review.conclusion||!source)return false;
      const path='projects/ngx-material-legacy/'+row.file;
      return images.get(path).equals(source) && bidiHash(archived.get(path))===review.candidate_source_sha256;
    },
    comparison(row,ref,evidence){
      if(!match(row,ref,'changed_support')||evidence.path!==transitions[0].before.path)return null;
      return Buffer.from(archived.get(evidence.path));
    },
    assertCurrent(){
      for(const [path,bytes] of images)need(bytes.equals(physicalMember(path)),'late motion source drift '+path);
    },
  };
}

/** The seven Tabs reviews cite the producer that preceded Tooltip restoration. */
function tabsSevenHistoricalEvidence() {
  const reviewPath='compatibility/f10/authored-use-reviews/authored-tabs-seven-9a5-v1.json';
  const reviewHash='c5e4ab8831573b6651fe1dfe6b7f067c4d319f9f4b5ec1f2007ce863530312b0';
  const path='scripts/api-combined-d70-image.mjs';
  const priorHash='e5131217b451b676d00ecbb7529b69031545bc83fcceee505a6da30c18cfba5d';
  const currentHash='cb28eb3b95e895f13e2758cb45d10526ddd649a256a6c8868e857aa3114a1124';
  const parent='313ea8ea8ad8bdce4c6f1efc1f456aa7e204d34c';
  const commit='d319fd88d6f057be285e944c3ce0ab96daeba042';
  const reviewBytes=physicalMember(reviewPath);
  need(bidiHash(reviewBytes)===reviewHash,'changed archived Tabs review');
  const review=JSON.parse(reviewBytes);
  need(review.schema_version===1&&review.line==='main'&&review.status==='reviewed','wrong Tabs review scope');
  const keys=new Set(review.reviews.map(bidiKey));
  need(review.reviews.length===7&&keys.size===7,'changed Tabs review population');
  need(review.reviews.every(row=>row.independent_evidence.some(ref=>ref.path===path&&ref.sha256===priorHash)),
    'wrong archived Tabs producer reference');
  need(bidiGit('rev-list','--parents','-n','1',commit).toString().trim()===commit+' '+parent,'wrong Tabs producer parent');
  bidiGit('merge-base','--is-ancestor',commit,'HEAD');
  need(bidiGit('log','--format=%H',parent+'..HEAD','--',path).toString().trim()===commit,'changed Tabs producer history');
  const prior=bidiGit('show',parent+':'+path);
  const current=bidiGit('show',commit+':'+path);
  need(bidiHash(prior)===priorHash&&bidiHash(current)===currentHash,'changed committed Tabs producer');
  const assertCurrent=()=>{
    need(physicalMember(reviewPath).equals(reviewBytes),'late archived Tabs review change');
    need(physicalMember(path).equals(current),'late current Tabs producer change');
  };
  assertCurrent();
  const comparison=(row,ref,evidence)=>
    keys.has(bidiKey(row))&&ref.path===reviewPath&&ref.sha256===reviewHash
      &&evidence.path===path&&evidence.sha256===priorHash ? Buffer.from(prior) : undefined;
  return {comparison,assertCurrent};
}

/** Bind the retained review records and the exact successors of their evidence. */
function retainedHistoricalEvidence(scope) {
  const inputs = new Map();
  const snapshot = path => {
    const bytes = physicalMember(path);
    const previous = inputs.get(path);
    if (previous) need(bytes.equals(previous), 'changed retained review during read');
    else inputs.set(path, bytes);
    return bytes;
  };
  const read = ref => {
    const bytes = snapshot(ref.path);
    need(bidiHash(bytes) === ref.sha256, 'changed retained review input ' + ref.path);
    if (ref.bytes !== undefined) need(bytes.length === ref.bytes, 'changed retained review input size');
    return bytes;
  };
  const committed = (commit, ref) => {
    const bytes = bidiGit('show', commit + ':' + ref.path);
    need(bidiHash(bytes) === ref.sha256 && (ref.bytes === undefined || bytes.length === ref.bytes),
      'changed committed retained review input ' + ref.path);
    return bytes;
  };
  const packet = JSON.parse(read({
    path: 'compatibility/rc/main-frozen-form-field-a11y-evidence-v1.json',
    sha256: '9bd3716d355ce22c05e143a0b05e188ed0d008f6b248b96407d8ff6b1eea76b2', bytes: 16803,
  }));
  need(packet.schema_version === 1 && packet.line === 'main' && packet.source_only
    && packet.g11_claim === 'not-passed' && packet.archive_bytes_as_comparison_only
    && packet.role === 'main-frozen-form-field-and-a11y-review-evidence-continuation', 'wrong retained review scope');
  const rows = packet.rows.filter(row => row.scope === scope);
  const paths = new Set(rows.flatMap(row => row.archived_evidence));
  const isA11y = scope === 'a11y';
  need(packet.rows.length === 24 && packet.transitions.length === 6
    && rows.length === (isA11y ? 4 : 20) && paths.size === (isA11y ? 4 : 2), 'changed retained evidence population');
  const motion = isA11y ? {
    formField: JSON.parse(read({path: 'compatibility/rc/historical-repair-a11y-caller-current-source-v3.json',
      sha256: 'd3d82a9c974b2760084c2e1ae51b0332dd28ee4a4153d9723ce013d962fe2a5f', bytes: 3277})),
    dialog: {path: 'compatibility/rc/a11y-caller-current-source-review-main-v4.json',
      sha256: 'a617817831251d985c13ef81ac95a86fb388e979094b365f90e6f39c51eb476e', bytes: 285546},
    review: {path: 'compatibility/rc/a11y-caller-current-source-review-main-v5.json',
      sha256: 'ce10bf276bc1732d5e473693ae16bad34f50b01091141c99327a50417ddd80f4', bytes: 285546},
    source: {path: 'compatibility/rc/a11y-caller-current-source-continuation-main-v5.json',
      sha256: 'c638899b112ab4d2da5756ca87f8383671ce00e9377ad41fee3c3fd1131c2beb', bytes: 1686},
    dialogCommits: new Map([
      ['scripts/a11y-caller-contracts.mjs', '3c2c33aec3a0bbdb80f876135f68e5db286786b4'],
      ['scripts/a11y-caller-type-evidence.mjs', '6a0a40af6fd1844ab3fa68e54602af6d2d9088f9'],
      ['scripts/a11y-caller-reviews.mjs', 'a8a636f152f36f9263a5dc05f1cdfaef5f1de2f6'],
      ['scripts/a11y-caller-runtime-evidence.mjs', 'a8a636f152f36f9263a5dc05f1cdfaef5f1de2f6'],
    ]),
  } : null;
  const producerRefs = ref => new Map(JSON.parse(read(ref)).reviews[0].independent_evidence
    .filter(item => paths.has(item.path)).map(item => [item.path, item]));
  const dialogRefs = motion && producerRefs(motion.dialog);
  const motionRefs = motion && producerRefs(motion.review);
  const motionCommits = new Set();
  const archived = new Map();
  for (const {path, base, commits, before, after} of packet.transitions) {
    if (!paths.has(path)) continue;
    need(path === before.path && path === after.path && !archived.has(path) && commits.length > 0,
      'invalid retained proof transition');
    bidiGit('merge-base', '--is-ancestor', base, 'HEAD');
    const history = bidiGit('log', '--format=%H', '--reverse', base + '..HEAD', '--', path).toString().trim().split('\n');
    const previous = committed(base, before);
    const retained = committed(commits.at(-1), after);
    if (motion) {
      const step = motion.formField.steps.find(item => item.before.path === path);
      const dialogCommit = motion.dialogCommits.get(path);
      const nextCommit = history.at(-1);
      const priorHistory = [...commits, motion.formField.commit, dialogCommit];
      need(history.length === priorHistory.length + 1 && isDeepStrictEqual(history.slice(0, -1), priorHistory),
        'changed a11y retained proof history ' + path);
      need(isDeepStrictEqual(after, step?.before) && step.after.path === path, 'changed Form Field producer predecessor');
      need(retained.equals(committed(motion.formField.parent, step.before)), 'changed Form Field producer base');
      committed(motion.formField.commit, step.after);
      committed(dialogCommit, dialogRefs.get(path));
      const current = motionRefs.get(path);
      need(read(current).equals(committed(nextCommit, current)), 'changed current a11y review producer');
      motionCommits.add(nextCommit);
    } else {
      need(isDeepStrictEqual(history, commits), 'changed retained proof history ' + path);
      need(read(after).equals(retained), 'changed current review producer');
    }
    archived.set(path, {ref: before, bytes: previous});
  }
  need(archived.size === paths.size, 'changed retained producer population');
  const legacyAnimations = 'projects/ngx-material-legacy/legacy-core/internal/legacy-animations.ts';
  let a11y;
  if (motion) {
    need(motionCommits.size === 1 && dialogRefs.size === paths.size && motionRefs.size === paths.size,
      'changed a11y motion producer population');
    read(packet.a11y_review);
    a11y = inspectA11yCallerReview({root: bidiOwnerRoot, read: snapshot});
    need(a11y.review_ref.sha256 === motion.review.sha256
      && a11y.review_ref.path === motion.review.path, 'changed current accessibility validation');
    const source = JSON.parse(read(motion.source));
    const {before, after} = source.transitions.find(step => step.before.path === legacyAnimations);
    const dialogEpoch = JSON.parse(read(motion.dialog)).current_source_epoch;
    const motionBytes = committed(dialogEpoch, before);
    need(read(after).equals(committed(source.source_commit, after)), 'changed current tooltip motion evidence');
    archived.set(legacyAnimations, {ref: before, bytes: motionBytes});
  }
  const scopes = new Map();
  for (const {key, original_review: ref, archived_evidence: evidencePaths} of rows) {
    const id = JSON.stringify(key);
    need(!scopes.has(id) && new Set(evidencePaths).size === evidencePaths.length, 'duplicate retained review identity');
    const original = JSON.parse(read(ref)).reviews.filter(row => bidiKey(row) === id);
    need(original.length === 1, 'changed retained review identity');
    const row = original[0];
    if (isA11y) {
      const current = a11y.reviews.filter(item => bidiKey(item) === id);
      need(current.length === 1 && current[0].conclusion === row.conclusion
        && current[0].candidate_source_sha256 === row.candidate_source_sha256, 'changed accessibility judgment');
      for (const evidence of current[0].independent_evidence) read(evidence);
    } else {
      need(scope === 'form-field' && row.file === 'legacy-form-field/form-field.ts', 'wrong Form Field review scope');
    }
    // Only the historical Tooltip AriaDescriber receipt cited this motion helper.
    const retainedPaths = isA11y && row.file === 'legacy-tooltip/tooltip.ts' && row.symbol === 'AriaDescriber'
      ? [...evidencePaths, legacyAnimations] : evidencePaths;
    for (const path of retainedPaths) {
      need(row.independent_evidence.some(item => item.path === path && item.sha256 === archived.get(path)?.ref.sha256),
        'changed retained independent evidence reference');
    }
    scopes.set(id, {ref, evidencePaths: retainedPaths});
  }
  need(scopes.size === rows.length, 'changed retained evidence population');
  const comparison = (row, ref, evidence) => {
    const scope = scopes.get(bidiKey(row));
    if (!scope || scope.ref.path !== ref.path || scope.ref.sha256 !== ref.sha256 || !scope.evidencePaths.includes(evidence.path)) {
      return undefined;
    }
    const image = archived.get(evidence.path);
    return image.ref.sha256 === evidence.sha256 ? Buffer.from(image.bytes) : undefined;
  };
  const assertCurrent = () => {
    for (const [path, bytes] of inputs) need(physicalMember(path).equals(bytes), 'late retained proof change ' + path);
  };
  assertCurrent();
  return {comparison, assertCurrent};
}

function qualifyBidiProductEpoch() {
  const packet=physicalMember(bidiEpochPath),reviewBytes=physicalMember(bidiEpochReviewPath);
  need(bidiHash(packet)===bidiEpochHash&&bidiHash(reviewBytes)===bidiEpochReviewHash,'Bidi epoch DATA changed');
  const expected=JSON.parse(packet),review=JSON.parse(reviewBytes),actual=inspectBidiEpoch({target:bidiEpochCommit,requireHead:false});
  need(isDeepStrictEqual(actual,expected),'Bidi current product epoch changed');
  need(expected.current_source===bidiEpochCommit&&expected.old_source==='7e9ecb0a8fe31d44c1f37b8a509fc58c6ab705ad','Bidi epoch source identity');
  need(review.schema_version===1&&review.line==='main'&&review.status==='reviewed'&&review.source_base===expected.old_source&&review.source_commit===bidiEpochCommit&&review.identity_census_sha256===bidiEpochHash,'Bidi source review identity');
  const changes=expected.transitions.flatMap(row=>row.history.map(step=>({path:row.path,...step})));
  need(changes.length===32&&review.transitions.length===changes.length,'Bidi transition population');
  for(let i=0;i<changes.length;i++){
    const x=changes[i],r=review.transitions[i];
    need(r.path===x.path&&r.commit===x.commit&&r.parent===x.parent&&isDeepStrictEqual(r.before,x.before)&&isDeepStrictEqual(r.after,x.after),'Bidi review transition differs');
    need(bidiHash(bidiGit('diff','--no-ext-diff','--full-index',r.parent,r.commit,'--',r.path))===r.diff_sha256,'Bidi source diff changed');
  }
  need(bidiHash(physicalMember(bidiEpochPath))===bidiEpochHash&&bidiHash(physicalMember(bidiEpochReviewPath))===bidiEpochReviewHash,'late Bidi epoch DATA change');
  return expected;
}
function qualifyBidiPhysical(epoch) {
  need(typeof bidiSuccessorReview==='string' && /^[0-9a-f]{64}$/.test(bidiSuccessorHash || ''),'pending source review');
  need(realpathSync(bidiOwnerRoot)===bidiOwnerRoot,'root path is linked');
  const rootStat=lstatSync(bidiOwnerRoot), pinned=physicalMember(bidiPins);
  need(bidiHash(pinned)==='fc4f859358f0d2de44677ef377ddfed9b79e1d2a6557582b1ade7aa8b51b87ef','pins drift');
  const pinBody=JSON.parse(pinned),pins=pinBody.graph_and_evidence;
  const seedBytes=physicalMember(bidiSeed);need(bidiHash(seedBytes)==='3e059e3d9ba423b9f666fcf3ec960945cb43555750eb5fa3025a503d3cd8795b','seed drift');
  const uses=JSON.parse(seedBytes).symbol_uses.filter(r=>r.module==='@angular/cdk/bidi'&&r.symbol==='BidiModule');
  need(uses.length===25&&new Set(uses.map(bidiKey)).size===25,'Bidi population');
  const retired=uses.filter(r=>!bidiRetained.has(r.file));need(retired.length===23,'retired population');
  const review=physicalMember(bidiPriorReview);need(bidiHash(review)==='63b2265f6296d54dec0d8f7d76aedece8821348682a46e86158acdce9fe297fc','prior review');
  const prior=JSON.parse(review);need(prior.line==='main'&&prior.status==='reviewed'&&prior.reviews.length===25,'prior review scope');
  const successorBytes=physicalMember(bidiSuccessorReview);need(bidiHash(successorBytes)===bidiSuccessorHash,'successor drift');
  const successor=JSON.parse(successorBytes);need(successor.line==='main'&&successor.status==='reviewed'&&successor.schema_version===1&&successor.reviews.length===23,'successor scope');
  const reviewed=JSON.parse(physicalMember('compatibility/rc/qualification/frozen-public-bidi-source-v2/reviewed-per-use.json'));need(reviewed.status==='reviewed-finite-source-dispositions'&&reviewed.line==='main'&&reviewed.reviews.length===25,'independent per-use packet');
  need(new Set(successor.reviews.map(bidiKey)).size===23,'duplicate successor key');
  for(const row of successor.reviews) {
    need(Array.isArray(row.independent_evidence)&&row.independent_evidence.length>0,'missing successor evidence');
    for(const ref of row.independent_evidence) need(ref&&pins[ref.path]===ref.sha256,'unpinned successor evidence');
  }
  const pkg=JSON.parse(physicalMember('projects/ngx-material-legacy/package.json'));
  need(/^22\./.test(pkg.version)&&['@angular/core','@angular/cdk','@angular/material'].every(x=>pkg.peerDependencies[x]==='^22.1.7'),'peer line');
  // All paths and hashes are fixed in module-pinned data, never supplied by the roster.
  const wrapperBefore = bidiWrapperPredecessors();
  const routing=mainTooltipRoutingSource(bidiOwnerRoot),tooltip=routing?.transitions[0];
  const successors=new Map([...(tooltip?[tooltip]:[]),...bidiProductSuccessors()].map(row=>[row.path,row]));
  for (const [path,sha] of Object.entries(pins)) {
    if (Object.hasOwn(pinBody.product_ts_snapshot,path)) {
      need(epoch.old_snapshot[path]===sha,'historic evidence drift '+path);
      let expectedCurrent=epoch.current_snapshot[path];
      const successor=successors.get(path);
      if (successor) {
        need(expectedCurrent===successor.before.sha256,'unexpected product epoch predecessor '+path);
        expectedCurrent=successor.after.sha256;
      }
      need(bidiHash(physicalMember(path))===expectedCurrent,'current product evidence drift '+path);
    } else need(bidiHash(wrapperBefore.get(path) ?? physicalMember(path))===sha,'physical evidence drift '+path);
  }
  routing?.assertCurrent();
  const capsule=JSON.parse(physicalMember('compatibility/rc/material-public-subjects.json'));
  const main=capsule.subjects.find(s=>s.line==='main');need(main&&['@angular/core','@angular/cdk','@angular/material'].every(n=>main.packages.some(p=>p.name===n&&p.version==='22.1.7'&&p.archive_sri_verified===true)),'peer capsule');
  need(pinBody.peer_declarations.length===2,'peer declaration population');
  for(const decl of pinBody.peer_declarations) {const matches=main.members.filter(m=>m.package==='@angular/cdk'&&m.module_path===decl.module_path);need(matches.length===1&&JSON.stringify(matches[0])===JSON.stringify(decl),'peer declaration manifest');need(bidiHash(gunzipSync(physicalMember(decl.path)))===decl.sha256,'peer declaration bytes');}
  bidiGit('merge-base','--is-ancestor',bidiBase,'HEAD');
  bidiGit('merge-base','--is-ancestor',bidiBarrelBase,'HEAD');
  const checkGit=(commit,path,sha)=>need(bidiHash(bidiGit('show',commit+':'+path))===sha,'Git preimage '+path);
  checkGit(bidiBase,'tests/bidi_module_public_probe.mjs','3a4be9e93c62aa560fd297d0e81159fe587f877b8a12cc6e9eaafd1b1c73d9d1');
  checkGit(bidiBase,'tests/test_bidi_module_public.py','7e7ac772408fb0826a5da28b0d3ff2d73cc8132a40bb65b00b034e3c35caa936');
  need(pinBody.historic_graph.length===44,'historic graph population');
  for(const prior of pinBody.historic_graph) checkGit(prior.commit,prior.path,prior.sha256);
  const graph=Object.keys(pins).filter(p=>p.startsWith('projects/ngx-material-legacy/')&&(/\/public-api\.ts$/.test(p)||/\/[^/]*-module\.ts$/.test(p)));
  need(graph.length===46,'graph population');
  const productCommit='7e9ecb0a8fe31d44c1f37b8a509fc58c6ab705ad';
  need(pinBody.product_ts_source_commit===productCommit,'product TS epoch');
  bidiGit('merge-base','--is-ancestor',productCommit,'HEAD');
  // The fresh epoch inspector reconstructs every historical Git blob, the
  // physical current tree and all original Bidi/core censuses. Keep each old
  // comparison exact while using current bytes only for the f9 afterimage.
  need(isDeepStrictEqual(epoch.old_snapshot,pinBody.product_ts_snapshot),'historical TS snapshot changed');
  need(isDeepStrictEqual(epoch.old_census.graph,pinBody.graph_census),'graph census');
  need(isDeepStrictEqual(epoch.old_census.bidi,pinBody.bidi_import_census),'bidi import census');
  need(isDeepStrictEqual(epoch.old_census.core,pinBody.core_import_census),'core import census');
  // Fixed graph afterimages are backed by the historical successor and surface reviews in pins.
  for(const row of uses) {
    const old=prior.reviews.filter(r=>bidiKey(r)===bidiKey(row));need(old.length===1,'old key');
    const individually=reviewed.reviews.filter(r=>bidiKey(r)===bidiKey(row));need(individually.length===1,'independent key');
    const oldEvidence=old[0].independent_evidence;
    need(Array.isArray(oldEvidence)&&oldEvidence.length===8&&new Set(oldEvidence.map(x=>x.path)).size===8,'prior evidence population');
    for(const ref of oldEvidence) {
      if(ref.path==='tests/bidi_module_public_probe.mjs') need(ref.sha256==='3a4be9e93c62aa560fd297d0e81159fe587f877b8a12cc6e9eaafd1b1c73d9d1','old probe pin');
      else if(ref.path==='tests/test_bidi_module_public.py') need(ref.sha256==='7e7ac772408fb0826a5da28b0d3ff2d73cc8132a40bb65b00b034e3c35caa936','old test pin');
      else need(pins[ref.path]===ref.sha256,'prior evidence drift');
    }
    const path='projects/ngx-material-legacy/'+row.file;checkGit(bidiBase,path,old[0].candidate_source_sha256);
    if(bidiRetained.has(row.file)) need(bidiHash(physicalMember(path))===old[0].candidate_source_sha256,'retained source drift');
    else {need(physicalMember(path,true)===null,'retired file restored'); const matching=successor.reviews.filter(r=>bidiKey(r)===bidiKey(row));need(matching.length===1&&matching[0].conclusion==='removed-use'&&matching[0].candidate_source_sha256===old[0].candidate_source_sha256,'successor key');for(const field of ['file','module','symbol','conclusion','reviewer','decision'])need(matching[0][field]===individually[0][field],'unreviewed successor decision');need(individually[0].historical_source.sha256===old[0].candidate_source_sha256,'reviewed source mismatch');}
  }
  const roster=JSON.parse(physicalMember(bidiRoster));const selected=roster.symbol_uses.filter(r=>r.module==='@angular/cdk/bidi'&&r.symbol==='BidiModule');
  need(selected.length===25&&new Set(selected.map(bidiKey)).size===25&&uses.every(u=>selected.some(r=>bidiKey(r)===bidiKey(u))),'roster population');
  for(const row of uses) {const r=selected.find(x=>bidiKey(x)===bidiKey(row)),priorRow=reviewed.reviews.find(x=>bidiKey(x)===bidiKey(row)).prior_row;if(!bidiRetained.has(row.file)){need(r.source_review?.path===bidiSuccessorReview&&r.source_review?.sha256===bidiSuccessorHash,'not successor-bound');need(isDeepStrictEqual({...r,source_review:priorRow.source_review},priorRow),'other retired row metadata changed');}}
  need(lstatSync(bidiOwnerRoot).ino===rootStat.ino&&lstatSync(bidiOwnerRoot).dev===rootStat.dev&&realpathSync(bidiOwnerRoot)===bidiOwnerRoot,'root changed');
  return retired.map(bidiKey);
}
function qualifyNgmodulePhysical() {
  const seedBytes=physicalMember(bidiSeed),roster=JSON.parse(physicalMember(bidiRoster));
  need(bidiHash(seedBytes)==='3e059e3d9ba423b9f666fcf3ec960945cb43555750eb5fa3025a503d3cd8795b','NgModule seed changed');const seed=JSON.parse(seedBytes),oldRoster=JSON.parse(bidiGit('show',bidiEpochCommit+':'+bidiRoster));
  const bytes=physicalMember(ngRetiredPath);need(bidiHash(bytes)===ngRetiredHash,'NgModule retirement review changed');
  const packet=JSON.parse(bytes),priorPath='compatibility/f10/authored-use-reviews/historical-menu-requalified-class-decorator-boundaries.json';
  need(packet.schema_version===1&&packet.line==='main'&&packet.status==='reviewed'&&packet.verified_source_commit===bidiEpochCommit&&packet.reviews.length===23,'NgModule retirement review scope');
  const priorBytes=physicalMember(priorPath);need(bidiHash(priorBytes)==='0a140a0de168616e715702d043102d0de51c0f8540857b8200ee8047a1abfb0b','NgModule prior review changed');const prior=JSON.parse(priorBytes);
  const retiredFiles=seed.symbol_uses.filter(r=>r.module==='@angular/cdk/bidi'&&r.symbol==='BidiModule'&&!bidiRetained.has(r.file)).map(r=>r.file).sort();
  const uses=seed.symbol_uses.filter(r=>r.module==='@angular/core'&&r.symbol==='NgModule'&&retiredFiles.includes(r.file));
  need(uses.length===23&&new Set(uses.map(bidiKey)).size===23&&new Set(packet.reviews.map(bidiKey)).size===23,'NgModule key population');
  need(isDeepStrictEqual(uses.map(r=>r.file).sort(),retiredFiles),'NgModule and Bidi retired file population differs');
  const retiredPaths = retiredFiles.map(file => 'projects/ngx-material-legacy/' + file);
  const removalParent = '9dba1e02b4ed9bc94ed94a3e5010e15e8e926fef';
  need(bidiGit('rev-list', '--parents', '-n', '1', commonDeletion).toString().trim()
    === `${commonDeletion} ${removalParent}`, 'NgModule deletion parent');
  // Each file exists at the deletion parent and is absent at the later epoch.
  // A single scoped history check rejects any additional change to those files.
  need(bidiGit('log', '--format=%H', bidiBase + '..' + bidiEpochCommit, '--', ...retiredPaths)
    .toString().trim() === commonDeletion, 'NgModule source history changed');
  need(bidiGit('ls-tree', '-z', bidiEpochCommit, '--', ...retiredPaths).length === 0,
    'NgModule retired path returned in Git');
  const expectedBytes=Buffer.byteLength(bytes),committedRefs=new Map();
  for(const use of uses){
    const path='projects/ngx-material-legacy/'+use.file,match=packet.reviews.filter(r=>bidiKey(r)===bidiKey(use));need(match.length===1,'NgModule review key');const r=match[0];
    need(r.conclusion==='removed-use'&&r.candidate_source_sha256==='a36d4381d828eccbf40815dcac053048a054b3fa6ce90f6fb41b58b04183c8ee','NgModule old source identity');
    need(r.removal_commit===commonDeletion&&r.historic_source.commit===bidiBase&&r.removal_parent.commit===removalParent,'NgModule historical cut');
    for(const cut of [bidiBase,r.removal_parent.commit])need(bidiHash(bidiGit('show',cut+':'+path))===r.candidate_source_sha256,'NgModule historical source changed');
    need(physicalMember(path,true)===null,'NgModule retired path returned');
    const old=prior.reviews.filter(x=>bidiKey(x)===bidiKey(use));need(old.length===1&&isDeepStrictEqual(r.prior_complete_case,old[0]),'NgModule previous review changed');
    need(r.prior_review.path===priorPath&&r.prior_review.sha256===bidiHash(priorBytes),'NgModule previous review binding');
    need(Array.isArray(r.independent_evidence)&&r.independent_evidence.length>=5,'NgModule evidence missing');
    for(const ref of r.independent_evidence){need(ref&&typeof ref.path==='string'&&/^[0-9a-f]{64}$/.test(ref.sha256||''),'NgModule evidence identity');const current=physicalMember(ref.path);need(bidiHash(current)===ref.sha256,'NgModule evidence changed '+ref.path);if(!committedRefs.has(ref.path))committedRefs.set(ref.path,bidiHash(bidiGit('show',bidiEpochCommit+':'+ref.path)));need(committedRefs.get(ref.path)===ref.sha256,'NgModule committed evidence changed '+ref.path);}
    const now=roster.symbol_uses.filter(x=>bidiKey(x)===bidiKey(use));need(now.length===1,'NgModule roster key');
    const before=r.prior_roster_row,oldRows=oldRoster.symbol_uses.filter(x=>bidiKey(x)===bidiKey(use));need(oldRows.length===1&&isDeepStrictEqual(before,oldRows[0]),'NgModule committed prior roster changed');const history=before.source_review_history||[];
    need(isDeepStrictEqual(now[0].source_review,{path:ngRetiredPath,sha256:ngRetiredHash,bytes:expectedBytes}),'NgModule review route');
    const {source_review:_old,source_review_history:_oldHistory,...oldRest}=before,{source_review:_new,source_review_history:newHistory,...newRest}=now[0];
    need(isDeepStrictEqual(oldRest,newRest)&&Array.isArray(newHistory)&&newHistory.length===history.length+1&&isDeepStrictEqual(newHistory.slice(0,-1),history)&&isDeepStrictEqual(newHistory.at(-1).prior_source_review,before.source_review),'NgModule roster history changed');
  }
  need(bidiHash(physicalMember(ngRetiredPath))===ngRetiredHash,'late NgModule review change');
  return uses.map(bidiKey);
}
/** Production-only physical frozen roster entry point. No external owner inputs. */
export function authoredUseReviewEvidencePhysical() {
  if(bidiPhysicalActive) {bidiPhysicalReentered=true;throw Error('reentrant physical Bidi evidence');}
  bidiPhysicalActive=true;
  bidiPhysicalReentered=false;
  try {
    need(realpathSync(bidiOwnerRoot)===bidiOwnerRoot,'linked physical owner root');
    const anchor=lstatSync(bidiOwnerRoot);
    const rosterBytes=physicalMember(bidiRoster),seedBytes=physicalMember(bidiSeed);
    const roster=JSON.parse(rosterBytes),seed=JSON.parse(seedBytes);
    if(bidiHash(seedBytes)!=='3e059e3d9ba423b9f666fcf3ec960945cb43555750eb5fa3025a503d3cd8795b') throw Error('frozen seed drift');
    const read=p=>physicalMember(p,true);
    const retiredFiles=new Set(seed.symbol_uses.filter(r=>r.module==='@angular/cdk/bidi'&&r.symbol==='BidiModule'&&!bidiRetained.has(r.file)).map(r=>r.file));
    const protectedKeys=new Set(seed.symbol_uses.filter(r=>retiredFiles.has(r.file)&&((r.module==='@angular/cdk/bidi'&&r.symbol==='BidiModule')||(r.module==='@angular/core'&&r.symbol==='NgModule'))).map(bidiKey));
    need(protectedKeys.size===46,'physical retired key population');
    const guard=(row,review,ref,source)=>!protectedKeys.has(bidiKey(row))||source===null;
    let motion;
    try { motion=motionUseSuccessors(rosterBytes); } catch { /* Only unmodified evidence may qualify. */ }
    let tabsEvidence;
    try {tabsEvidence=tabsSevenHistoricalEvidence();} catch { /* Keep unproved Tabs rows insufficient. */ }
    const retainedEvidence = new Map();
    for (const scope of ['form-field', 'a11y']) {
      try { retainedEvidence.set(scope,retainedHistoricalEvidence(scope)); } catch { /* Keep unproved rows insufficient. */ }
    }
    const historical=(row,ref,evidence)=>motion?.comparison(row,ref,evidence)
      ?? tabsEvidence?.comparison(row,ref,evidence)
      ?? retainedEvidence.get(row.module === '@angular/cdk/a11y' ? 'a11y' : 'form-field')?.comparison(row,ref,evidence);
    const ordinary=()=>evaluateAuthoredUseReview(roster,'main',read,bidiHash,null,guard,historical);
    let bidiKeys=null,ngKeys=null;
    let epoch;
    try { epoch = qualifyBidiProductEpoch(); } catch { /* Keep both retirements insufficient. */ }
    let bidiHistoricalEvidence;
    if (epoch) {
      try {
        const keys = qualifyBidiPhysical(epoch);
        bidiHistoricalEvidence = bidiWrapperPredecessors();
        bidiKeys = keys;
      } catch { /* Keep unproved Bidi rows insufficient. */ }
      try {ngKeys=qualifyNgmodulePhysical();} catch { /* Keep unproved NgModule rows insufficient. */ }
    }
    const evaluate = () => {
      const bidiSet = new Set(bidiKeys || []);
      const ngSet = new Set(ngKeys || []);
      const retiredBidi = (row, ref) => bidiSet.has(bidiKey(row))
        && ref.path === bidiSuccessorReview && ref.sha256 === bidiSuccessorHash;
      const retiredNgModule = (row, ref) => ngSet.has(bidiKey(row))
        && ref.path === ngRetiredPath && ref.sha256 === ngRetiredHash;
      return evaluateAuthoredUseReview(roster, 'main', read, bidiHash,
        (row, review, ref, source) => source === null
          ? review.conclusion === 'removed-use' && (retiredBidi(row, ref) || retiredNgModule(row, ref))
          : motion?.source(row,review,ref,source),
        guard,
        (row, ref, evidence) => retiredBidi(row, ref)
          ? bidiHistoricalEvidence.get(evidence.path) : historical(row,ref,evidence));
    };
    // Share the immutable product comparison across the two independently
    // checked retirement sets. Rebuild it from Git and disk after consumption.
    const assertEpochCurrent = () => {
      if (bidiKeys || ngKeys) {
        need(isDeepStrictEqual(epoch, qualifyBidiProductEpoch()), 'physical epoch changed during checks');
      }
    };
    let evidence=evaluate(),lost=false;
    if(bidiKeys)try{need(isDeepStrictEqual(qualifyBidiPhysical(epoch),bidiKeys),'changed final Bidi population');}catch{bidiKeys=null;lost=true;}
    if(ngKeys)try{need(isDeepStrictEqual(qualifyNgmodulePhysical(),ngKeys),'changed final NgModule population');}catch{ngKeys=null;lost=true;}
    try { assertEpochCurrent(); } catch { bidiKeys=null;ngKeys=null;lost=true; }
    if(lost){
      evidence=evaluate();
      try{if(bidiKeys)need(isDeepStrictEqual(qualifyBidiPhysical(epoch),bidiKeys),'changed recovery Bidi population');if(ngKeys)need(isDeepStrictEqual(qualifyNgmodulePhysical(),ngKeys),'changed recovery NgModule population');assertEpochCurrent();}
      catch{bidiKeys=null;ngKeys=null;evidence=ordinary();}
    }
    try { tabsEvidence?.assertCurrent(); } catch { tabsEvidence=null;evidence=evaluate(); }
    let lostRetainedEvidence = false;
    for (const [scope, retained] of retainedEvidence) {
      try { retained.assertCurrent(); } catch { retainedEvidence.delete(scope);lostRetainedEvidence=true; }
    }
    try { motion?.assertCurrent(); } catch { motion=null;lostRetainedEvidence=true; }
    if (lostRetainedEvidence) evidence=evaluate();
    need(realpathSync(bidiOwnerRoot)===bidiOwnerRoot&&lstatSync(bidiOwnerRoot).dev===anchor.dev&&lstatSync(bidiOwnerRoot).ino===anchor.ino,'physical owner root changed');
    need(bidiHash(physicalMember(bidiRoster))===bidiHash(rosterBytes),'roster changed during read');
    need(bidiHash(physicalMember(bidiSeed))===bidiHash(seedBytes),'seed changed during read');
    need(!bidiPhysicalReentered,'reentered physical Bidi evidence transaction');
    return {status:roster.status||'missing',sha256:bidiHash(rosterBytes),inventory:authoredUseInventory(seed.symbol_uses,roster),review_evidence:evidence};
  } finally {bidiPhysicalActive=false;bidiPhysicalReentered=false;}
}
