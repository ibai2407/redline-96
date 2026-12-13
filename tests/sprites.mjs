import { chromium } from 'playwright'
import { strict as assert } from 'node:assert'
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {})
try {
  const page = await browser.newPage()
  await page.goto(process.env.DEV_URL || 'http://localhost:3000/')
  const result = await page.evaluate(async () => {
    const { drawCar } = await import('/src/sprite.ts')
    const { createCar } = await import('/src/state.ts')
    const { cars } = await import('/src/physics.ts')
    const canvas = document.createElement('canvas')
    canvas.width = 248
    canvas.height = 96
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    function image(car) {
      ctx.clearRect(0, 0, 248, 96)
      drawCar(ctx, car, 124, 86, 224)
      return canvas.toDataURL()
    }
    const styles = new Set(),
      dupes = []
    for (const { id } of cars) {
      const car = createCar(id)
      car.look.color = '#ed2835'
      styles.add(image(car))
      for (const field of Object.keys(car.look)) {
        const values =
          field === 'plate'
            ? ['', 'ABC', 'DEF']
            : field === 'color'
              ? ['#ed2835', '#fffafa', '#0088ff']
              : [0, 1, 2]
        const options = new Set(
          values.map((value) => image({ ...car, look: { ...car.look, [field]: value } })),
        )
        if (options.size !== 3) dupes.push([id, field])
      }
    }
    return { models: cars.length, styles: styles.size, dupes }
  })
  console.log(result)
  assert.equal(result.models, result.styles)
  assert.deepEqual(result.dupes, [])
} finally {
  await browser.close()
}
