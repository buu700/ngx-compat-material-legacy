/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
// Expected CSS comes only from the original 16.2.14 invocation and the public M2 role map.
// All other declarations, selectors, whitespace, and ordering are retained byte for byte.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const originalPath = new URL('../fixtures/sass/material16-role-inputs.json', import.meta.url);
const originalHash = 'ab85ce2080224a5e2a7506f3a6cffd688ed47452ddeef3b291bdececfa4f13be';
const data = readFileSync(originalPath);
assert.equal(digest(data), originalHash);
const {material, original} = JSON.parse(data);
assert.equal(material, '16.2.14');
assert.equal(Object.keys(original).length, 78);
const variants = {
  "chips": [
    "color",
    "density",
    "typography",
    "theme"
  ],
  "dialog": [
    "color",
    "typography",
    "theme"
  ],
  "fab": [
    "color",
    "typography",
    "theme"
  ],
  "list": [
    "color",
    "density",
    "typography",
    "theme"
  ],
  "menu": [
    "color",
    "theme"
  ],
  "slider": [
    "color",
    "typography",
    "theme"
  ],
  "tabs": [
    "color",
    "density",
    "typography",
    "theme"
  ],
  "tooltip": [
    "color",
    "typography",
    "theme"
  ]
};
const geometry = {
  "chips": [
    [
      "container-shape-radius",
      "16px"
    ],
    [
      "disabled-container-opacity",
      "0.4"
    ],
    [
      "outline-width",
      "0"
    ],
    [
      "outline-color",
      "transparent"
    ],
    [
      "disabled-outline-color",
      "transparent"
    ],
    [
      "focus-outline-color",
      "transparent"
    ],
    [
      "flat-selected-outline-width",
      "0"
    ],
    [
      "trailing-action-opacity",
      "0.54"
    ],
    [
      "trailing-action-focus-opacity",
      "1"
    ],
    [
      "trailing-action-state-layer-color",
      "transparent"
    ],
    [
      "selected-trailing-action-state-layer-color",
      "transparent"
    ],
    [
      "trailing-action-hover-state-layer-opacity",
      "0"
    ],
    [
      "trailing-action-focus-state-layer-opacity",
      "0"
    ],
    [
      "with-avatar-avatar-shape-radius",
      "14px"
    ],
    [
      "with-avatar-avatar-size",
      "28px"
    ],
    [
      "with-avatar-disabled-avatar-opacity",
      "1"
    ],
    [
      "with-icon-icon-size",
      "18px"
    ],
    [
      "with-icon-disabled-icon-opacity",
      "1"
    ],
    [
      "with-trailing-icon-disabled-trailing-icon-opacity",
      "1"
    ]
  ],
  "dialog": [
    [
      "container-shape",
      "4px"
    ],
    [
      "container-elevation-shadow",
      "0 11px 15px -7px rgba(0, 0, 0, 0.2), 0 24px 38px 3px rgba(0, 0, 0, 0.14), 0 9px 46px 8px rgba(0, 0, 0, 0.12)"
    ],
    [
      "container-max-width",
      "80vw"
    ],
    [
      "container-small-max-width",
      "80vw"
    ],
    [
      "container-min-width",
      "0"
    ],
    [
      "actions-alignment",
      "start"
    ],
    [
      "actions-padding",
      "8px"
    ],
    [
      "content-padding",
      "20px 24px"
    ],
    [
      "with-actions-content-padding",
      "20px 24px"
    ],
    [
      "headline-padding",
      "0 24px 9px"
    ]
  ],
  "fab": [
    [
      "container-shape",
      "50%"
    ],
    [
      "small-container-shape",
      "50%"
    ],
    [
      "extended-container-shape",
      "24px"
    ],
    [
      "extended-container-height",
      "48px"
    ],
    [
      "container-elevation-shadow",
      "0 3px 5px -1px rgba(0, 0, 0, 0.2), 0 6px 10px 0 rgba(0, 0, 0, 0.14), 0 1px 18px 0 rgba(0, 0, 0, 0.12)"
    ],
    [
      "focus-container-elevation-shadow",
      "0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)"
    ],
    [
      "hover-container-elevation-shadow",
      "0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)"
    ],
    [
      "pressed-container-elevation-shadow",
      "0 7px 8px -4px rgba(0, 0, 0, 0.2), 0 12px 17px 2px rgba(0, 0, 0, 0.14), 0 5px 22px 4px rgba(0, 0, 0, 0.12)"
    ],
    [
      "small-container-elevation-shadow",
      "0 3px 5px -1px rgba(0, 0, 0, 0.2), 0 6px 10px 0 rgba(0, 0, 0, 0.14), 0 1px 18px 0 rgba(0, 0, 0, 0.12)"
    ],
    [
      "small-focus-container-elevation-shadow",
      "0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)"
    ],
    [
      "small-hover-container-elevation-shadow",
      "0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)"
    ],
    [
      "small-pressed-container-elevation-shadow",
      "0 7px 8px -4px rgba(0, 0, 0, 0.2), 0 12px 17px 2px rgba(0, 0, 0, 0.14), 0 5px 22px 4px rgba(0, 0, 0, 0.12)"
    ],
    [
      "extended-container-elevation-shadow",
      "0 3px 5px -1px rgba(0, 0, 0, 0.2), 0 6px 10px 0 rgba(0, 0, 0, 0.14), 0 1px 18px 0 rgba(0, 0, 0, 0.12)"
    ],
    [
      "extended-focus-container-elevation-shadow",
      "0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)"
    ],
    [
      "extended-hover-container-elevation-shadow",
      "0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)"
    ],
    [
      "extended-pressed-container-elevation-shadow",
      "0 7px 8px -4px rgba(0, 0, 0, 0.2), 0 12px 17px 2px rgba(0, 0, 0, 0.14), 0 5px 22px 4px rgba(0, 0, 0, 0.12)"
    ]
  ],
  "list": [
    [
      "active-indicator-color",
      "transparent"
    ],
    [
      "active-indicator-shape",
      "4px"
    ],
    [
      "list-item-container-shape",
      "0"
    ],
    [
      "list-item-container-color",
      "transparent"
    ],
    [
      "list-item-selected-container-color",
      "transparent"
    ],
    [
      "list-item-leading-avatar-shape",
      "50%"
    ],
    [
      "list-item-leading-avatar-color",
      "transparent"
    ],
    [
      "list-item-leading-avatar-size",
      "40px"
    ],
    [
      "list-item-leading-icon-size",
      "24px"
    ],
    [
      "list-item-leading-icon-start-space",
      "16px"
    ],
    [
      "list-item-leading-icon-end-space",
      "32px"
    ],
    [
      "list-item-trailing-icon-size",
      "24px"
    ],
    [
      "list-item-disabled-state-layer-color",
      "transparent"
    ],
    [
      "list-item-disabled-state-layer-opacity",
      "0"
    ],
    [
      "list-item-disabled-label-text-opacity",
      "0.38"
    ],
    [
      "list-item-disabled-leading-icon-opacity",
      "0.38"
    ],
    [
      "list-item-disabled-trailing-icon-opacity",
      "0.38"
    ]
  ],
  "menu": [
    [
      "item-leading-spacing",
      "16px"
    ],
    [
      "item-trailing-spacing",
      "16px"
    ],
    [
      "item-with-icon-leading-spacing",
      "16px"
    ],
    [
      "item-with-icon-trailing-spacing",
      "16px"
    ],
    [
      "item-spacing",
      "16px"
    ],
    [
      "divider-top-spacing",
      "0"
    ],
    [
      "divider-bottom-spacing",
      "0"
    ]
  ],
  "slider": [
    [
      "active-track-height",
      "6px"
    ],
    [
      "active-track-shape",
      "9999px"
    ],
    [
      "inactive-track-height",
      "4px"
    ],
    [
      "inactive-track-shape",
      "9999px"
    ],
    [
      "handle-height",
      "20px"
    ],
    [
      "handle-width",
      "20px"
    ],
    [
      "handle-shape",
      "50%"
    ],
    [
      "handle-elevation",
      "0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 3px 0 rgba(0, 0, 0, 0.12)"
    ],
    [
      "with-overlap-handle-outline-color",
      "#fff"
    ],
    [
      "with-overlap-handle-outline-width",
      "1px"
    ],
    [
      "with-tick-marks-container-shape",
      "50%"
    ],
    [
      "with-tick-marks-container-size",
      "2px"
    ],
    [
      "with-tick-marks-active-container-opacity",
      "0.6"
    ],
    [
      "with-tick-marks-inactive-container-opacity",
      "0.6"
    ],
    [
      "value-indicator-border-radius",
      "4px"
    ],
    [
      "value-indicator-caret-display",
      "block"
    ],
    [
      "value-indicator-container-transform",
      "translateX(-50%)"
    ],
    [
      "value-indicator-height",
      "32px"
    ],
    [
      "value-indicator-padding",
      "0 12px"
    ],
    [
      "value-indicator-text-transform",
      "none"
    ],
    [
      "value-indicator-transform-origin",
      "bottom"
    ],
    [
      "value-indicator-width",
      "auto"
    ]
  ],
  "tabs": [
    [
      "divider-color",
      "transparent"
    ],
    [
      "divider-height",
      "0"
    ]
  ],
  "tooltip": [
    [
      "container-shape",
      "4px"
    ],
    [
      "supporting-text-line-height",
      "16px"
    ]
  ]
};
const roles = (prefix, pairs) => pairs.map(([k, v]) => {
  assert.equal(typeof v, 'string');
  return '  --mat-' + prefix + '-' + k + ': ' + v + ';';
});
const split = text => text.split(' ');
const mappings = {
  list: [['mdc-list-', 'list'], ['mdc-radio-', 'radio'], ['mdc-checkbox-', 'checkbox']],
  slider: [['mdc-slider-', 'slider']],
  chips: [['mdc-chip-', 'chip']],
  dialog: [['mdc-dialog-', 'dialog']],
  fab: [['mdc-extended-fab-', 'fab-extended']],
  tabs: [['mat-tab-header-with-background-', 'tab'], ['mat-tab-header-', 'tab'],
         ['mdc-tab-indicator-', 'tab'], ['mdc-secondary-navigation-tab-', 'tab']],
  tooltip: [['mdc-plain-tooltip-', 'tooltip']],
  menu: [],
};
function currentRoles(family, properties) {
  if (family === 'chips' && properties.has('mdc-chip-elevated-container-color')) {
    const solid = properties.get('mdc-chip-elevated-container-color');
    const ink = properties.get('mdc-chip-label-text-color');
    const state = properties.get('mdc-chip-focus-state-layer-color');
    return roles('chip', [
      ...split('elevated-container-color elevated-disabled-container-color elevated-selected-container-color flat-disabled-selected-container-color').map(k => [k, solid]),
      ...split('label-text-color disabled-label-text-color selected-label-text-color with-icon-icon-color with-icon-disabled-icon-color with-icon-selected-icon-color with-trailing-icon-trailing-icon-color with-trailing-icon-disabled-trailing-icon-color selected-trailing-icon-color selected-disabled-trailing-icon-color').map(k => [k, ink]),
      ...split('focus-state-layer-color hover-state-layer-color selected-focus-state-layer-color selected-hover-state-layer-color').map(k => [k, state]),
      ['focus-state-layer-opacity', '0.12'], ['selected-focus-state-layer-opacity', '0.12'],
      ['hover-state-layer-opacity', '0.04'], ['selected-hover-state-layer-opacity', '0.04'],
    ]);
  }
  if (family === 'fab' && properties.has('mat-mdc-fab-color')) {
    const foreground = properties.get('mat-mdc-fab-color');
    const container = properties.get('mdc-fab-container-color');
    const rgb = new Map([
      ['#000', '0, 0, 0'], ['rgba(0, 0, 0, 0.38)', '0, 0, 0'],
      ['#fff', '255, 255, 255'], ['rgba(255, 255, 255, 0.5)', '255, 255, 255'],
    ]).get(foreground);
    assert.ok(rgb);
    return roles('fab', ['', 'small-'].flatMap(prefix => [
      [prefix + 'container-color', container], [prefix + 'foreground-color', foreground],
      [prefix + 'state-layer-color', foreground], [prefix + 'ripple-color', 'rgba(' + rgb + ', 0.1)'],
      [prefix + 'disabled-state-container-color', container],
      [prefix + 'disabled-state-foreground-color', foreground],
    ]));
  }
  const out = [];
  for (const [prefix, target] of mappings[family]) {
    const names = [...properties.keys()].filter(n => n.startsWith(prefix));
    if (target === 'radio') names.sort();
    for (const name of names) {
      const value = properties.get(name);
      properties.delete(name);
      // The public checkbox API has no matching pressed icon role.
      if (name !== 'mdc-checkbox-unselected-pressed-icon-color') {
        out.push(...roles(target, [[name.slice(prefix.length), value]]));
      }
    }
  }
  return out;
}
function compose(id, aggregateColor = false) {
  assert.ok(Object.hasOwn(original, id));
  const [kind, name] = id.split('/');
  const [family, dimension] = name.split('-');
  const out = [];
  if (dimension === 'theme' || aggregateColor || (family === 'tabs' && dimension === 'color')) {
    const prefix = {tabs:'tab',chips:'chip'}[family] || family;
    out.push(kind === 'mixin-css' ? '.sass-api-probe {' : '.sass-argument-probe {',
      ...roles(prefix, geometry[family]), '}');
  }
  let block = [];
  for (const line of original[id].split('\n')) {
    if (line !== '}') { block.push(line); continue; }
    const properties = new Map(block.flatMap(v => {
      const match = /^  --([a-z0-9-]+): (.+);$/.exec(v);
      return match ? [[match[1], match[2]]] : [];
    }));
    const handle = properties.has('mdc-slider-handle-color');
    const additions = currentRoles(family, properties);
    if (family === 'slider' && handle) {
      additions.push(...roles('slider', [
        ['ripple-color', properties.get('mat-mdc-slider-ripple-color')],
        ['hover-state-layer-color', properties.get('mat-mdc-slider-hover-ripple-color')],
        ['focus-state-layer-color', properties.get('mat-mdc-slider-focus-ripple-color')],
      ]), ...block.splice(-3));
    }
    if (family === 'slider' && properties.has('mat-mdc-slider-value-indicator-opacity')) {
      additions.push(block.pop(), ...roles('slider', [
        ['value-indicator-opacity', properties.get('mat-mdc-slider-value-indicator-opacity')],
      ]));
    }
    out.push(...block, ...additions, '}');
    block = [];
  }
  assert.equal(block.length, 0);
  return out.join('\n');
}

