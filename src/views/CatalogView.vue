<template>
  <div class="overlay-page" :class="{ active: currentPage === 'catalog' }">
    <div class="catalog-inner">
      <h2 class="page-title split-text" ref="titleRef">Коллекция Букетов</h2>
      <div class="catalog-grid">
        <div
          v-for="(item, index) in catalogData"
          :key="item.id"
          class="product-card interactive card-anim tilt-card"
          :style="{ transitionDelay: `${index * 0.1}s` }"
        >
          <span class="badge">В наличии</span>
          <h2 class="product-name">{{ item.name }}</h2>
          <p class="product-desc">{{ item.desc }}</p>
          <div class="product-footer">
            <span class="product-price">{{ item.price.toLocaleString('ru-RU') }} ₽</span>
            <button class="btn magnetic interactive" @click.stop="addToCart(item)">В корзину</button>
          </div>
          <button class="quick-order-btn magnetic interactive" @click.stop="openQuickOrder(item)">
            Быстрый заказ в 1 клик
          </button>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <transition name="modal">
        <div v-if="quickOrderItem" class="quick-order-overlay" @click.self="closeQuickOrder">
          <div class="quick-order-modal">
            <button class="quick-order-close" @click="closeQuickOrder">✕</button>
            <h3 class="quick-order-title">Быстрый заказ</h3>
            <p class="quick-order-product">{{ quickOrderItem.name }} — {{ quickOrderItem.price.toLocaleString('ru-RU') }} ₽</p>
            <form class="quick-order-form" @submit.prevent="submitQuickOrder">
              <input
                v-model="phone"
                type="tel"
                class="quick-order-input"
                placeholder="+7 (___) ___-__-__"
                required
              />
              <button type="submit" class="btn quick-order-submit">Отправить заявку</button>
            </form>
            <p v-if="orderSent" class="quick-order-success">Заявка отправлена! Мы перезвоним вам в ближайшее время.</p>
          </div>
        </div>
      </transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, onMounted } from 'vue'
import gsap from 'gsap'
import { useStore, catalogData } from '../store/cart.js'

const { currentPage, addToCart } = useStore()

const titleRef = ref(null)
const quickOrderItem = ref(null)
const phone = ref('')
const orderSent = ref(false)

function openQuickOrder(item) {
  quickOrderItem.value = item
  phone.value = ''
  orderSent.value = false
}

function closeQuickOrder() {
  quickOrderItem.value = null
}

function submitQuickOrder() {
  orderSent.value = true
  setTimeout(() => {
    closeQuickOrder()
  }, 2500)
}

function initTilt() {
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
}

function initMagnetic() {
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
}

function animateTitle() {
  if (!titleRef.value) return
  const chars = titleRef.value.querySelectorAll('.char')
  gsap.fromTo(chars, { opacity: 0, y: 50 }, {
    opacity: 1, y: 0, duration: 0.8,
    stagger: 0.02, ease: 'back.out(1.5)', delay: 0.3
  })
}

function animateCards() {
  gsap.fromTo('.card-anim', { opacity: 0, y: 100 }, {
    opacity: 1, y: 0, duration: 1,
    stagger: 0.1, ease: 'back.out(1.2)', delay: 0.5
  })
}

watch(() => currentPage.value, async (val) => {
  if (val === 'catalog') {
    await nextTick()
    initTilt()
    initMagnetic()
    animateTitle()
    animateCards()
  }
})

onMounted(() => {
  if (titleRef.value) {
    const text = titleRef.value.textContent
    titleRef.value.innerHTML = text.split('').map(char =>
      `<span class="char">${char === ' ' ? '&nbsp;' : char}</span>`
    ).join('')
  }
  initTilt()
  initMagnetic()
})
</script>

<style scoped>
.overlay-page {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 50;
  padding: 12vw 5vw 5vw 5vw;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.5s ease;
  overflow-y: auto;
  overflow-x: hidden;
}

