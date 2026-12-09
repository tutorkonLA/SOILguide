import './style.css'
import Lenis from 'lenis'
import { setProgress, finish } from './loader.js'

// รีโหลดแล้วกลับไปบนสุดเสมอ
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
window.scrollTo(0, 0)
window.addEventListener('beforeunload', () => window.scrollTo(0, 0))

const city = document.getElementById('city')
const sheet = document.getElementById('sheet')
const scrollCue = document.getElementById('scroll-cue')
const bottomNav = document.querySelector('.bottom-nav')
const showcase = document.getElementById('showcase')
const knowledgeQuiz = document.getElementById('knowledge-quiz')
const quizResult = document.getElementById('quiz-result')

/* ---------- ค่าปรับแต่ง ---------- */
const ZOOM_MAX = 1.2      // ซูมเพิ่มสุดทาง (1.2 = ใหญ่ขึ้น 2.2 เท่า)
const MOUSE_PX = 30       // เมาส์ขยับภาพสูงสุดกี่ px
const DROP_VH = 6         // ภาพเลื่อนลงกี่ vh ตอนซูม (ให้ความรู้สึกกล้องไล่ขึ้น)

/* ---------- เลื่อนหน้า ---------- */
const TOTAL = () => window.innerHeight * 3
let progress = 0
let smoothProgress = 0

const lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1.8, smoothWheel: true })
lenis.stop()
lenis.scrollTo(0, { immediate: true })

function updateScroll() {
  progress = Math.min(Math.max(window.scrollY / TOTAL(), 0), 1)
  scrollCue?.classList.toggle('is-hidden', window.scrollY > 80)
}
function updateSheetOffset() {
  if (sheet && bottomNav) sheet.style.marginTop = `-${bottomNav.offsetHeight}px`
}
window.addEventListener('scroll', updateScroll, { passive: true })
window.addEventListener('resize', () => {
  updateSheetOffset()
  updateScroll()
})
updateSheetOffset()
updateScroll()

scrollCue?.addEventListener('click', () => {
  if (!showcase) return
  const top = showcase.getBoundingClientRect().top + window.scrollY - (bottomNav?.offsetHeight ?? 0)
  lenis.scrollTo(top, { duration: 1.1 })
})

document.querySelectorAll('.bottom-nav a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'))
    if (!target) return
    event.preventDefault()
    const top = target.getBoundingClientRect().top + window.scrollY - (bottomNav?.offsetHeight ?? 0)
    lenis.scrollTo(top, { duration: 0.7 })
  })
})

knowledgeQuiz?.addEventListener('submit', (event) => {
  event.preventDefault()
  const formData = new FormData(knowledgeQuiz)
  const answers = [
    { key: 'q1', correct: 'lab', explanation: 'ผลตรวจที่เชื่อถือได้ต้องมาจากการเก็บตัวอย่างและวิธีวิเคราะห์ที่ตรงกับสารเป้าหมาย' },
    { key: 'q2', correct: 'dust', explanation: 'ฝุ่นหรือดินปนเปื้อนอาจเข้าสู่ร่างกายจากมือ อาหาร หรือการหายใจ โดยเด็กเป็นกลุ่มที่ควรป้องกัน' },
    { key: 'q3', correct: 'reduceMobility', explanation: 'การตรึงช่วยลดการเคลื่อนที่หรือการดูดซึมของโลหะ แต่ไม่ได้กำจัดธาตุโลหะออกจากดิน' },
    { key: 'q4', correct: 'restrictNotify', explanation: 'การกันคนออกจากพื้นที่และขอคำแนะนำช่วยลดการสัมผัสและป้องกันการกระจายของสาร' }
  ]
  const unanswered = answers.filter(({ key }) => !formData.has(key))

  if (unanswered.length > 0) {
    quizResult.textContent = `กรุณาตอบให้ครบทั้ง ${answers.length} ข้อก่อนตรวจคำตอบ`
    return
  }

  let score = 0
  const feedback = answers.map(({ key, correct, explanation }, index) => {
    const isCorrect = formData.get(key) === correct
    if (isCorrect) score += 1
    return `${index + 1}. ${isCorrect ? 'ถูก' : 'ทบทวน'} — ${explanation}`
  })

  quizResult.textContent = `ได้ ${score}/${answers.length} คะแนน\n${feedback.join('\n')}`
})

/* ---------- เมาส์ (ซ้ายขวาอย่างเดียว) ---------- */
const mouse = { x: 0 }
const smooth = { x: 0 }
window.addEventListener('mousemove', (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1
})

/* ---------- วนอนิเมชัน ---------- */
function animate(time) {
  requestAnimationFrame(animate)
  lenis.raf(time)

  smooth.x += (mouse.x - smooth.x) * 0.05
  smoothProgress += (progress - smoothProgress) * 0.1

  const e = smoothProgress * smoothProgress * (3 - 2 * smoothProgress) // smoothstep

  const scale = 1 + e * ZOOM_MAX
  const x = -smooth.x * MOUSE_PX
  const y = e * DROP_VH

  city.style.transform = `translate3d(${x}px, ${y}vh, 0) scale(${scale})`
}
requestAnimationFrame(animate)

/* ---------- Loading ---------- */
setProgress(0.4)
city.decode()
  .catch((err) => console.error(err))
  .finally(() => finish().then(() => lenis.start()))