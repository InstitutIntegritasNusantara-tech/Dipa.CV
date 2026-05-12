// ════════════════════════════════════════
//  SOUND ENGINE (Web Audio API)
// ════════════════════════════════════════

let audioCtx = null

function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)()
  return audioCtx
}

function playTone(freq, type, duration, vol) {
  try {
    const ctx = getAudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.type = type || 'sine'
    osc.frequency.setValueAtTime(freq, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(freq * 0.8, ctx.currentTime + duration)
    gain.gain.setValueAtTime(vol || 0.08, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + duration)
  } catch(e) {}
}

// Sound: hover kartu — nada emas lembut
function soundHover()  { playTone(880, 'sine',     0.15, 0.06) }
// Sound: klik tombol
function soundClick()  { playTone(660, 'triangle', 0.1,  0.1)  }
// Sound: form sukses
function soundSuccess() {
  playTone(523, 'sine', 0.15, 0.1)
  setTimeout(() => playTone(659, 'sine', 0.15, 0.1), 150)
  setTimeout(() => playTone(784, 'sine', 0.3,  0.1), 300)
}
// Sound: toggle tema
function soundToggle() { playTone(440, 'sine', 0.1, 0.07) }
// Sound: copy link
function soundCopy()   { playTone(1046, 'sine', 0.12, 0.08) }


// ════════════════════════════════════════
//  LOADING SCREEN
// ════════════════════════════════════════

const loader     = document.getElementById('loader')
const loaderFill = document.querySelector('.loader-fill')
const loaderPct  = document.querySelector('.loader-pct')

let progress = 0
const loadInterval = setInterval(() => {
  progress += Math.random() * 12
  if (progress >= 100) {
    progress = 100
    clearInterval(loadInterval)
    setTimeout(() => {
      loader.classList.add('hide')
      setTimeout(() => {
        loader.style.display = 'none'
        startTyping()  // mulai typing setelah loader selesai
      }, 800)
    }, 400)
  }
  loaderFill.style.width = progress + '%'
  loaderPct.textContent  = Math.floor(progress) + '%'
}, 80)


// ════════════════════════════════════════
//  TYPING ANIMATION
// ════════════════════════════════════════

function startTyping() {
  const el     = document.getElementById('typed-name')
  const text   = 'Arka Satya Andipa'
  const cursor = document.createElement('span')
  cursor.className = 'typing-cursor'
  el.appendChild(cursor)

  let i = 0
  const type = () => {
    if (i < text.length) {
      el.insertBefore(document.createTextNode(text[i]), cursor)
      playTone(400 + i * 20, 'sine', 0.05, 0.03)  // suara ketik
      i++
      setTimeout(type, 80)
    }
  }
  setTimeout(type, 500)
}


// ════════════════════════════════════════
//  CUSTOM CURSOR
// ════════════════════════════════════════

const cursor      = document.getElementById('cursor')
const cursorTrail = document.getElementById('cursor-trail')
let mouseX = 0, mouseY = 0, trailX = 0, trailY = 0

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX; mouseY = e.clientY
  cursor.style.left = mouseX + 'px'
  cursor.style.top  = mouseY + 'px'
})

function animateTrail() {
  trailX += (mouseX - trailX) * 0.12
  trailY += (mouseY - trailY) * 0.12
  cursorTrail.style.left = trailX + 'px'
  cursorTrail.style.top  = trailY + 'px'
  requestAnimationFrame(animateTrail)
}
animateTrail()


// ════════════════════════════════════════
//  TOAST NOTIFIKASI
// ════════════════════════════════════════

function showToast(msg) {
  const toast = document.getElementById('toast')
  toast.textContent = msg
  toast.classList.add('show')
  setTimeout(() => toast.classList.remove('show'), 3000)
}


// ════════════════════════════════════════
//  DARK / LIGHT MODE TOGGLE
// ════════════════════════════════════════

const themeBtn = document.getElementById('theme-toggle')
let isDark = true

themeBtn.addEventListener('click', () => {
  isDark = !isDark
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
  themeBtn.textContent = isDark ? '🌙' : '☀️'
  soundToggle()
  showToast(isDark ? '🌙 Mode Gelap aktif' : '☀️ Mode Terang aktif')
})


// ════════════════════════════════════════
//  SHARE BUTTONS
// ════════════════════════════════════════

