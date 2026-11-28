export async function exportMap(container: HTMLDivElement) {
  const map = container.querySelector<HTMLElement>('.orbit-map')

  if (!map) {
    throw new Error('Carte introuvable')
  }

  const bounds = map.getBoundingClientRect()
  const width = bounds.width
  const height = bounds.height
  const padding = 24
  const header = 65
  const footer = 145
  const scale = 2

  const canvas = document.createElement('canvas')
  canvas.width = (width + padding * 2) * scale
  canvas.height = (height + header + footer) * scale

  const ctx = canvas.getContext('2d')

  if (!ctx) {
    throw new Error('Canvas indisponible')
  }

  ctx.scale(scale, scale)

  ctx.fillStyle = '#101b32'
  ctx.fillRect(0, 0, canvas.width / scale, canvas.height / scale)

  ctx.fillStyle = '#e8f0ff'
  ctx.font = 'bold 22px Arial'
  ctx.fillText('Orbit Track — Carte astronomique', padding, 38)

  ctx.save()
  ctx.translate(padding, header)

  ctx.beginPath()
  ctx.rect(0, 0, width, height)
  ctx.clip()

  ctx.fillStyle = '#080e1c'
  ctx.fillRect(0, 0, width, height)

  const tiles = Array.from(
    map.querySelectorAll<HTMLImageElement>(
      '.leaflet-tile-loaded'
    )
  ).filter((tile) => {
    const rect = tile.getBoundingClientRect()
    return rect.right > bounds.left &&
      rect.left < bounds.right &&
      rect.bottom > bounds.top &&
      rect.top < bounds.bottom
  })

  if (tiles.length === 0) {
    throw new Error('Les tuiles ne sont pas chargées')
  }



  for (const tile of tiles) {
    await tile.decode()

    const rect = tile.getBoundingClientRect()

    ctx.drawImage(
      tile,
      rect.left - bounds.left,
      rect.top - bounds.top,
      rect.width,
      rect.height
    )
  }

  // Application du thème sombre directement aux pixels.
  const image = ctx.getImageData(
    padding * scale,
    header * scale,
    Math.floor(width * scale),
    Math.floor(height * scale)
  )

  for (let i = 0; i < image.data.length; i += 4) {
    const r = image.data[i]
    const g = image.data[i + 1]
    const b = image.data[i + 2]

    const light = 0.299 * r + 0.587 * g + 0.114 * b
    const dark = (255 - light) * 0.65

    image.data[i] = Math.min(255, dark * 0.75 + 8)
    image.data[i + 1] = Math.min(255, dark * 0.90 + 14)
    image.data[i + 2] = Math.min(255, dark + 24)
  }

  ctx.putImageData(image, padding * scale, header * scale)

  const paths = map.querySelectorAll<SVGPathElement>(
    '.leaflet-overlay-pane svg path'
  )

  for (const path of paths) {
    const matrix = path.getScreenCTM()
    const data = path.getAttribute('d')

    if (!matrix || !data) continue

    ctx.save()

    ctx.transform(
      matrix.a,
      matrix.b,
      matrix.c,
      matrix.d,
      matrix.e - bounds.left,
      matrix.f - bounds.top
    )

    const shape = new Path2D(data)

    const fill = path.getAttribute('fill')
    const stroke = path.getAttribute('stroke')

    if (fill && fill !== 'none') {
      ctx.fillStyle = fill
      ctx.globalAlpha = Number(
        path.getAttribute('fill-opacity') ?? 1
      )
      ctx.fill(shape)
    }

    if (stroke && stroke !== 'none') {
      ctx.strokeStyle = stroke
      ctx.globalAlpha = Number(
        path.getAttribute('stroke-opacity') ?? 1
      )
      ctx.lineWidth = Number(
        path.getAttribute('stroke-width') ?? 1
      )
      ctx.stroke(shape)
    }

    ctx.restore()
  }

  ctx.restore()

  const legend = [
    { color: '#a78bfa', label: 'Phénomène astronomique' },
    { color: '#22d3ee', label: 'Lieu conseillé' },
    { color: '#f87171', label: 'Phénomène annulé' },
    { color: '#30244d', label: 'Zone de visibilité' },
  ]

  ctx.font = '14px Arial'

  let x = padding
  let y = header + height + 28

  for (const item of legend) {
    const itemWidth = ctx.measureText(item.label).width + 40

    if (x + itemWidth > width + padding && x > padding) {
      x = padding
      y += 24
    }

    ctx.beginPath()
    ctx.arc(x + 7, y - 5, 6, 0, Math.PI * 2)
    ctx.fillStyle = item.color
    ctx.fill()

    ctx.strokeStyle = '#a78bfa'
    ctx.lineWidth = 1
    ctx.stroke()

    ctx.fillStyle = '#a3b5d1'
    ctx.fillText(item.label, x + 20, y)

    x += itemWidth
  }

  ctx.fillStyle = '#a3b5d1'
  ctx.font = '12px Arial'

  ctx.fillText(
    'Date : ' + new Date().toLocaleDateString('fr-FR'),
    padding,
    header + height + 95
  )

  ctx.fillText(
    'Fond de carte : © OpenStreetMap contributors',
    padding,
    header + height + 112
  )

  ctx.fillText(
    'https://www.openstreetmap.org/copyright',
    padding,
    header + height + 129
  )

  return canvas.toDataURL('image/png')
}