export const ORDINARY_ROLES = 'material16-ordinary-public-roles-v1';
export function isOrdinaryRoleCase(id) {
  return Object.hasOwn(original, id) && id.split('/')[1] !== 'menu-color';
}
export function checkOrdinaryRole(id, historical, actual) {
  if (!isOrdinaryRoleCase(id) || !historical || !actual) return false;
  const css = original[id];
  if (digest(readFileSync(originalPath)) !== originalHash ||
      historical.css_sha256 !== digest(css) || historical.css_bytes !== Buffer.byteLength(css) ||
      (id.startsWith('mixin-argument/') && historical.css !== css)) return false;
  const expected = compose(id);
  return actual.css === expected && digest(expected) === actual.css_sha256 &&
    Buffer.byteLength(expected) === actual.css_bytes;
}
export function composeOrdinaryRoles(id, prior) {
  const [kind, group, ...variant] = id.split('/');
  const dim = {'all-component-themes':'theme', 'all-component-typographies':'typography',
    'all-component-colors':'color', 'all-component-densities':'density'}[group];
  assert.ok(dim);
  assert.equal(digest(readFileSync(originalPath)), originalHash);
  for (const [family, dimensions] of Object.entries(variants)) {
    if (!dimensions.includes(dim)) continue;
    const key = [kind, family + '-' + dim, ...variant].join('/');
    const anchor = original[key];
    assert.ok(anchor);
    const location = prior.indexOf(anchor);
    assert.ok(location >= 0 && location === prior.lastIndexOf(anchor));
    // As with Card, the color aggregate invokes each theme with the other dimensions null.
    prior = prior.slice(0, location) + compose(key, dim === 'color') + prior.slice(location + anchor.length);
  }
  return prior;
}
