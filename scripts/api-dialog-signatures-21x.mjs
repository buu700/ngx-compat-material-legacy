/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import {prepareExactSignatureFixture, readSignatureEvidence} from './api-exact-signature-fixture.mjs';

const evidenceUrl = new URL('../compatibility/rc/api/dialog-api-21x.json', import.meta.url);
const digest = '216690c98a9895a1ca5b8d1c5e5256a2b85ffedc2932cdc54a76ca9008aa0a6f';
const unchanged = (_symbol, _file, signature) => signature;

export function readDialogApiEvidence() {
  return readSignatureEvidence(evidenceUrl, digest);
}

export function prepareDialogSignatures(surface, declarations, context) {
  if (!context?.tarball) return unchanged;
  let qualify;
  try {
    qualify = prepareExactSignatureFixture(surface, declarations, context, {
      evidence: readDialogApiEvidence(), digest, fixtureName: '__legacy_dialog_api_consumer__.ts', count: 2,
    });
  } catch {
    return unchanged;
  }
  if (!qualify) return unchanged;
  return (symbol, file, signature) => {
    const result = qualify(symbol, file, signature);
    if (!result) return signature;
    const {differences, proof, settled} = result;
    if (symbol.name === 'MatLegacyDialogConfig') {
      settled.push({...differences[0], status: 'intentional-legacy-difference', proof,
        rationale: 'The owned autofocus declaration preserves booleans, target selectors and omitted values in strict legacy clients.'});
    } else {
      const replace = (before, after, rationale) => settled.push({historical: before.historical,
        owned: after.owned, status: 'intentional-legacy-difference', proof, rationale});
      replace(differences[0], differences[4], 'The protected focus method still accepts its historical zero-argument call. Its optional callback is checked by a strict subclass consumer.');
      replace(differences[1], differences[5], 'The owned constructor accepts the historical public configuration. Strict declarations prove both configuration types assign to one another.');
      replace(differences[2], differences[6], 'Existing subclasses can still read the configuration with the public MatDialogConfig type.');
      settled.push({...differences[3], status: 'intentional-legacy-difference', proof,
        rationale: 'The protected cancellation method belongs to the owned pending-focus lifecycle and is accessible to a strict subclass.'});
    }
    return {...signature, blocking: [], rows: settled};
  };
}
