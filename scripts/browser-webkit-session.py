#!/usr/bin/env python3
"""Drive one WebKitGTK page for the required-cell browser runner.

Speaks newline-delimited JSON on stdin/stdout. Hardware acceleration stays off
because this host's GDK backend has no GL context. This is system WebKitGTK (WebKit2 4.1), not Safari.
"""
from __future__ import annotations

import ctypes
import json
import math
import os
import sys

import gi

gi.require_version('Gtk', '3.0')
gi.require_version('WebKit2', '4.1')
from gi.repository import GLib, Gtk, WebKit2


def reply(payload: dict) -> None:
    sys.stdout.write(json.dumps(payload) + '\n')
    sys.stdout.flush()


context = WebKit2.WebContext.get_default()
context.set_sandbox_enabled(True)
if not context.get_sandbox_enabled():
    raise RuntimeError('WebKitGTK did not enable its web-process sandbox')

window = Gtk.Window(title='ngx-required-webkit')
window.set_default_size(1280, 900)
if os.environ.get('WEBKIT_REDUCED_MOTION') == '1':
    gtk_settings = Gtk.Settings.get_default()
    if gtk_settings is not None:
        gtk_settings.set_property('gtk-enable-animations', False)
view = WebKit2.WebView.new_with_context(context)
settings = view.get_settings()
settings.set_hardware_acceleration_policy(WebKit2.HardwareAccelerationPolicy.NEVER)
settings.set_enable_javascript(True)
window.add(view)
window.show_all()
view.grab_focus()


def on_terminated(_webview, reason) -> None:
    sys.stderr.write(f'webkit web-process-terminated reason={int(reason)}\n')
    sys.stderr.flush()


def on_load_failed(_webview, _event, uri, error) -> bool:
    sys.stderr.write(f'webkit load-failed uri={uri} error={error}\n')
    sys.stderr.flush()
    return False


view.connect('web-process-terminated', on_terminated)
view.connect('load-failed', on_load_failed)

busy = {'on': False}

def send_pointer_on_owned_display(display: str, x: int, y: int, pressed: bool) -> bool:
    """Deliver a server-side pointer event using the owned private X server."""
    x11 = ctypes.CDLL('libX11.so.6')
    xtest = ctypes.CDLL('libXtst.so.6')
    x11.XOpenDisplay.argtypes = [ctypes.c_char_p]
    x11.XOpenDisplay.restype = ctypes.c_void_p
    x11.XCloseDisplay.argtypes = [ctypes.c_void_p]
    x11.XSync.argtypes = [ctypes.c_void_p, ctypes.c_int]
    xtest.XTestFakeMotionEvent.argtypes = [ctypes.c_void_p, ctypes.c_int,
                                          ctypes.c_int, ctypes.c_int, ctypes.c_ulong]
    xtest.XTestFakeButtonEvent.argtypes = [ctypes.c_void_p, ctypes.c_uint,
                                          ctypes.c_int, ctypes.c_ulong]
    connection = x11.XOpenDisplay(display.encode('ascii'))
    if not connection:
        return False
    try:
        if pressed and not xtest.XTestFakeMotionEvent(connection, -1, x, y, 0):
            return False
        sent = xtest.XTestFakeButtonEvent(connection, 1, int(pressed), 0)
        x11.XSync(connection, 0)
        return bool(sent)
    finally:
        x11.XCloseDisplay(connection)


def on_stdin(_source, _condition) -> bool:
    if busy['on']:
        return True
    line = sys.stdin.readline()
    if line == '':
        Gtk.main_quit()
        return False
    line = line.strip()
    if not line:
        return True
    try:
        message = json.loads(line)
    except json.JSONDecodeError as exc:
        reply({'ok': False, 'error': f'bad json: {exc}'})
        return True
    command = message.get('cmd')
    if command == 'identity':
        reply({
            'ok': True,
            'backend': 'webkitgtk',
            'api': 'WebKit2-4.1',
            'major': WebKit2.get_major_version(),
            'minor': WebKit2.get_minor_version(),
            'micro': WebKit2.get_micro_version(),
            'safari_certification': False,
            'process_sandbox_enabled': context.get_sandbox_enabled(),
            'reduced_motion': os.environ.get('WEBKIT_REDUCED_MOTION') == '1',
        })
        return True
    if command == 'quit':
        reply({'ok': True})
        Gtk.main_quit()
        return False
    if command == 'pointer':
        display = os.environ.get('NGX_PRIVATE_X_DISPLAY')
        if not display or display != os.environ.get('DISPLAY'):
            reply({'ok': False, 'error': 'pointer input requires an owned private X display'})
            return True
        x, y, pressed = message.get('x'), message.get('y'), message.get('pressed')
        if (not isinstance(pressed, bool) or isinstance(x, bool) or isinstance(y, bool) or not isinstance(x, (int, float)) or
                not isinstance(y, (int, float)) or not math.isfinite(x) or not math.isfinite(y) or
                not 0 <= x < view.get_allocated_width() or not 0 <= y < view.get_allocated_height() or
                not view.get_has_window()):
            reply({'ok': False, 'error': 'pointer input requires finite WebView coordinates and its native window'})
            return True
        try:
            located, left, top = view.get_window().get_origin()
            scale = view.get_scale_factor()
            sent = bool(located and send_pointer_on_owned_display(display,
                        round((left + x) * scale), round((top + y) * scale), pressed))
        except OSError:
            sent = False
        reply({'ok': sent, 'error': '' if sent else 'native X11 pointer delivery failed'})
        return True
    if command == 'load':
        busy['on'] = True
        url = message.get('url')
        if not isinstance(url, str) or not url:
            busy['on'] = False
            reply({'ok': False, 'error': 'load requires url'})
            return True
        handler = {'id': 0}

        def loaded(webview, event):
            if event != WebKit2.LoadEvent.FINISHED:
                return
            webview.disconnect(handler['id'])
            busy['on'] = False
            reply({'ok': True})

        handler['id'] = view.connect('load-changed', loaded)
        view.load_uri(url)
        return True
    if command == 'eval':
        expression = message.get('expression')
        if not isinstance(expression, str):
            reply({'ok': False, 'error': 'eval requires expression'})
            return True
        busy['on'] = True

        def finished(webview, result, _data):
            busy['on'] = False
            try:
                value = webview.evaluate_javascript_finish(result)
                text = None if value is None else value.to_string()
                reply({'ok': True, 'value': text})
            except Exception as exc:  # WebKit raises GError on script exceptions.
                reply({'ok': False, 'error': str(exc)})

        view.evaluate_javascript(expression, -1, None, None, None, finished, None)
        return True
    reply({'ok': False, 'error': f'unknown cmd {command}'})
    return True


GLib.io_add_watch(sys.stdin, GLib.IO_IN, on_stdin)
Gtk.main()
