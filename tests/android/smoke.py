"""Recorrido real de la APK desconectada: Android UIAutomator + adb, sin cuentas ni servicios remotos."""
import os
import re
import subprocess
import time
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path

APP = 'org.aulamovil.catalogo.smoke'
ARTIFACTS = Path('reports/android')
ARTIFACTS.mkdir(parents=True, exist_ok=True)

def adb(*args, binary=False):
    return subprocess.check_output(['adb', *args], text=not binary, timeout=45)

def hierarchy():
    adb('shell', 'uiautomator', 'dump', '/sdcard/aula-ui.xml')
    content = adb('shell', 'cat', '/sdcard/aula-ui.xml')
    (ARTIFACTS / 'last-ui.xml').write_text(content, encoding='utf-8')
    return ET.fromstring(content)

def matches(node, value):
    value = value.casefold()
    return any(value in node.attrib.get(field, '').casefold() for field in ['text', 'content-desc', 'resource-id'])

def wait_node(value, timeout=30, scroll=False):
    deadline = time.monotonic() + timeout
    last_signature = None
    direction = 'down'
    while time.monotonic() < deadline:
        tree = hierarchy()
        for node in tree.iter('node'):
            bounds = list(map(int, re.findall(r'\d+', node.attrib.get('bounds', ''))))
            if matches(node, value) and len(bounds) == 4 and bounds[2] - bounds[0] >= 20 and bounds[3] - bounds[1] >= 24:
                return node
        if scroll:
            size = re.search(r'(\d+)x(\d+)', adb('shell', 'wm', 'size'))
            w, h = map(int, size.groups())
            signature = ET.tostring(tree)
            if signature == last_signature:
                direction = 'up' if direction == 'down' else 'down'
            last_signature = signature
            start, end = (.84, .34) if direction == 'down' else (.34, .84)
            adb('shell', 'input', 'swipe', str(w // 2), str(int(h * start)), str(w // 2), str(int(h * end)), '400')
        time.sleep(.6)
    raise AssertionError('No apareció: ' + value)

def tap_node(node):
    x1, y1, x2, y2 = map(int, re.findall(r'\d+', node.attrib['bounds']))
    adb('shell', 'input', 'tap', str((x1 + x2) // 2), str((y1 + y2) // 2))
    time.sleep(.6)

def tap(value, scroll=False, timeout=30):
    tap_node(wait_node(value, timeout=timeout, scroll=scroll))

def wait_activity(fragment, timeout=20):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        current = adb('shell', 'dumpsys', 'activity', 'activities')
        resumed = '\n'.join(line for line in current.splitlines() if 'ResumedActivity' in line or 'mResumedActivity' in line)
        if fragment in resumed:
            return
        time.sleep(.5)
    raise AssertionError('No se abrió la actividad: ' + fragment)

class AndroidNativeSmoke(unittest.TestCase):
    def test_device_camera_and_share(self):
        self.assertEqual(os.environ.get('AULA_ANDROID_SMOKE'), '1', 'Esta prueba requiere una instalación smoke separada.')
        self.assertTrue(adb('get-serialno').strip().startswith('emulator-'), 'Utiliza un emulador dedicado a pruebas.')
        apk = os.environ.get('AULA_APK', 'platforms/android/app/build/outputs/apk/debug/app-debug.apk')
        self.assertTrue(Path(apk).exists(), 'Falta la APK debug')
        package = subprocess.check_output(['apkanalyzer', 'manifest', 'application-id', apk], text=True, timeout=60).strip()
        self.assertEqual(package, APP, 'La prueba no instala ni borra datos de la aplicación personal.')
        adb('install', '-r', apk)
        adb('shell', 'pm', 'clear', APP)
        adb('logcat', '-c')
        adb('shell', 'am', 'start', '-W', '-n', APP + '/com.tns.NativeScriptActivity')
        wait_node('Aprende algo nuevo hoy', timeout=60)
        tap('Abrir menú')
        tap('Dispositivo')
        wait_node('Aprende, captura y comparte')
        wait_node('No se pudo conectar con Firebase')  # La APK smoke no simula un token ni una entrega FCM.
        tap('Compartir texto', scroll=True)
        wait_activity('ChooserActivity')
        adb('shell', 'input', 'keyevent', '4')
        wait_activity(APP)
        tap('Compartir imagen de Aula Móvil', scroll=True)
        wait_activity('ChooserActivity')
        adb('shell', 'input', 'keyevent', '4')
        wait_activity(APP)
        # Comprobar permiso denegado en el sistema, antes de concederlo para el resto del recorrido.
        tap('Tomar fotografía', scroll=True)
        tap('permission_deny_button', timeout=15)
        wait_node('Permiso de cámara denegado', scroll=True)
        adb('shell', 'pm', 'grant', APP, 'android.permission.CAMERA')
        tap('Tomar fotografía', scroll=True)
        wait_activity('camera')
        # Cancelación real: debe volver a la app sin perder la navegación.
        adb('shell', 'input', 'keyevent', '4')
        wait_activity(APP)
        wait_node('Captura cancelada', scroll=True)
        tap('Tomar fotografía', scroll=True)
        wait_activity('camera')
        # Camera2 de la imagen Google APIs/API 30 del workflow.
        tap('shutter_button', timeout=30)
        try:
            tap('done_button', timeout=12)
        except AssertionError:
            tap('Done', timeout=12)
        wait_activity(APP, timeout=30)
        wait_node('Vista previa de tu fotografía', timeout=30, scroll=True)
        tap('Compartir mi fotografía', scroll=True)
        wait_activity('ChooserActivity')
        adb('shell', 'input', 'keyevent', '4')
        wait_activity(APP)
        tap('Eliminar vista previa', scroll=True)
        wait_node('Vista previa eliminada', scroll=True)
        wait_node('El mapa no está disponible', scroll=True)
        # El recorrido se ejecutó sobre controles Android reales; la disponibilidad remota se comprueba aparte.

if __name__ == '__main__':
    suite = unittest.defaultTestLoader.loadTestsFromTestCase(AndroidNativeSmoke)
    result = unittest.TextTestRunner(verbosity=2).run(suite)
    try:
        (ARTIFACTS / 'screen.png').write_bytes(adb('exec-out', 'screencap', '-p', binary=True))
        (ARTIFACTS / 'logcat.txt').write_text(adb('logcat', '-d', '-t', '500'), encoding='utf-8')
    except Exception:
        pass
    report = ET.Element('testsuite', name='AndroidNativeSmoke', tests=str(result.testsRun), failures=str(len(result.failures)), errors=str(len(result.errors)))
    for _ in range(result.testsRun):
        ET.SubElement(report, 'testcase', classname='AndroidNativeSmoke', name='device_camera_and_share')
    for test, detail in result.failures + result.errors:
        ET.SubElement(report.find('testcase'), 'failure', message=str(test)).text = detail
    ET.ElementTree(report).write(ARTIFACTS / 'junit.xml', encoding='utf-8', xml_declaration=True)
    raise SystemExit(0 if result.wasSuccessful() else 1)
