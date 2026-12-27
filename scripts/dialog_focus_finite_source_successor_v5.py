# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Authenticate the committed dialog focus edits and their exact continuation against physical current source."""
from collections import namedtuple
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
from weakref import WeakKeyDictionary, WeakSet

SELF = 'scripts/dialog_focus_finite_source_successor_v5.py'
SOURCE_PACKET = 'compatibility/rc/parent-dialog-focus-finite-source-successor-v5.json'
ROSTER_PACKET = 'compatibility/rc/parent-dialog-focus-authored-use-successor-v5.json'
SOURCE_PINS = {'21.x': ('74890ca9a672ac9ce3114087447c7117eea0502bfac1a96d54b1ac4e327caa51', 12280),
               'main': ('c7a93f8d17e3aafb5e93297bcb4af98ba9df4d1bb88c1841fc1c7eeb4434b733', 12280)}
ROSTER_PINS = {'21.x': ('9c967f9246bf68cc5e599e6a4fc12c3d8cce40018fe426f1d8db53127f01d956', 50877),
               'main': ('d244b2cacae1ac2c90898ab76f2f399eb734d2b49c07759ff14424df0cf2d3d4', 50877)}
V4_SOURCE = ('compatibility/rc/parent-select-dialog-menu-snack-d61-menu-finite-source-v4.json',
             'f8f9423c7dff2ffd5ee72fa812f137bb5db8e59a4b88b7c1868086e3bdb28777', 112277)
V4_ROSTER = ('compatibility/rc/parent-dialog-menu-snack-d61-menu-authored-use-successor-v4.json',
             '67861dc8b64cdfcd7f9792065b755084a51e25490bab46c6f71ac6b47d122e35', 301398)
PATHS = ('projects/ngx-material-legacy/legacy-dialog/internal/dialog-container-base.ts',
         'projects/ngx-material-legacy/legacy-dialog/dialog-container.ts')
PEER_PREFIX = 'node_modules/@angular/core/types/'
COMMITS = {'21.x': ('4b80ca0ac0ce6255c83b7eaea1c04bd6cd51f4cb', '616bf749eb63e4f7d300291d38ecfed9bb573213'),
           'main': ('36cc0feb5ff9fefe95d354b251ac8f6b37b067e2', 'b8e00f603869daaabb72e5b5ee464ce510fe9b47')}
# Later exact committed edits. The v5 packet and roster stay the unchanged historical record.
CONTINUATIONS = {'21.x': (
    {'path': 'projects/ngx-material-legacy/legacy-dialog/internal/dialog-container-base.ts',
     'source_parent': '35bc4bfd11e41076e3bee55dcfb8c105a5c68b2b',
     'source_commit': '8c6da91f59cb5f90c006536e1fed669dece3ab8b',
     'before': {'path': 'projects/ngx-material-legacy/legacy-dialog/internal/dialog-container-base.ts', 'sha256': 'c413b76dfa611d3eaabcc38446861161f134d63f9427f29a61fc175963827fdd', 'bytes': 17839, 'git_blob': '7a38f04c79ecb0c9d6fd783ac5e79927b280071c'},
     'after': {'path': 'projects/ngx-material-legacy/legacy-dialog/internal/dialog-container-base.ts', 'sha256': '3a308cbb8507cb061e7871cc2c5ed9f3259dc1351184c613384b60e49b789e81', 'bytes': 18608, 'git_blob': '03492915d843fa6aa81207b3a8b21fc2b3bfba34'},
     'edits': [
      {'offset': 14377, 'before': 'focus', 'after': '() => {\n        focus();\n        if (initial && !this._legacyFocusDestroyed && this._legacyPendingOpenedTime !== null) {\n          const totalTime = this._legacyPendingOpenedTime;\n          this._legacyPendingOpenedTime = null;\n          // onStable runs outside the zone, but afterOpened observers expect to be inside it.\n          this._ngZone.run(() => this._animationStateChanged.next({state: \'opened\', totalTime}));\n        }\n      }'},
      {'offset': 16273, 'before': '', 'after': '    // Noop motion finishes in a microtask, before the opening zone turn becomes stable.\n    // A stable zone may not run another turn, so never wait for one there.\n    const waitingForZone = !this._config.delayFocusTrap && !this._ngZone.isStable\n      && this._legacyPendingInitialZoneSubscription?.closed === false;\n'},
      {'offset': 16312, 'before': '', 'after': ' || waitingForZone'},
     ]},
), 'main': ()}
_IMAGE = (Path(__file__).absolute().parents[1] / SELF).read_bytes()
_State = namedtuple('_State', 'root read bound records row_images continuation_images')
_STATES = WeakKeyDictionary()
_ACTIVE = WeakSet()


