const wrap = document.getElementById('loader')
const label = document.getElementById('loader-label')
const cv = document.getElementById('loader-canvas')
const ctx = cv.getContext('2d')

const CELL = 20 // ขนาดพิกเซล (ใหญ่ = หยาบขึ้น)

let cols, rows, heights, rnd
let target = 0, shown = 0
let finishing = false
let dissolve = -1
let onDone = null

function build() {
  cv.width = window.innerWidth
  cv.height = window.innerHeight
  cols = Math.ceil(cv.width / CELL)
  rows = Math.ceil(cv.height / CELL)
  rnd = Float32Array.from({ length: cols * rows }, Math.random)

  const mid = cols / 2
  heights = []
  for (let c = 0; c < cols; c++) {
    const d = Math.abs(c - mid)
    let h
    if (d < 9) {
      h = 0.9 - Math.floor(d / 3) * 0.06                       // หอสูงกลางจอ
    } else {
      const b = Math.floor(c / 4)
      h = 0.12 + 0.2 * Math.abs(Math.sin(b * 1.7))              // เมืองเตี้ยสองข้าง
    }
    heights.push(Math.round(h * rows))
  }
}

function draw() {
  ctx.clearRect(0, 0, cv.width, cv.height)
  ctx.fillStyle = '#0000ff'
  for (let c = 0; c < cols; c++) {
    for (let k = 0; k < heights[c]; k++) {
      if (k / rows > shown * 0.92) break                        // ค่อยๆ ขึ้นจากล่าง
      const r = rows - 1 - k
      if (dissolve >= 0 && rnd[r * cols + c] < dissolve) continue // สลายทีละก้อน
      ctx.fillRect(c * CELL, r * CELL, CELL, CELL)
    }
  }
}

function loop() {
  shown += (target - shown) * 0.08

  if (finishing && dissolve < 0 && shown > 0.98) {
    dissolve = 0
    label.style.display = 'none'
  }
  if (dissolve >= 0) {
    dissolve += 0.02                                            // ความเร็วสลาย
    if (dissolve >= 1.05) {
      wrap.remove()
      onDone && onDone()
      return
    }
  } else {
    label.textContent = `Loading... ${Math.round(shown * 100)}%`
  }

  draw()
  requestAnimationFrame(loop)
}

export function setProgress(p) {
  target = Math.max(target, Math.min(p, 0.98))
}

export function finish() {
  finishing = true
  target = 1
  return new Promise((resolve) => { onDone = resolve })
}

window.addEventListener('resize', build)
build()
loop()