const pageUrl   = encodeURIComponent(window.location.href)
const pageTitle = encodeURIComponent('Portfolio Arka Satya Andipa — Frontend Developer')

document.getElementById('share-twitter').href =
  `https://twitter.com/intent/tweet?text=${pageTitle}&url=${pageUrl}`

document.getElementById('share-linkedin').href =
  `https://www.linkedin.com/sharing/share-offsite/?url=${pageUrl}`

document.getElementById('share-wa').href =
  `https://wa.me/?text=${pageTitle}%20${pageUrl}`

document.getElementById('share-copy').addEventListener('click', () => {
  navigator.clipboard.writeText(window.location.href).then(() => {
    soundCopy()
    showToast('🔗 Link berhasil disalin!')
  })
})

// Sound pada semua share btn
document.querySelectorAll('.share-btn').forEach(btn => {
  btn.addEventListener('mouseenter', soundHover)
  btn.addEventListener('click', soundClick)
})


// ════════════════════════════════════════
//  SOUND PADA KARTU & TOMBOL
// ════════════════════════════════════════

document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('mouseenter', soundHover)
})

document.querySelectorAll('.btn, .btn-cv').forEach(btn => {
  btn.addEventListener('click', soundClick)
})

document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('mouseenter', () => playTone(660, 'sine', 0.08, 0.04))
})


// ════════════════════════════════════════
//  THREE.JS SETUP
// ════════════════════════════════════════

const canvas = document.querySelector('#webgl')
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setClearColor(0x080808)

const scene  = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100)
camera.position.z = 5
camera.position.y = -0.3


// ════════════════════════════════════════
//  CAHAYA
// ════════════════════════════════════════

scene.add(new THREE.AmbientLight(0xfff5e0, 0.3))

const goldLight1 = new THREE.PointLight(0xc9a84c, 2, 20)
goldLight1.position.set(3, 3, 3)
scene.add(goldLight1)

const goldLight2 = new THREE.PointLight(0xc9a84c, 1.5, 20)
goldLight2.position.set(-3, -2, 2)
scene.add(goldLight2)

const goldLight3 = new THREE.PointLight(0xffaa00, 1, 20)
goldLight3.position.set(0, -3, 4)
scene.add(goldLight3)

const rimLight = new THREE.PointLight(0xc9a84c, 1, 15)
rimLight.position.set(-2, 2, -3)
scene.add(rimLight)


// ════════════════════════════════════════
//  PERMATA EMAS GELAP
// ════════════════════════════════════════

const matGold = new THREE.MeshPhongMaterial({
  color:     0x4a3800,
  specular:  0xc9a84c,
  shininess: 60,
})

const topMesh = new THREE.Mesh(new THREE.CylinderGeometry(0, 1.1, 0.9, 8, 1), matGold)
topMesh.position.y = 0.45

const midMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.9, 0.4, 8, 1), matGold)
midMesh.position.y = 0

const botMesh = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.4, 8, 1), matGold)
botMesh.position.y = -0.9
botMesh.rotation.x = Math.PI

const girdleMat = new THREE.MeshPhongMaterial({ color: 0xc9a84c, specular: 0xffd700, shininess: 120 })
const girdle = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.025, 8, 8), girdleMat)
girdle.position.y = 0

const crystal = new THREE.Group()
crystal.add(topMesh, midMesh, botMesh, girdle)
crystal.position.set(2.0, 0.2, 0)
scene.add(crystal)


// ════════════════════════════════════════
//  PARTIKEL BULAT
// ════════════════════════════════════════

function makeCircleTexture() {
  const size = 64
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')
  const gradient = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2)
  gradient.addColorStop(0,   'rgba(201,168,76,1)')
  gradient.addColorStop(0.4, 'rgba(201,168,76,0.6)')
  gradient.addColorStop(1,   'rgba(0,0,0,0)')
  ctx.fillStyle = gradient
  ctx.beginPath()
  ctx.arc(size/2, size/2, size/2, 0, Math.PI * 2)
  ctx.fill()
  return new THREE.CanvasTexture(c)
}

const circleTexture = makeCircleTexture()