def _hash(raw):
    return hashlib.sha256(raw).hexdigest()


def _blob(raw):
    return hashlib.sha1(b'blob ' + str(len(raw)).encode() + b'\0' + raw).hexdigest()


def _safe_path(path):
    assert type(path) is str and path and not path.startswith('/') and '\\' not in path and '\0' not in path
    assert all(part and part not in ('.', '..') for part in path.split('/'))
    return path


def _physical(root, path):
    path = _safe_path(path)
    cursor = root
    for part in path.split('/'):
        cursor = cursor / part
        if not path.startswith('node_modules/@angular/core/'):
            assert not cursor.is_symlink(), 'linked focus source ' + path
    assert cursor.is_file(), 'missing focus input ' + path
    return cursor.read_bytes()


def _ref(path, raw):
    return (path, _hash(raw), len(raw))


def _historical(root, commit, path):
    assert re.fullmatch('[0-9a-f]{40}', commit)
    env = {key: value for key, value in os.environ.items() if not key.startswith('GIT_')}
    env.update(GIT_NO_LAZY_FETCH='1', GIT_NO_REPLACE_OBJECTS='1', GIT_TERMINAL_PROMPT='0')
    return subprocess.check_output(['git', '--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0',
                                    'show', commit + ':' + _safe_path(path)], cwd=root, env=env, stderr=subprocess.PIPE)


def _public_declaration(body, expression, symbol):
    match = re.search(expression, body)
    assert match is not None, 'missing minimum declaration ' + symbol
    opening, closing = body.rfind('/**', 0, match.start()), body.rfind('*/', 0, match.start())
    assert opening >= 0 and closing > opening, 'missing public declaration documentation ' + symbol
    doc = body[opening:closing]
    assert '@publicApi' in doc and '@deprecated' not in doc and '@docs-private' not in doc, 'nonpublic declaration ' + symbol


