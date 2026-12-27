/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {MOTION_API_ARCHIVE_SHA} from './api-pseudo-checkbox-motion-image.mjs';

// These images only apply to the exact archive whose complete predecessor is
// reconstructed in lifecyclePredecessor. They never replace declaration checks.
const images = {
  'form-field': {
    'bundle': '17cc87bef631b00c0b78164486e88724b6e88f626160f33b0a60c6d1b1aa58f9',
    'sourceMap': '3b467f7d0e4a49190298affb811e740c2dd1c630326c955ea43d739a60cbde07',
    'source': 'baf35eff18c74ab8e66b5ee19ef446394b24093d248db5888d042e8ce4dc6687',
    'before': '27aa373c991cf4391e63d19eef460d633864c4dca58f9192f85b34fbdfb5f2ce'
  },
  'tabs': {
    'bundle': '66ad165f76f6eb7b28c6938f82d827ad0690472dd44a8a6da33344e3a1d095a4',
    'sourceMap': '35895d50d4f608bbcbf53f3cfae02d24471c866c8c1524279e1992c00c9e844e',
    'source': 'c570b1c2040d83cc6dce69512be0119bf49bc0150dba2bfe33376dca668927c0',
    'before': '15d4c2d2daa1aafce8f6b263f9e2423742c3221af56954c829eea1ed693ea926'
  },
  'menu': {
    'bundle': '7f0b6d0e04f12663ff0809bb20f6ebcd920d8b47c04cb7e828e42b9895aa5a70',
    'sourceMap': '71c2b8d511043aea4b91a07bd56ea4d2b24a32ee2a9cd4e4f3eb275be2f1f62c',
    'source': 'e01a5ddacdeb3f2b5f3de1cd16d8e4853bf9ab568990cf598e5b2b8e3f7a2da2',
    'before': 'c0de05010295b38649dec59fa3c54b9aa6dc4c88f20d18ea78053e0f7e102a47'
  },
  'autocomplete': {
    'bundle': 'f41f6e9bd4b0676a4dfd1cb533d2d1939e02d750c042d6434f36331c9a8c57da',
    'sourceMap': '9d0a962b05111127af639d2e5ddc42d5ca47be858cf7ce6c469226deb9fc40f9',
    'source': '03cfbd7d71f6caf2d06c5db6b574c07c95e03f7f6b9e94274e269134ac7640e2',
    'before': '444f4817504fa96c727631c2d6c815949b44e99328fa195d37ccdd59dace0dd3'
  }
};
for (const image of Object.values(images)) Object.freeze(image);

export function lifecycleImage(archiveSha, family) {
  return archiveSha === MOTION_API_ARCHIVE_SHA && Object.hasOwn(images, family)
    ? images[family] : undefined;
}

export function lifecycleTabs(context) {
  if (!context?.tarball) return undefined;
  return lifecycleImage(createHash('sha256').update(readFileSync(context.tarball)).digest('hex'), 'tabs');
}

export function headerOffsets(image) {
  // The entire paginated header class is byte-identical in the two images.
  const shift = image ? 1433 : 0;
  return {owner_start: 83687 + shift, owner_end: 109984 + shift,
    field_start: 83858 + shift, field_end: 83883 + shift};
}