.overlay-page.active {
  opacity: 1;
  pointer-events: auto;
}

.catalog-inner {
  max-width: 1400px;
  width: 100%;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.page-title {
  font-family: 'Cormorant Garamond', serif;
  font-size: 4.5rem;
  margin-bottom: 50px;
  font-style: italic;
  overflow: hidden;
}

.catalog-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 40px;
  padding-bottom: 100px;
  width: 100%;
  max-width: 1300px;
  margin-left: auto;
}

.product-card {
  position: relative;
  padding: 35px;
  border-radius: 20px;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0.05) 100%);
  backdrop-filter: blur(25px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 30px 50px rgba(0, 0, 0, 0.03);
  display: flex;
  flex-direction: column;
  opacity: 0;
  transform: translateY(50px);
  transform-style: preserve-3d;
  transition: transform 0.1s ease-out;
}

.badge {
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 2px;
  color: #ff4081;
  font-weight: 600;
  margin-bottom: 15px;
  transform: translateZ(20px);
}

.product-name {
  font-family: 'Cormorant Garamond', serif;
  font-size: 2.2rem;
  line-height: 1;
  margin-bottom: 15px;
  font-style: italic;
  transform: translateZ(30px);
}

.product-desc {
  font-size: 0.85rem;
  line-height: 1.6;
  color: rgba(26, 26, 36, 0.8);
  margin-bottom: 25px;
  flex-grow: 1;
  transform: translateZ(20px);
}

.product-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid rgba(255, 255, 255, 0.3);
  padding-top: 20px;
  transform: translateZ(25px);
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

.quick-order-btn {
  background: none;
  border: 1px solid rgba(26, 26, 36, 0.15);
  color: #ff4081;
  padding: 10px 18px;
  border-radius: 30px;
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-top: 12px;
  transition: all 0.3s ease;
  cursor: none;
}

.quick-order-btn:hover {
  background: rgba(255, 64, 129, 0.1);
  border-color: #ff4081;
}

/* Quick Order Modal */
.quick-order-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(10px);
  z-index: 9000;
  display: flex;
  justify-content: center;
  align-items: center;
}

.quick-order-modal {
  background: #fff;
  border-radius: 24px;
  padding: 50px;
  max-width: 440px;
  width: 90%;
  position: relative;
  box-shadow: 0 40px 80px rgba(0, 0, 0, 0.15);
}

.quick-order-close {
  position: absolute;
  top: 20px;
  right: 20px;
  background: none;
  border: none;
  font-size: 1.2rem;
  color: #1a1a24;
  transition: color 0.3s, transform 0.3s;
  padding: 5px;
}

.quick-order-close:hover {
  color: #ff4081;
  transform: rotate(90deg);
}

.quick-order-title {
  font-family: 'Cormorant Garamond', serif;
  font-size: 2rem;
  font-style: italic;
  margin-bottom: 12px;
}

.quick-order-product {
  font-size: 0.95rem;
  color: rgba(26, 26, 36, 0.6);
  margin-bottom: 30px;
}

.quick-order-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.quick-order-input {
  width: 100%;
  padding: 16px 20px;
  border: 1px solid rgba(26, 26, 36, 0.15);
  border-radius: 12px;
  font-family: 'Jost', sans-serif;
  font-size: 1rem;
  outline: none;
  transition: border-color 0.3s;
}

.quick-order-input:focus {
  border-color: #ff4081;
}

.quick-order-submit {
  width: 100%;
  padding: 16px;
  font-size: 0.9rem;
}

.quick-order-success {
  text-align: center;
  color: #2ecc71;
  font-size: 0.9rem;
  margin-top: 16px;
  font-style: italic;
}

/* Modal transitions */
.modal-enter-active {
  transition: opacity 0.3s ease;
}
.modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.modal-enter-active .quick-order-modal {
  transition: transform 0.3s ease;
}
.modal-enter-from .quick-order-modal {
  transform: scale(0.95) translateY(10px);
}
</style>