class DialogFocusFiniteSourceV5:
    """Finite physical source identity; Git bytes are proof data, never a public read route."""
    __slots__ = ('__weakref__',)

    def __setattr__(self, name, value):
        raise AttributeError('sealed focus source successor state')

    def __delattr__(self, name):
        raise AttributeError('sealed focus source successor state')

    @property
    def _root(self):
        return _STATES[self].root

    @property
    def _read(self):
        return _STATES[self].read

    @property
    def _bound(self):
        return _STATES[self].bound

    @property
    def _records(self):
        return _STATES[self].records

    @property
    def _row_images(self):
        return _STATES[self].row_images

    @property
    def _continuation_images(self):
        return _STATES[self].continuation_images

    @property
    def _active(self):
        return self in _ACTIVE

    def __init__(self, root, *, read=None, line=None):
        if not __debug__:
            raise RuntimeError('optimized Python cannot authenticate dialog focus source')
        assert self not in _STATES, 'focus source successor already initialized'
        root = Path(root).absolute()
        assert root.is_dir() and not root.is_symlink(), 'invalid focus source root'
        assert read is None or callable(read)
        version = json.loads(_physical(root, 'projects/ngx-material-legacy/package.json'))['version']
        actual_line = '21.x' if version.startswith('21.') else 'main' if version.startswith('22.') else None
        assert actual_line in ('21.x', 'main') and (line is None or line == actual_line), 'wrong focus source line'
        assert _physical(root, SELF) == _IMAGE, 'changed loaded focus source successor'
        source_bytes = _physical(root, SOURCE_PACKET)
        roster_bytes = _physical(root, ROSTER_PACKET)
        assert (_hash(source_bytes), len(source_bytes)) == SOURCE_PINS[actual_line], 'changed focus source packet'
        assert (_hash(roster_bytes), len(roster_bytes)) == ROSTER_PINS[actual_line], 'changed focus authored-use packet'
        packet, roster = json.loads(source_bytes), json.loads(roster_bytes)
        assert packet['schema_version'] == roster['schema_version'] == 1
        assert packet['role'] == 'finite-dialog-focus-current-source-successor'
        assert packet['source_scope_only'] is True and packet['historical_programs_executed'] is False
        assert packet['canonical_admission_granted'] is False and packet['g11_claim'] == 'not-passed'
        assert roster['role'] == 'finite-dialog-focus-authored-use-successor'
        assert roster['source_scope_only'] is True and roster['g11_claim'] == 'not-passed'
        assert roster['review']['status'] == 'reviewed' and roster['review']['conclusion'] == 'stable-public-peer'
        assert packet['previous_packet'] == dict(path=V4_SOURCE[0], sha256=V4_SOURCE[1], bytes=V4_SOURCE[2])
        assert roster['previous_packet'] == dict(path=V4_ROSTER[0], sha256=V4_ROSTER[1], bytes=V4_ROSTER[2])
        rows = packet['branches'][actual_line]['transitions']
        assert [row['path'] for row in rows] == list(PATHS), 'changed focus path set'
        delta = roster['branches'][actual_line]
        minimum = '21.2.23' if actual_line == '21.x' else '22.1.7'
        assert delta['core_version'] == minimum
        assert delta['source_files'] == 532 and delta['previous_uses'] == 1966 and delta['current_uses'] == 1970
        assert len(delta['changed_uses']) == 45 and len(delta['added_uses']) == 4 and delta['removed_uses'] == []
        assert sorted(row['symbol'] for row in delta['added_uses']) == sorted(('AfterRenderRef', 'ApplicationRef', 'Injector', 'afterNextRender'))
        chunk = '_discovery-chunk.d.ts' if actual_line == '21.x' else '_debug_node-chunk.d.ts'
        expected_declarations = (PEER_PREFIX + 'core.d.ts', PEER_PREFIX + chunk,
                                 PEER_PREFIX + '_chrome_dev_tools_performance-chunk.d.ts')
        declarations = delta['core_declarations']
        assert [ref['path'] for ref in declarations] == list(expected_declarations), 'changed peer declaration set'
        core_package = _physical(root, 'node_modules/@angular/core/package.json')
        assert json.loads(core_package)['version'] == minimum, 'wrong minimum Angular core'
        bound = [_ref(SELF, _IMAGE), _ref(SOURCE_PACKET, source_bytes), _ref(ROSTER_PACKET, roster_bytes)]
        for path, digest, size in (V4_SOURCE, V4_ROSTER):
            raw = _physical(root, path)
            assert (_hash(raw), len(raw)) == (digest, size), 'changed v4 predecessor ' + path
            bound.append((path, digest, size))
        images = {row['path']: [row['before'], row['after']] for row in rows}
        committed = {}
        for row in rows:
            assert row['source_parent'] == COMMITS[actual_line][0] and row['source_commit'] == COMMITS[actual_line][1]
        continuations = CONTINUATIONS[actual_line]
        for row in continuations:
            assert row['path'] in images, 'unowned focus continuation'
            chain = images[row['path']]
            assert row['before'] == chain[-1], 'detached focus continuation'
            assert all(image['sha256'] != row['after']['sha256'] for image in chain), 'repeated focus image'
            chain.append(row['after'])
        for row in (*rows, *continuations):
            path = row['path']
            before, committed_after = (_historical(root, row[key], path) for key in ('source_parent', 'source_commit'))
            for side, raw in (('before', before), ('after', committed_after)):
                ref = row[side]
                assert set(ref) == {'path', 'sha256', 'bytes', 'git_blob'} and ref['path'] == path
                assert (_hash(raw), len(raw), _blob(raw)) == (ref['sha256'], ref['bytes'], ref['git_blob']), 'bad focus ' + side + ' image'
            chunks, cursor = [], 0
            for edit in row['edits']:
                assert set(edit) == {'offset', 'before', 'after'}
                offset, old_bytes = edit['offset'], edit['before'].encode()
                assert type(offset) is int and cursor <= offset <= len(before)
                assert before[offset:offset + len(old_bytes)] == old_bytes, 'bad focus literal preimage'
                chunks.extend((before[cursor:offset], edit['after'].encode()))
                cursor = offset + len(old_bytes)
            assert b''.join(chunks) + before[cursor:] == committed_after, 'bad focus exact edit'
            committed[path] = committed_after
        records = []
        for path, chain in images.items():
            assert _physical(root, path) == committed[path], 'changed current focus product ' + path
            bound.append(_ref(path, committed[path]))
            records.append((path, tuple((image['sha256'], image['bytes']) for image in chain)))
        declaration_text = {}
        for ref in declarations:
            assert set(ref) == {'path', 'sha256', 'bytes'}
            raw = _physical(root, ref['path'])
            assert (_hash(raw), len(raw)) == (ref['sha256'], ref['bytes']), 'changed minimum peer declaration ' + ref['path']
            declaration_text[ref['path']] = raw.decode()
            bound.append((ref['path'], ref['sha256'], ref['bytes']))
        core = declaration_text[expected_declarations[0]]
        discovery = declaration_text[expected_declarations[1]]
        di = declaration_text[expected_declarations[2]]
        _public_declaration(core, r'declare function afterNextRender<E', 'afterNextRender')
        _public_declaration(discovery, r'interface AfterRenderRef\s*\{', 'AfterRenderRef')
        _public_declaration(discovery, r'declare class ApplicationRef\s*\{', 'ApplicationRef')
        _public_declaration(di, r'declare abstract class Injector\s*\{', 'Injector')
        options = re.search(r'interface AfterRenderOptions\s*\{([^}]*)\}', core, re.S)
        assert options is not None and 'manualCleanup?: boolean;' in options.group(1) and 'injector?: Injector;' in options.group(1)
        assert 'mixedReadWrite?:' in core and re.search(r'interface AfterRenderRef\s*\{[^}]*destroy\(\): void;', discovery, re.S)
        for symbol in ('afterNextRender', 'AfterRenderRef', 'ApplicationRef', 'Injector'):
            assert re.search(r'export \{[^}]*\b' + symbol + r'\b', core), 'missing public core export ' + symbol
        bound.append(_ref('node_modules/@angular/core/package.json', core_package))
        assert len({ref[0] for ref in bound}) == len(bound)
        _STATES[self] = _State(root, read, tuple(bound), tuple(records),
                               tuple(json.dumps(row, sort_keys=True, separators=(',', ':')).encode() for row in rows),
                               tuple(json.dumps(row, sort_keys=True, separators=(',', ':')).encode() for row in continuations))
        try:
            self.assert_current()
        except BaseException:
            _STATES.pop(self, None)
            raise

    @property
    def bound(self):
        return [dict(path=path, sha256=digest, bytes=size) for path, digest, size in self._bound]

    @property
    def transitions(self):
        return [json.loads(raw) for raw in self._row_images]

    @property
    def continuations(self):
        return [json.loads(raw) for raw in self._continuation_images]

    def assert_physical(self):
        for path, digest, size in self._bound:
            raw = _physical(self._root, path)
            assert (_hash(raw), len(raw)) == (digest, size), 'changed physical focus input ' + path
        assert _physical(self._root, SELF) == _IMAGE, 'changed loaded focus successor'

    def assert_current(self):
        assert not self._active, 'reentrant focus source successor'
        _ACTIVE.add(self)
        try:
            self.assert_physical()
            for path, digest, size in self._bound:
                before = _physical(self._root, path)
                assert (_hash(before), len(before)) == (digest, size)
                if not path.startswith('node_modules/'):
                    supplied = before if self._read is None else self._read(path)
                    assert type(supplied) is bytes and supplied == before, 'nonphysical focus callback ' + path
                self.assert_physical()
            self.assert_physical()
        finally:
            _ACTIVE.discard(self)

    def _select(self, incoming, side):
        assert type(incoming) is dict
        path = incoming.get('path')
        record = next((row for row in self._records if row[0] == path), None)
        if record is None:
            return None
        self.assert_physical()
        assert set(incoming) in ({'path', 'sha256'}, {'path', 'sha256', 'bytes'})
        source = next((candidate for candidate in record[1] if candidate[0] == incoming['sha256']), None)
        assert source is not None, 'unknown focus predecessor ' + path
        assert 'bytes' not in incoming or incoming['bytes'] == source[1]
        digest, size = record[1][-1 if side == 'after' else 0]
        return dict(path=path, sha256=digest, **({'bytes': size} if 'bytes' in incoming else {}))

    def qualify(self, incoming):
        return self._select(incoming, 'after')

    def historical_reference(self, incoming):
        return self._select(incoming, 'before')
