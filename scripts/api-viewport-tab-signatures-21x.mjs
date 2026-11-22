/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import {prepareExactSignatureFixture, readSignatureEvidence} from './api-exact-signature-fixture.mjs';

const evidenceUrl = new URL('../compatibility/rc/api/viewport-tab-signatures-21x.json', import.meta.url);
const digest = '1fcb0fc5fc1d0fb3377e797f5bd5eb290181e1f4bce8b38e11c9261adc03b242';
const unchanged = (_symbol, _file, signature) => signature;
const tabBodyPosition = 'legacy-tabs/primary/MatLegacyTabBodyPositionState';
const tabBodyBase = 'legacy-tabs/primary/_MatLegacyTabBodyBase';

export function prepareViewportTabSignatures(surface, declarations, context) {
  if (!context?.tarball) return unchanged;
  let qualify;
  try {
    qualify = prepareExactSignatureFixture(surface, declarations, context, {
      evidence: readSignatureEvidence(evidenceUrl, digest), digest,
      fixtureName: '__legacy_viewport_signature_consumer__.ts', count: 8,
    });
  } catch {
    return unchanged;
  }
  if (!qualify) return unchanged;
  return (symbol, file, signature) => {
    const result = qualify(symbol, file, signature);
    if (!result) return signature;
    const {differences, proof, settled} = result;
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
}
