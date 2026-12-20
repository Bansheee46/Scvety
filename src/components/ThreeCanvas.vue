<template>
  <canvas ref="canvasRef" id="webgl-canvas"></canvas>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import * as THREE from 'three'
import gsap from 'gsap'

const props = defineProps({
  currentPage: {
    type: String,
    default: 'main'
  }
})

const emit = defineEmits(['scene-ready'])

const canvasRef = ref(null)

const sceneState = reactive({
  waveAmp: 0.15,
  rotSpeed: 1.0,
  pSpeed: 0.015,
  ripple: 0,
  coreGlow: 0.4
})

const camBase = reactive({ x: 0, y: 0, z: 16 })
const targetX = ref(0)
const targetY = ref(0)

let scene, camera, renderer, clock
let blob, blobGeo, blobPos, blobOriginal, core, coreMat
let ringsGroup, particles, pGeo, pOff, pCount
let orb1, orb2, orb3, dirLight, mouseLight
let animFrameId = null

function tweenColor(material, targetHexStr, duration) {
  const c = new THREE.Color(targetHexStr)
  gsap.to(material.color, { r: c.r, g: c.g, b: c.b, duration, ease: 'power2.inOut' })
}

function triggerRipple(isStrong = false) {
  const power = isStrong ? 1.5 : 0.6
  gsap.fromTo(sceneState, { ripple: power }, { ripple: 0, duration: 1.5, ease: 'elastic.out(1, 0.3)' })
  gsap.fromTo(coreMat, { emissiveIntensity: 2.0 }, { emissiveIntensity: sceneState.coreGlow, duration: 1.0, ease: 'power2.out' })
}

function animate() {
  animFrameId = requestAnimationFrame(animate)
  const time = clock.getElapsedTime()

  // Deform blob
  const currentWave = sceneState.waveAmp + sceneState.ripple
  const v = new THREE.Vector3()
  for (let i = 0; i < blobPos.count; i++) {
    v.copy(blobOriginal[i])
    const w1 = Math.sin(v.x * 1.5 + time * 1.5) * currentWave
    const w2 = Math.cos(v.y * 1.5 + time * 1.2) * currentWave
    const w3 = Math.sin(v.z * 1.5 + time * 1.0) * currentWave
    v.normalize().multiplyScalar(3.5 + w1 + w2 + w3)
    blobPos.setXYZ(i, v.x, v.y, v.z)
  }
  blobPos.needsUpdate = true
  blobGeo.computeVertexNormals()

  // Rotate elements
  blob.rotation.y += 0.003 * sceneState.rotSpeed
  blob.rotation.z += 0.002 * sceneState.rotSpeed
  core.rotation.x += 0.01 * sceneState.rotSpeed
  core.rotation.y += 0.01 * sceneState.rotSpeed
  ringsGroup.children.forEach((r, i) => {
    r.rotation.x += 0.001 * (i + 1) * sceneState.rotSpeed
    r.rotation.y += 0.002 * (i % 2 === 0 ? 1 : -1) * sceneState.rotSpeed
  })

  // Animate orbs
  orb1.position.x = Math.sin(time * 0.3) * 8
  orb1.position.y = Math.cos(time * 0.5) * 5
  orb2.position.x = Math.cos(time * 0.2) * 10
  orb2.position.z = Math.sin(time * 0.4) * 6 - 8
  orb3.position.y = Math.sin(time * 0.6) * 7

  // Animate particles
  const pos = pGeo.attributes.position.array
  for (let i = 0; i < pCount; i++) {
    const idx = i * 3
    pos[idx + 1] += sceneState.pSpeed
    pos[idx] += Math.sin(time + pOff[i]) * 0.01
    pos[idx + 2] += Math.cos(time + pOff[i]) * 0.01
    if (pos[idx + 1] > 10) pos[idx + 1] = -10
  }
  pGeo.attributes.position.needsUpdate = true

  // Smooth camera follow
  camera.position.x += ((camBase.x + targetX.value * 1.5) - camera.position.x) * 0.05
  camera.position.y += ((camBase.y + targetY.value * 1.5) - camera.position.y) * 0.05
  camera.position.z += (camBase.z - camera.position.z) * 0.05
  camera.lookAt(0, 0, 0)

  renderer.render(scene, camera)
}

function onResize() {
  if (!camera || !renderer) return
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
}

function onMouseMove(e) {
  targetX.value = (e.clientX / window.innerWidth) * 2 - 1
  targetY.value = -(e.clientY / window.innerHeight) * 2 + 1
  gsap.to(mouseLight.position, { x: targetX.value * 10, y: targetY.value * 10, duration: 1, ease: 'power2.out' })
}

function onMouseDown(e) {
  if (!e.target.closest('.cart-panel') && !e.target.closest('nav')) {
    triggerRipple()
  }
}

function openPage(pageId) {
  // Scene state transitions
  gsap.to(sceneState, { waveAmp: 0.6, rotSpeed: 6.0, pSpeed: 0.15, duration: 0.8, yoyo: true, repeat: 1, ease: 'power2.inOut' })

  let colors = []
  if (pageId === 'catalog') {
    colors = ['#ffffff', '#aaddff', '#4488ff']
    gsap.to(camBase, { x: 6, y: 0, z: 20, duration: 2, ease: 'power3.inOut' })
  } else if (pageId === 'studio') {
    colors = ['#ff5500', '#ffaa00', '#ff2255']
    gsap.to(camBase, { x: 0, y: 0, z: 4.5, duration: 2.5, ease: 'power3.inOut' })
  } else if (pageId === 'delivery') {
    colors = ['#00ff88', '#00ccff', '#ffffff']
    gsap.to(camBase, { x: 0, y: 0, z: 4.5, duration: 2.5, ease: 'power3.inOut' })
  }

  if (colors.length === 3) {
    tweenColor(orb1.material, colors[0], 2)
    tweenColor(orb2.material, colors[1], 2)
    tweenColor(orb3.material, colors[2], 2)
    tweenColor(dirLight, colors[0], 2)
  }
}

