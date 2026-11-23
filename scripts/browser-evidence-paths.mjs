/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import {isAbsolute, normalize, sep} from 'node:path';

/**
 * Identify a stage member in the run that recorded an absolute path.
 * Callers bind one recorded directory per capture and read the corresponding
 * relative path from the archive being validated.
 */
export function recordedRunMember(path, invocationPrefix) {
  if (typeof path !== 'string' || path.includes('\\') || !isAbsolute(path) || normalize(path) !== path) {
    return null;
  }
  const marker = sep + invocationPrefix.split('/').join(sep);
  const start = path.lastIndexOf(marker);
  if (start === -1 || start + marker.length === path.length) {
    return null;
  }
  return {
    directory: path.slice(0, start) || sep,
    relativePath: path.slice(start + 1).split(sep).join('/'),
  };
}
