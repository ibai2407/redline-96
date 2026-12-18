// The native bundle is installed atomically with the APK and has no service worker.
import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
import { notice, save } from './state'
import { panel } from './ui'

export const installLabel = 'Android · Juego sin conexión'
export function initApp() {
  document.documentElement.classList.add('touch')
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) save()
  })
  if (!Capacitor.isNativePlatform()) return
  void App.addListener('backButton', () => {
    if (document.querySelector('.pit-nav')) {
      save()
      void App.minimizeApp()
    } else {
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape' }))
    }
  })
}
export function appPage() {
  return panel(
    '<div class="kicker">REDLINE / 96 · Android</div><h2>Juego instalado</h2>' +
    '<p>La campaña, el taller y los duelos locales funcionan sin conexión. Las salas privadas necesitan internet.</p>' +
    '<h3>Tu partida</h3><p>El progreso se guarda en el dispositivo. Para trasladarlo, usa Exportar partida en Ajustes y guarda el archivo JSON. Importa una copia antes de continuar en otro dispositivo.</p>' +
    '<h3>Actualizaciones</h3><p>Instala la nueva versión sobre la anterior con la misma firma. Exporta una copia antes de desinstalar o cambiar de canal.</p>',
  )
}
export async function exportData(filename: string, content: string, image = false) {
  try {
    // Limit sharing to this app's cache subdirectory. No external storage permission required.
    const { uri } = await Filesystem.writeFile({
      directory: Directory.Cache,
      path: 'redline/' + filename,
      recursive: true,
      data: image ? content.slice(content.indexOf(',') + 1) : content,
      ...(image ? {} : { encoding: Encoding.UTF8 }),
    })
    await Share.share({ title: filename, files: [uri], dialogTitle: 'Guardar o compartir' })
  } catch {
    notice('No se compartió el archivo. La partida sigue en tu dispositivo.')
  }
}