function closeAllPages() {
  gsap.to(sceneState, { waveAmp: 0.6, rotSpeed: 6.0, pSpeed: 0.15, duration: 0.8, yoyo: true, repeat: 1, ease: 'power2.inOut' })
  tweenColor(orb1.material, '#ffaa00', 2)
  tweenColor(orb2.material, '#00ccff', 2)
  tweenColor(orb3.material, '#ff0066', 2)
  tweenColor(dirLight, '#ffffff', 2)
  gsap.to(camBase, { x: 0, y: 0, z: 16, duration: 2, ease: 'power3.inOut' })
}

// Watch page changes and trigger scene transitions
watch(() => props.currentPage, (newPage, oldPage) => {
  if (newPage === oldPage) return
  if (newPage === 'main') {
    closeAllPages()
  } else {
    openPage(newPage)
  }
})

defineExpose({ triggerRipple })

onMounted(async () => {
  await nextTick()
  const canvas = canvasRef.value
  if (!canvas) return

  // Scene
  scene = new THREE.Scene()

  // Camera
  camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100)
  camera.position.set(camBase.x, camBase.y, camBase.z)

  // Renderer
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.2

  clock = new THREE.Clock()

  // Materials
  const pureGlass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0.05, roughness: 0.02,
    transmission: 1.0, ior: 1.52, thickness: 5.0,
    clearcoat: 1.0, clearcoatRoughness: 0.05
  })
  const frostGlass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0.1, roughness: 0.2,
    transmission: 0.8, ior: 1.4, thickness: 1.0
  })

  // Core
  coreMat = new THREE.MeshPhysicalMaterial({
    color: 0xffe6f0, emissive: 0xffaa00,
    emissiveIntensity: sceneState.coreGlow,
    transmission: 0.9, roughness: 0.1
  })
  core = new THREE.Mesh(new THREE.SphereGeometry(1.2, 64, 64), coreMat)
  scene.add(core)

  // Blob (deformable sphere)
  blobGeo = new THREE.SphereGeometry(3.5, 128, 128)
  blobOriginal = []
  blobPos = blobGeo.attributes.position
  for (let i = 0; i < blobPos.count; i++) {
    const vec = new THREE.Vector3()
    vec.fromBufferAttribute(blobPos, i)
    blobOriginal.push(vec.clone())
  }
  blob = new THREE.Mesh(blobGeo, pureGlass)
  scene.add(blob)

  // Rings
  ringsGroup = new THREE.Group()
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(5.0 + i * 0.8, 0.03, 32, 100),
      frostGlass
    )
    ring.rotation.x = Math.random() * Math.PI
    ring.rotation.y = Math.random() * Math.PI
    ringsGroup.add(ring)
  }
  scene.add(ringsGroup)

  // Orbs (colored background spheres)
  orb1 = new THREE.Mesh(
    new THREE.SphereGeometry(3, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xffaa00 })
  )
  orb1.position.set(-6, 4, -8)
  scene.add(orb1)

  orb2 = new THREE.Mesh(
    new THREE.SphereGeometry(4, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0x00ccff })
  )
  orb2.position.set(7, -3, -10)
  scene.add(orb2)

  orb3 = new THREE.Mesh(
    new THREE.SphereGeometry(2, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xff0066 })
  )
  orb3.position.set(-2, -6, -6)
  scene.add(orb3)

  // Particles
  pCount = 800
  pGeo = new THREE.BufferGeometry()
  const pPosArr = new Float32Array(pCount * 3)
  pOff = new Float32Array(pCount)
  for (let i = 0; i < pCount; i++) {
    pPosArr[i * 3] = (Math.random() - 0.5) * 20
    pPosArr[i * 3 + 1] = (Math.random() - 0.5) * 20
    pPosArr[i * 3 + 2] = (Math.random() - 0.5) * 15 - 5
    pOff[i] = Math.random() * Math.PI * 2
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPosArr, 3))
  pGeo.setAttribute('aOffset', new THREE.BufferAttribute(pOff, 1))
  particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
    size: 0.08, color: 0xffffff, transparent: true,
    opacity: 0.6, blending: THREE.AdditiveBlending
  }))
  scene.add(particles)

  // Lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.5))
  dirLight = new THREE.DirectionalLight(0xffffff, 2)
  dirLight.position.set(5, 10, 7)
  scene.add(dirLight)
  mouseLight = new THREE.PointLight(0xffffff, 1, 15)
  scene.add(mouseLight)

  // Listeners
  window.addEventListener('resize', onResize)
  document.addEventListener('mousemove', onMouseMove)
  document.addEventListener('mousedown', onMouseDown)

  // Initial intro animation
  const tl = gsap.timeline()
  tl.fromTo(camBase, { z: 40 }, { z: 16, duration: 3, ease: 'power3.inOut' }, 0)
  ringsGroup.children.forEach((ring, index) => {
    gsap.fromTo(ring.scale, { x: 0, y: 0, z: 0 }, {
      x: 1, y: 1, z: 1, duration: 2.5,
      ease: 'power3.out', delay: index * 0.2
    })
  })

  emit('scene-ready')
  animate()
})

onBeforeUnmount(() => {
  if (animFrameId) cancelAnimationFrame(animFrameId)
  window.removeEventListener('resize', onResize)
  document.removeEventListener('mousemove', onMouseMove)
  document.removeEventListener('mousedown', onMouseDown)
  if (renderer) renderer.dispose()
})
</script>

<style scoped>
canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}
</style>
