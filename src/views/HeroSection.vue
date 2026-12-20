<template>
  <div id="page-main" :class="{ hidden: currentPage !== 'main' }">
    <div class="main-content">
      <h1
        class="hero-title parallax-elem magnetic interactive"
        data-speed="0.04"
        @click="$emit('ripple', true)"
      >
        <span>Botanical</span><span class="italic">Boutique</span>
      </h1>
      <div class="product-card-hero parallax-elem interactive tilt-card" data-speed="-0.03">
        <span class="badge" style="transform: translateZ(20px); display: block;">Букет дня</span>
        <h2 class="product-name" style="transform: translateZ(30px);">Хрустальный Пион</h2>
        <p class="product-desc" style="font-size: 0.85rem; line-height: 1.5; color: rgba(26, 26, 36, 0.7); margin-bottom: 20px; transform: translateZ(20px);">
          Невесомая композиция из редких сортов роз, пионов и эвкалипта.
        </p>
        <div class="product-footer" style="transform: translateZ(25px);">
          <span class="product-price">12 500 ₽</span>
          <button
            class="btn magnetic interactive"
            @click.stop="addToCart({ id: 1, name: 'Хрустальный Пион', price: 12500 })"
          >В корзину</button>
        </div>
      </div>
    </div>
    <div class="footer-ui parallax-elem" data-speed="-0.03">
      <div class="fs-btn magnetic interactive" @click="toggleFullScreen">
        <div class="fs-icon"></div> Фулскрин
      </div>
      <a href="#" class="explore-btn magnetic interactive" @click.prevent="openPage('studio')">Концепция</a>
    </div>
  </div>
</template>

<script setup>
import { onMounted, nextTick } from 'vue'
import gsap from 'gsap'
import { useStore } from '../store/cart.js'

const { currentPage, addToCart, openPage } = useStore()

defineEmits(['ripple'])

function toggleFullScreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {})
  } else {
    document.exitFullscreen?.()
  }
}

onMounted(async () => {
  await nextTick()

  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect()
      const x = e.clientX - rect.left - rect.width / 2
      const y = e.clientY - rect.top - rect.height / 2
      gsap.to(btn, { x: x * 0.4, y: y * 0.4, duration: 0.3, ease: 'power2.out' })
    })
    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' })
    })
  })

  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -5
      const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 5
      card.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`
    })
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)'
    })
  })

  document.addEventListener('mousemove', (e) => {
    if (currentPage.value !== 'main') return
    document.querySelectorAll('.parallax-elem').forEach(el => {
      const speed = parseFloat(el.getAttribute('data-speed'))
      el.style.transform = `translate(${(window.innerWidth - e.pageX * speed) / 100}px, ${(window.innerHeight - e.pageY * speed) / 100}px)`
    })
  })
})
</script>

<style scoped>
#page-main {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 10;
  padding: 3vw 4vw;
  display: flex;
  flex-direction: column;
  justify-content: center;
  pointer-events: none;
  transition: opacity 0.6s ease, transform 0.6s ease;
  opacity: 1;
}

#page-main.hidden {
  opacity: 0;
  pointer-events: none;
}

.main-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.hero-title {
  font-family: 'Cormorant Garamond', serif;
  font-size: clamp(3.5rem, 9vw, 10rem);
  line-height: 0.85;
  letter-spacing: -0.02em;
  font-weight: 300;
  color: rgba(26, 26, 36, 0.95);
  text-shadow: 4px 4px 20px rgba(255, 255, 255, 0.9);
  pointer-events: auto;
}

.hero-title span {
  display: block;
  text-transform: uppercase;
}

.hero-title .italic {
  font-style: italic;
  padding-left: 5vw;
  letter-spacing: 0.02em;
  text-transform: none;
}

.product-card-hero {
  width: 340px;
  padding: 35px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 40px 60px rgba(0, 0, 0, 0.03);
  pointer-events: auto;
  transform-style: preserve-3d;
}

.badge {
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 2px;
  color: #ff4081;
  font-weight: 600;
  margin-bottom: 15px;
}

.product-name {
  font-family: 'Cormorant Garamond', serif;
  font-size: 2.2rem;
  line-height: 1;
  margin-bottom: 15px;
  font-style: italic;
}

.product-desc {
  font-size: 0.85rem;
  line-height: 1.6;
  color: rgba(26, 26, 36, 0.8);
  margin-bottom: 25px;
  flex-grow: 1;
}

.product-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid rgba(255, 255, 255, 0.3);
  padding-top: 20px;
}

.product-price {
  font-size: 1.3rem;
  font-weight: 500;
  font-family: 'Cormorant Garamond', serif;
}

.btn {
  background: #1a1a24;
  color: #fff;
  border: none;
  padding: 12px 24px;
  border-radius: 30px;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.btn:hover {
  background: #ff4081;
  box-shadow: 0 10px 20px rgba(255, 64, 129, 0.3);
}

.footer-ui {
  position: absolute;
  bottom: 3vw;
  left: 4vw;
  right: 4vw;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  pointer-events: none;
}

.fs-btn {
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 3px;
  font-weight: 600;
  pointer-events: auto;
  opacity: 0.5;
  transition: opacity 0.3s;
  display: flex;
  align-items: center;
  gap: 10px;
}

.fs-btn:hover {
  opacity: 1;
}

.fs-icon {
  width: 12px;
  height: 12px;
  border: 1px solid #1a1a24;
  position: relative;
}

.explore-btn {
  width: 130px;
  height: 130px;
  border-radius: 50%;
  border: 1px solid rgba(26, 26, 36, 0.15);
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  display: flex;
  justify-content: center;
  align-items: center;
  font-family: 'Cormorant Garamond', serif;
  font-style: italic;
  font-size: 1.4rem;
  pointer-events: auto;
  transition: all 0.4s ease;
  color: #1a1a24;
  text-decoration: none;
  text-align: center;
  line-height: 130px;
}

.explore-btn:hover {
  background: #1a1a24;
  color: #fff;
  border-color: transparent;
}
</style>