const pGeo1 = new THREE.BufferGeometry()
const pPos1 = new Float32Array(3000 * 3)
for (let i = 0; i < 3000 * 3; i++) pPos1[i] = (Math.random() - 0.5) * 40
pGeo1.setAttribute('position', new THREE.BufferAttribute(pPos1, 3))
const particles1 = new THREE.Points(pGeo1, new THREE.PointsMaterial({
  size: 0.07, map: circleTexture,
  transparent: true, opacity: 0.45,
  alphaTest: 0.01, depthWrite: false
}))
scene.add(particles1)

const pGeo2 = new THREE.BufferGeometry()
const pPos2 = new Float32Array(100 * 3)
for (let i = 0; i < 100 * 3; i++) pPos2[i] = (Math.random() - 0.5) * 4
pGeo2.setAttribute('position', new THREE.BufferAttribute(pPos2, 3))
const particles2 = new THREE.Points(pGeo2, new THREE.PointsMaterial({
  size: 0.09, map: circleTexture,
  transparent: true, opacity: 0.7,
  alphaTest: 0.01, depthWrite: false
}))
particles2.position.set(2.0, 0.2, 0)
scene.add(particles2)


// ════════════════════════════════════════
//  PARALLAX
// ════════════════════════════════════════

let targetX = 0, targetY = 0
document.addEventListener('mousemove', (e) => {
  targetX = (e.clientX / window.innerWidth  - 0.5) * 0.6
  targetY = (e.clientY / window.innerHeight - 0.5) * 0.6
})


// ════════════════════════════════════════
//  DRAG TO ROTATE
// ════════════════════════════════════════

let isDragging = false, prevMouse = { x:0, y:0 }

canvas.addEventListener('mousedown', (e) => { isDragging = true; prevMouse = { x:e.clientX, y:e.clientY } })
window.addEventListener('mouseup',   () => { isDragging = false })
window.addEventListener('mousemove', (e) => {
  if (!isDragging) return
  crystal.rotation.y += (e.clientX - prevMouse.x) * 0.008
  crystal.rotation.x += (e.clientY - prevMouse.y) * 0.008
  prevMouse = { x:e.clientX, y:e.clientY }
})


// ════════════════════════════════════════
//  ANIMATION LOOP
// ════════════════════════════════════════

function animate() {
  requestAnimationFrame(animate)
  const t = Date.now() * 0.001

  crystal.rotation.y += 0.005
  crystal.rotation.x += 0.001

  crystal.position.x += (2.0 + targetX * 2   - crystal.position.x) * 0.05
  crystal.position.y += (0.2 + targetY * -1.5 - crystal.position.y) * 0.05
  crystal.position.y += Math.sin(t * 0.8) * 0.002

  particles2.position.x = crystal.position.x
  particles2.position.y = crystal.position.y
  particles2.rotation.y += 0.008

  particles1.rotation.y += 0.0002

  goldLight1.position.x = Math.sin(t * 0.7) * 3 + 2
  goldLight1.position.y = Math.cos(t * 0.5) * 2 + 1
  goldLight2.position.x = Math.cos(t * 0.6) * 3 - 1
  goldLight2.position.y = Math.sin(t * 0.4) * 2

  renderer.render(scene, camera)
}
animate()


// ════════════════════════════════════════
//  RESPONSIVE
// ════════════════════════════════════════

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})


// ════════════════════════════════════════
//  NAVBAR SCROLL
// ════════════════════════════════════════

const navbar = document.getElementById('navbar')
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50)
})


// ════════════════════════════════════════
//  INTERSECTION OBSERVER
// ════════════════════════════════════════

const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible') })
}, { threshold: 0.15 })

document.querySelectorAll('.card, .timeline-item, .reveal').forEach(el => observer.observe(el))

const skillObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.querySelectorAll('.skill-fill').forEach(bar => {
        bar.style.width = bar.dataset.width + '%'
      })
    }
  })
}, { threshold: 0.3 })

const skillSection = document.querySelector('.skill-bars')
if (skillSection) skillObserver.observe(skillSection)


// ════════════════════════════════════════
//  FORM CONTACT
// ════════════════════════════════════════

function handleSubmit(e) {
  e.preventDefault()
  soundSuccess()
  const s = document.getElementById('form-success')
  s.style.display = 'block'
  showToast('✅ Pesan terkirim!')
  e.target.reset()
  setTimeout(() => s.style.display = 'none', 4000)
}
