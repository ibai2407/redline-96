import { icon } from './icons'
import { btn } from './ui'
import type { Car } from './types'

type Viewer = ReturnType<typeof import('./engine3d').mountEnginePreview>
export function swapViewer(car: Car, art: string, view: (car: Car) => void) {
  let viewer: Viewer | undefined
  let panel: HTMLElement
  let running = false
  let meter = 0

  const live = (selector: string) => panel.querySelector<HTMLElement>(selector)!
  const mode = (id: 0|1|2|3) => {
    viewer?.setMode(id)
    panel.querySelectorAll('.swap-modes button').forEach((el) => {
      const current = Number((el as HTMLElement).dataset.mode) === id
      el.classList.toggle('selected', current)
      el.setAttribute('aria-pressed', String(current))
    })
  }
  function ignition(on: boolean) {
    if (!viewer || on === running) return
    running = on
    viewer.setRunning(on)
    const button = live('.swap-start')
    button.textContent = on ? 'Apagar' : 'Encender'
    button.setAttribute('aria-pressed',String(on))
    button.classList.toggle('selected',on)
    clearInterval(meter)
    if (on) {
      meter = window.setInterval(() => {
        if (viewer) live('.swap-rpm b').textContent = String(Math.round(viewer.rpm()))
      }, 100)
    } else {
      live('.swap-rpm b').textContent = '0'
    }
  }
  queueMicrotask(async () => {
    panel = document.querySelector<HTMLElement>('.swap-viewer')!
    if (!panel) return
    const host = live('.swap-model')
    try {
      const engine = await import('./engine3d')
      // The selected vehicle can change while the initial chunk is loading.
      if (!host.isConnected) return
      viewer = engine.mountEnginePreview(host, car)
      host.querySelector('svg')?.remove()
      panel.querySelectorAll('button:disabled').forEach((b) => b.removeAttribute('disabled'))
    } catch {
      if (host.isConnected) live('.swap-rpm').textContent = '3D no disponible'
      return
    }
    const gas = live('.swap-gas')
    gas.onpointerdown = (e) => {
      gas.setPointerCapture(e.pointerId)
      ignition(true)
      viewer?.setGas(1)
    }
    gas.onpointerup = gas.onpointercancel = gas.onlostpointercapture = () => viewer?.setGas(0)
    gas.onkeydown = (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        ignition(true)
        viewer?.setGas(1)
      }
    }
    gas.onkeyup = gas.onblur = () => viewer?.setGas(0)
    const cleanup = new MutationObserver(() => {
      if (host.isConnected) return
      cleanup.disconnect()
      clearInterval(meter)
      viewer?.dispose()
      viewer = undefined
    })
    cleanup.observe(document.getElementById('ui')!, { childList: true })
  })
  // Keyboard activation via controller produces a click without pointer events.
  function rev() {
    if (!panel.querySelector('.swap-gas:focus-visible')) return
    ignition(true)
    viewer?.setGas(1)
    setTimeout(() => viewer?.setGas(0),450)
  }
  const modes = ['Rayos X','Exterior','Mecánica','Despiece']
  return '<section class="swap-viewer"><div class="swap-modes">' +
    ([1,0,2,3] as const).map((id) => btn(modes[id],() => mode(id),id === 1 ? 'selected' : '',
      'disabled data-mode="' + id + '" aria-pressed="' + (id === 1) + '"')).join('') +
    '</div><div class="swap-stage"><div class="swap-model">' + art + '</div>' +
    '<div class="swap-rpm"><b>0</b> RPM</div><div class="swap-tools">' +
    btn('+',() => viewer?.zoom(1.25),'','disabled aria-label="Acercar"') +
    btn('−',() => viewer?.zoom(.8),'','disabled aria-label="Alejar"') +
    btn('↺',() => viewer?.home(),'','disabled aria-label="Centrar motor"') +
    '</div></div><div class="swap-throttle">' +
    btn('Banco 3D' + icon('arrow',18), () => view(car), 'testmotor') +
    btn('Encender', () => ignition(!running), 'swap-start', 'disabled aria-pressed="false"') +
    btn('Acelerar', rev, 'swap-gas', 'disabled') + '</div></section>'
}
