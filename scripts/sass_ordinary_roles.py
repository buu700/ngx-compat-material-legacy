# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Ordinary M2 role projection for the finite 16.2.14 mixin cases.

This model computes declarations from the historical CSS. It accepts no
candidate output as input. The caller must establish the original CSS identity.
"""
import re

FAMILIES = {
    'chips':'color density typography theme',
    'dialog':'color typography theme',
    'fab':'color typography theme',
    'list':'color density typography theme',
    'menu':'color theme',
    'slider':'color typography theme',
    'tabs':'color density typography theme',
    'tooltip':'color typography theme'
}

# The three layers of the Material 2 elevation scale, in CSS pixel units.
def elevation(level):
    offsets = {
        1: [(2,1,-1),(1,1,0),(1,3,0)],
        6: [(3,5,-1),(6,10,0),(1,18,0)],
        8: [(5,5,-3),(8,10,1),(3,14,2)],
        12:[(7,8,-4),(12,17,2),(5,22,4)],
        24:[(11,15,-7),(24,38,3),(9,46,8)]
    }
    return ', '.join('0 '+ ' '.join(f'{v}px' if v else '0' for v in layer)+f' rgba(0, 0, 0, {alpha})'
                     for layer,alpha in zip(offsets[level],['0.2','0.14','0.12']))

def base(family):
    if family=='fab':
        result=[('container-shape','50%'),('small-container-shape','50%'),
                ('extended-container-shape','24px'),('extended-container-height','48px')]
        for size in ('','small-','extended-'):
            for state,level in [('',6),('focus-',8),('hover-',8),('pressed-',12)]:
                result.append((size+state+'container-elevation-shadow',elevation(level)))
        return result
    return {
        'tabs':[('divider-color','transparent'),('divider-height','0')],
        'menu':[(key+'-spacing','16px') for key in (
            'item-leading','item-trailing','item-with-icon-leading','item-with-icon-trailing','item')
        ]+[('divider-top-spacing','0'),('divider-bottom-spacing','0')],
        'dialog':[('container-shape','4px'),('container-elevation-shadow',elevation(24)),
            ('container-max-width','80vw'),('container-small-max-width','80vw'),('container-min-width','0'),
            ('actions-alignment','start'),('actions-padding','8px'),('content-padding','20px 24px'),
            ('with-actions-content-padding','20px 24px'),('headline-padding','0 24px 9px')],
        'tooltip':[('container-shape','4px'),('supporting-text-line-height','16px')],
        'list':[('active-indicator-color','transparent'),('active-indicator-shape','4px'),
            ('list-item-container-shape','0'),('list-item-container-color','transparent'),
            ('list-item-selected-container-color','transparent'),('list-item-leading-avatar-shape','50%'),
            ('list-item-leading-avatar-color','transparent'),('list-item-leading-avatar-size','40px'),
            ('list-item-leading-icon-size','24px'),('list-item-leading-icon-start-space','16px'),
            ('list-item-leading-icon-end-space','32px'),('list-item-trailing-icon-size','24px'),
            ('list-item-disabled-state-layer-color','transparent'),('list-item-disabled-state-layer-opacity','0'),
            ('list-item-disabled-label-text-opacity','0.38'),('list-item-disabled-leading-icon-opacity','0.38'),
            ('list-item-disabled-trailing-icon-opacity','0.38')],
        'slider':[('active-track-height','6px'),('active-track-shape','9999px'),
            ('inactive-track-height','4px'),('inactive-track-shape','9999px'),('handle-height','20px'),
            ('handle-width','20px'),('handle-shape','50%'),('handle-elevation',elevation(1)),
            ('with-overlap-handle-outline-color','#fff'),('with-overlap-handle-outline-width','1px'),
            ('with-tick-marks-container-shape','50%'),('with-tick-marks-container-size','2px'),
            ('with-tick-marks-active-container-opacity','0.6'),('with-tick-marks-inactive-container-opacity','0.6'),
            ('value-indicator-border-radius','4px'),('value-indicator-caret-display','block'),
            ('value-indicator-container-transform','translateX(-50%)'),('value-indicator-height','32px'),
            ('value-indicator-padding','0 12px'),('value-indicator-text-transform','none'),
            ('value-indicator-transform-origin','bottom'),('value-indicator-width','auto')],
        'chips':[('container-shape-radius','16px'),('disabled-container-opacity','0.4'),
            ('outline-width','0'),('outline-color','transparent'),('disabled-outline-color','transparent'),
            ('focus-outline-color','transparent'),('flat-selected-outline-width','0'),
            ('trailing-action-opacity','0.54'),('trailing-action-focus-opacity','1'),
            ('trailing-action-state-layer-color','transparent'),('selected-trailing-action-state-layer-color','transparent'),
            ('trailing-action-hover-state-layer-opacity','0'),('trailing-action-focus-state-layer-opacity','0'),
            ('with-avatar-avatar-shape-radius','14px'),('with-avatar-avatar-size','28px'),
            ('with-avatar-disabled-avatar-opacity','1'),('with-icon-icon-size','18px'),
            ('with-icon-disabled-icon-opacity','1'),('with-trailing-icon-disabled-trailing-icon-opacity','1')]
    }[family]

def declarations(prefix,items):
    return ['  --mat-'+prefix+'-'+key+': '+value+';' for key,value in items]

def aliases(family,props):
    if family=='chips' and 'mdc-chip-elevated-container-color' in props:
        groups=[
            ('elevated-container-color elevated-disabled-container-color elevated-selected-container-color flat-disabled-selected-container-color',props['mdc-chip-elevated-container-color']),
            ('label-text-color disabled-label-text-color selected-label-text-color with-icon-icon-color with-icon-disabled-icon-color with-icon-selected-icon-color with-trailing-icon-trailing-icon-color with-trailing-icon-disabled-trailing-icon-color selected-trailing-icon-color selected-disabled-trailing-icon-color',props['mdc-chip-label-text-color']),
            ('focus-state-layer-color hover-state-layer-color selected-focus-state-layer-color selected-hover-state-layer-color',props['mdc-chip-focus-state-layer-color']),
            ('focus-state-layer-opacity selected-focus-state-layer-opacity','0.12'),
            ('hover-state-layer-opacity selected-hover-state-layer-opacity','0.04')]
        return declarations('chip',[(name,v) for names,v in groups for name in names.split()])
    if family=='fab' and 'mat-mdc-fab-color' in props:
        fg=props['mat-mdc-fab-color']
        bg=props['mdc-fab-container-color']
        rgb={'#fff':'255, 255, 255','#000':'0, 0, 0','rgba(0, 0, 0, 0.38)':'0, 0, 0',
             'rgba(255, 255, 255, 0.5)':'255, 255, 255'}[fg]
        return declarations('fab',[(size+role,v) for size in ('','small-') for role,v in (
            ('container-color',bg),('foreground-color',fg),('state-layer-color',fg),
            ('ripple-color','rgba('+rgb+', 0.1)'),('disabled-state-container-color',bg),
            ('disabled-state-foreground-color',fg))])
    maps={
        'list':[('mdc-list-','list'),('mdc-radio-','radio'),('mdc-checkbox-','checkbox')],
        'slider':[('mdc-slider-','slider')], 'chips':[('mdc-chip-','chip')],
        'fab':[('mdc-extended-fab-','fab-extended')], 'tooltip':[('mdc-plain-tooltip-','tooltip')],
        'dialog':[('mdc-dialog-','dialog')], 'menu':[],
        'tabs':[('mat-tab-header-with-background-','tab'),('mat-tab-header-','tab'),
                ('mdc-tab-indicator-','tab'),('mdc-secondary-navigation-tab-','tab')]}
    out=[]
    taken=set()
    for prefix,now in maps[family]:
        items=[]
        for k,v in props.items():
            if k not in taken and k.startswith(prefix) and k!='mdc-checkbox-unselected-pressed-icon-color':
                items.append((k[len(prefix):],v))
                taken.add(k)
        if now=='radio':items.sort()
        out.extend(declarations(now,items))
    if family=='slider' and 'mdc-slider-handle-color' in props:
        out.extend(declarations('slider',[(dest,props['mat-mdc-slider-'+src]) for dest,src in (
            ('ripple-color','ripple-color'),('hover-state-layer-color','hover-ripple-color'),
            ('focus-state-layer-color','focus-ripple-color'))]))
    return out

def project(name,css,scope,aggregate_color=False):
    family,dim=name.split('-')
    if dim not in FAMILIES[family].split():raise ValueError(name)
    result=[]
    if dim=='theme' or aggregate_color or (family=='tabs' and dim=='color'):
        result=[scope+' {',*declarations({'tabs':'tab','chips':'chip'}.get(family,family),base(family)),'}']
    lines=css.split('\n')
    start=0
    for index,line in enumerate(lines):
        if line!='}':continue
        block=lines[start:index]
        props=dict(re.findall(r'^  --([a-z0-9-]+): (.+);$', '\n'.join(block), re.M))
        extra=aliases(family,props)
        if family=='slider' and 'mdc-slider-handle-color' in props:
            extra.extend(block[-3:])
            del block[-3:]
        if family=='slider' and 'mat-mdc-slider-value-indicator-opacity' in props:
            last=block.pop()
            if not last.startswith('  --mat-mdc-slider-value-indicator-opacity:'): raise ValueError(last)
            extra.extend([last,last.replace('--mat-mdc-slider-','--mat-slider-')])
        result.extend(block+extra+['}'])
        start=index+1
    if start!=len(lines): raise ValueError(name)
    return '\n'.join(result)

def aggregate(case,css,components):
    kind,name,*args=case.split('/')
    scope='.sass-api-probe' if kind=='mixin-css' else '.sass-argument-probe'
    dim={'all-component-colors':'color','all-component-themes':'theme',
         'all-component-densities':'density','all-component-typographies':'typography'}[name]
    for family,dimensions in FAMILIES.items():
        if dim not in dimensions.split() and not (dim=='color' and family=='menu'):continue
        key=family+'-'+dim
        original=components['/'.join([kind,key,*args])]
        if not original or css.count(original)!=1: raise ValueError((case,key,css.count(original)))
        current=project(key,original,scope,dim=='color')
        css=css.replace(original,current)
    return css

# The capsule contains original Material outputs only. A fresh compile against
# the 16.2.14 reference must agree with every historical byte.
import hashlib
import json
from pathlib import Path

_ORIGINAL = Path(__file__).resolve().parents[1] / 'fixtures/sass/material16-role-inputs.json'
_SHA = 'ab85ce2080224a5e2a7506f3a6cffd688ed47452ddeef3b291bdececfa4f13be'
CONTRACT = 'material16-ordinary-public-roles-v1'

def _inputs():
    raw = _ORIGINAL.read_bytes()
    if hashlib.sha256(raw).hexdigest() != _SHA:
        raise ValueError('historical role input changed')
    return json.loads(raw)['original']

CASES = frozenset(key for key in _inputs() if key.split('/')[1] != 'menu-color')

def compose_roles(case, prior):
    return aggregate(case, prior, _inputs())

def role_matches(case, expected, actual):
    if case not in CASES:
        return False
    original = _inputs()[case]
    name = case.split('/')[1]
    scope = '.sass-api-probe' if case.startswith('mixin-css/') else '.sass-argument-probe'
    projected = project(name, original, scope)
    for measurement, css in ((expected, original), (actual, projected)):
        if (measurement['css_sha256'] != hashlib.sha256(css.encode()).hexdigest()
            or type(measurement['css_bytes']) is not int or measurement['css_bytes'] != len(css.encode())
            or measurement['css'] != css):
            return False
    return True

def default_assertion(root, active, body, invocation):
    try:
        case = body['case_id']
        if case not in CASES or not case.startswith('mixin-css/'):
            return False
        oracle_path = 'compatibility/rc/oracles/material-16.2.14-sass-api.json'
        raw = (root / oracle_path).read_bytes()
        original = json.loads(raw)['members']['mixins'][case.split('/')[1]]['invocation']
        library, = [a for a in active.manifest['artifacts'] if a['id']=='library']
        css = _inputs()[case]
        actual = body['actual']
        expected = dict(css=css,css_sha256=original['css_sha256'],css_bytes=original['css_bytes'])
        if not role_matches(case,expected,actual):
            return False
        fields = dict(kind='assertion',check_id='sass-seal',group='sass-api-and-values',
            result='pass',line=active.binding['source_line'],run_id=active.manifest['run_id'],
            invocation_id=invocation,binding=active.binding,exit_code=0,case_id=case,
            oracle=oracle_path,oracle_sha256=hashlib.sha256(raw).hexdigest(),tarball_sha256=library['sha256'],
            comparison=CONTRACT,expected_sha256=original['css_sha256'],expected_bytes=original['css_bytes'],
            actual_sha256=actual['css_sha256'],actual_bytes=actual['css_bytes'],actual=actual)
        return (set(actual)=={'css','css_sha256','css_bytes'} and set(fields)==set(body)
                and all(type(body[k]) is type(v) and body[k]==v for k,v in fields.items()))
    except (KeyError, TypeError, AttributeError, ValueError, OSError):
        return False
