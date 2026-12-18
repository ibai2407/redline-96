import { btn, hot, panel } from './ui'
import { notice, save } from './state'

interface Install extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: string }>
}
let promptEvent: Install | undefined
let installed = false,
  reg: ServiceWorkerRegistration | undefined
const ios =
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const android = /Android/.test(navigator.userAgent)
const standalone = () =>
  installed ||
  (navigator as Navigator & { standalone?: boolean }).standalone ||
  matchMedia('(display-mode:standalone)').matches ||
  (matchMedia('(display-mode:fullscreen)').matches && !document.fullscreenElement)
const device = ios ? 'iPhone y iPad' : android ? 'Android' : 'Ordenador'
const touch = navigator.maxTouchPoints > 0
let offline = '',
  packageId = ''
const online = () => (navigator.onLine ? 'Con conexión' : 'Sin conexión · Individual y duelo local')
function update() {
  const status = document.getElementById('package')
  if (!status) return
  status.innerText = offline || 'Comprobando archivos…'
  status.className = packageId ? 'green' : 'gold'
  document.getElementById('network')!.innerText = online()
  document.getElementById('new-release')!.innerText = reg?.waiting
    ? 'Nueva versión lista. Cierra las ventanas de REDLINE y vuelve a abrir el juego.'
    : ''
}
async function inspect(repair = false) {
  if (!reg?.active) return
  const active = reg.active
  return new Promise<void>((resolve) => {
    const channel = new MessageChannel()
    const finish = () => {
      channel.port1.close()
      update()
      resolve()
    }
    const timeout = setTimeout(
      () => {
        offline = 'Vuelve a comprobar el paquete al recuperar la conexión.'
        packageId = ''
        finish()
      },
      repair ? 45000 : 5500,
    )
    channel.port1.onmessage = ({ data }) => {
      clearTimeout(timeout)
      packageId = data.ok ? data.version : ''
      offline = data.ok
        ? 'Disponible sin conexión · ' + packageId
        : 'Faltan archivos. Conéctate y pulsa Comprobar.'
      finish()
    }
    try {
      active.postMessage(repair ? 'repair' : 'check', [channel.port2])
    } catch {
      clearTimeout(timeout)
      finish()
    }
  })
}
let checking = false
async function register() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) {
    offline = import.meta.env.DEV
      ? 'Disponible en la versión publicada'
      : 'Este navegador no permite guardar el juego sin conexión.'
    return
  }
  if (checking) return
  checking = true
  try {
    reg = await navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
    const watch = () => {
      const worker = reg?.installing
      if (!worker) return
      worker.addEventListener('statechange', () => {
        if (worker.state === 'redundant' && !reg?.active) {
          offline = 'Descarga interrumpida. Reintenta con conexión.'
          update()
        }
        if (worker.state === 'activated') void inspect()
        if (worker.state === 'installed') setTimeout(update, 100)
      })
    }
    reg.onupdatefound = watch
    watch()
    void navigator.serviceWorker.ready.then(() => inspect()).catch(() => {})
    await inspect()
  } catch {
    offline = 'No se pudo preparar la copia sin conexión. Comprueba el espacio disponible.'
    update()
  } finally {
    checking = false
  }
}
export function initApp() {
  document.documentElement.classList.toggle('touch', touch)
  document.documentElement.classList.toggle('ios', ios)
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    promptEvent = e as Install
  })
  addEventListener('appinstalled', () => {
    installed = true
    promptEvent = undefined
    notice('REDLINE / 96 instalado')
  })
  addEventListener('offline', update)
  addEventListener('online', () => {
    update()
    if (!reg?.active) void register()
  })
  let checked = Date.now()
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      save()
      return
    }
    if (navigator.onLine && reg && Date.now() - checked > 900000) {
      checked = Date.now()
      void reg.update().catch(() => {})
    }
    void inspect()
  })
  // Start after the critical path. No network service is required to play.
  if (document.readyState === 'complete') void register()
  else addEventListener('load', register, { once: true })
}
export function appPage(render: () => void) {
  queueMicrotask(() => {
    update()
    void inspect()
  })
  const full = document.fullscreenElement
  const instructions = ios
    ? [
        'Abre el juego en Safari y toca Compartir. En algunas versiones está en el menú de los tres puntos.',
        'Elige Añadir a pantalla de inicio. Si aparece «Abrir como app web», actívalo y toca Añadir.',
        'Abre REDLINE desde el icono. Gira el móvil para conducir en horizontal.',
      ]
    : android
      ? [
          'Abre el menú ⋮ de Chrome y pulsa Instalar aplicación o Añadir a pantalla de inicio.',
          'Confirma la instalación y abre el icono REDLINE 96.',
        ]
      : [
          'Abre el juego en Chrome o Edge y usa el icono de instalación de la barra de direcciones.',
          'En Safari para Mac, elige Archivo y Añadir al Dock. En otros navegadores puedes guardar un marcador.',
        ]
  return panel(
    '<div class="row"><img alt="" width="90" height="90" style="border-radius:20%" src="./icon-192.png"><div><div class="kicker">' +
      device +
      (touch ? ' · Táctil' : ' · Teclado') +
      '</div><h2>REDLINE / 96</h2><div id="network"></div></div></div>' +
      '<div class="item"><span id="package"></span>' +
      btn('Comprobar', async () => {
        try {
          if (!reg?.active) await register()
          // Lanzar la búsqueda de nueva versión sin bloquear la reparación de la caché activa.
          const updateCheck = reg && navigator.onLine ? reg.update().catch(() => undefined) : undefined
          if (navigator.onLine && reg?.active) {
            offline = 'Verificando y recuperando archivos…'
            update()
            await inspect(true)
          } else await inspect()
          if (updateCheck && !reg?.waiting) {
            await Promise.race([updateCheck, new Promise((r) => setTimeout(r, 1500))])
            if (reg?.installing) {
              await new Promise<void>((resolve) => {
                const w = reg!.installing!
                if (w.state === 'installed' || w.state === 'redundant') return resolve()
                const done = () => {
                  if (w.state === 'installed' || w.state === 'redundant') {
                    w.removeEventListener('statechange', done)
                    resolve()
                  }
                }
                w.addEventListener('statechange', done)
                setTimeout(() => {
                  w.removeEventListener('statechange', done)
                  resolve()
                }, 2500)
              })
            }
            update()
          }
          notice(reg?.waiting ? 'Actualización pendiente' : offline || 'Preparando descarga…')
        } catch {
          notice('No hay conexión con el servidor de actualizaciones.')
        }
      }) +
      '</div><div class="gold" id="new-release"></div>' +
      (standalone()
        ? '<h3>Aplicación instalada</h3>'
        : '<ol>' + instructions.map((t) => '<li>' + t + '</li>').join('') + '</ol>') +
      '<p>Espera a ver «Disponible sin conexión» dentro de la aplicación antes de desconectarte. Las salas por Internet requieren conexión. Las actualizaciones se aplican al cerrar todas las ventanas del juego.</p>' +
      '<p>El progreso se guarda en este dispositivo. Antes de instalar, exporta la partida desde Ajustes. Si el icono abre una partida nueva, importa esa copia dentro de la aplicación.</p>' +
      '<div class="row wrap">' +
      (promptEvent && !standalone()
        ? hot('Instalar', async () => {
            const evt = promptEvent!
            try {
              await evt.prompt()
              await evt.userChoice
            } catch {
              notice('Instala desde el menú del navegador.')
            }
            promptEvent = undefined
            render()
          })
        : '') +
      (document.fullscreenEnabled
        ? btn(full ? 'Salir de pantalla completa' : 'Pantalla completa', async () => {
            try {
              await (full ? document.exitFullscreen() : document.documentElement.requestFullscreen())
              render()
            } catch {
              notice('El dispositivo no permite cambiar a pantalla completa.')
            }
          })
        : '') +
      (navigator.storage?.persist
        ? btn('Proteger datos locales', async () => {
            try {
              notice(
                (await navigator.storage.persist())
                  ? 'Almacenamiento persistente concedido'
                  : 'El navegador recomienda mantener una copia exportada.',
              )
            } catch {
              notice('Exporta una copia desde Ajustes.')
            }
          })
        : '') +
      '</div>',
  )
}

export const installLabel = 'Instalar y jugar sin conexión'
export function exportData(filename: string, content: string, image = false) {
  const link = document.createElement('a')
  link.download = filename
  link.href = image ? content : URL.createObjectURL(new Blob([content], { type: 'application/json' }))
  link.click()
  if (!image) setTimeout(() => URL.revokeObjectURL(link.href), 3000)
}
