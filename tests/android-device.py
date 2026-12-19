"""Install smoke test for an empty, offline Android emulator. Uses the public APK."""
from io import BytesIO
from pathlib import Path
from subprocess import TimeoutExpired, check_output
from time import sleep
from xml.etree import ElementTree
import re
from PIL import Image, ImageChops, ImageStat

APP = 'com.urdibai.redline96.preview'
shots = Path('screenshots')
shots.mkdir(exist_ok=True)


def adb(*args):
    return check_output(['adb', *args], timeout=30)


def start():
    adb('shell', 'am', 'start', '-W', '-n', APP + '/com.urdibai.redline96.MainActivity')
    sleep(8)


def screen(name):
    try:
        raw = adb('exec-out', 'screencap', '-p')
    except TimeoutExpired:
        # Retry an idempotent read, never repeat a tap or an install.
        print('Retrying slow device screenshot', name, flush=True)
        raw = adb('exec-out', 'screencap', '-p')
    (shots / (name + '.png')).write_bytes(raw)
    im = Image.open(BytesIO(raw)).convert('RGB')
    w, h = im.size
    print(name, w, h, flush=True)
    assert w > h, 'Android did not enter landscape'
    assert max(ImageStat.Stat(im).stddev) > 20, 'Blank or splash screen'
    return im


def capture(name, expected, retries=5, previous=None, threshold=0):
    sleep(2)
    foreground = adb('shell', 'dumpsys', 'activity', 'activities').decode()
    assert any(APP in line and 'ResumedActivity' in line for line in foreground.splitlines()), 'Game not active'
    adb('shell', 'rm', '-f', '/sdcard/redline.xml')
    adb('shell', 'uiautomator', 'dump', '/sdcard/redline.xml')
    xml = adb('exec-out', 'cat', '/sdcard/redline.xml')
    (shots / (name + '.xml')).write_bytes(xml)
    nodes = list(ElementTree.fromstring(xml).iter('node'))
    labels = [(n.get('text') or n.get('content-desc') or '').strip().lower() for n in nodes]
    print('UI', [t for t in labels if t][:20], flush=True)
    if retries and not any(expected in label for label in labels):
        # Only acknowledge Android's one-time immersive-mode tip.
        if 'viewing full screen' in labels and 'got it' in labels:
            tap((None, nodes, labels), 'got it')
            return capture(name, expected, retries - 1, previous, threshold)
        # Pixel Launcher may stall during cold boot on the hosted runner.
        # Close only that emulator launcher. Never dismiss a game ANR or crash.
        if any("pixel launcher isn't responding" == t for t in labels):
            tap((None, nodes, labels), 'close app')
            sleep(6)
            return capture(name, expected, retries - 1, previous, threshold)
        if not any(labels) or all(n.get('package') == APP for n in nodes):
            return capture(name, expected, retries - 1, previous, threshold)
    if not any(expected in label for label in labels):
        screen(name)
        raise AssertionError('Missing control: ' + expected)
    # The WebView exposes its accessibility nodes before the compositor
    # presents the new frame. Read the screen only after the UI is ready.
    sleep(1)
    im = screen(name)
    if previous is not None:
        for i in range(4):
            if max(ImageStat.Stat(ImageChops.difference(previous, im)).mean) > threshold:
                break
            sleep(2)
            im = screen(name)
        else:
            raise AssertionError('No visual transition to ' + name)
    return im, nodes, labels


def tap(state, label):
    _, nodes, labels = state
    index = next(i for i, t in enumerate(labels) if label in t)
    x1, y1, x2, y2 = map(int, re.findall(r'\d+', nodes[index].get('bounds')))
    adb('shell', 'input', 'tap', str((x1+x2)//2), str((y1+y2)//2))


assert adb('shell', 'settings', 'get', 'global', 'airplane_mode_on').strip() == b'1'
start()
garage = capture('garage', 'jugar')
tap(garage, 'jugar')
modes = capture('modes', 'drag racing', previous=garage[0], threshold=10)
tap(modes, 'drag racing')
capture('drag', 'parrilla')
adb('shell', 'input', 'keyevent', 'KEYCODE_BACK')
capture('back', 'drag racing')
adb('shell', 'input', 'keyevent', 'KEYCODE_BACK')
home = capture('home', 'jugar')
tap(home, 'taller')
shop = capture('workshop', 'swaps')
tap(shop, 'swaps')
donors = capture('swaps', 'bmw m43')
tap(donors, 'bmw m43')
sheet = capture('m43', 'encender')
tap(sheet, 'encender')
running = capture('ignition', 'apagar')
tap(running, 'despiece')
exploded = capture('exploded', 'apagar', previous=running[0], threshold=0.3)
tap(exploded, 'apagar')
adb('shell', 'input', 'keyevent', 'KEYCODE_BACK')
capture('catalogue', 'bmw m43')
adb('shell', 'am', 'force-stop', APP)
start()
capture('restart', 'jugar')
assert b'FATAL EXCEPTION' not in adb('logcat', '-d', '-s', 'AndroidRuntime:E')
print('Offline APK passed on Android 15')
