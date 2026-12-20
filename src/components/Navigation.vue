<template>
  <nav id="main-nav">
    <div class="logo magnetic interactive" @click="closeAllPages()">ETHEREAL</div>
    <div class="menu-links">
      <a
        v-for="link in links"
        :key="link.id"
        href="#"
        class="nav-link magnetic interactive"
        :class="{ active: currentPage === link.id }"
        @click.prevent="openPage(link.id)"
      >{{ link.label }}</a>
      <a
        href="#"
        class="nav-link nav-close magnetic interactive"
        :class="{ active: currentPage !== 'main' }"
        @click.prevent="closeAllPages()"
      >✕ НАЗАД</a>
    </div>
    <div class="cart-btn magnetic interactive" @click="toggleCart()">
      Корзина <div class="cart-icon" ref="cartIconRef"><span>{{ cartCount }}</span></div>
    </div>
  </nav>
</template>

<script setup>
import { onMounted } from 'vue'
import gsap from 'gsap'
import { useStore } from '../store/cart.js'

const { currentPage, cartCount, openPage, closeAllPages, toggleCart } = useStore()

const links = [
  { id: 'catalog', label: 'Каталог' },
  { id: 'studio', label: 'Студия' },
  { id: 'delivery', label: 'Доставка' }
]

onMounted(() => {
  document.querySelectorAll('#main-nav .magnetic').forEach(btn => {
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
})
</script>

<style scoped>
#main-nav {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 1000;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 3vw 4vw;
  pointer-events: none;
  opacity: 0;
  transition: background 0.3s;
}

.logo {
  font-family: 'Cormorant Garamond', serif;
  font-size: 1.5rem;
  letter-spacing: 3px;
  font-weight: 600;
  text-transform: uppercase;
  pointer-events: auto;
  display: inline-block;
  padding: 10px;
}

.menu-links {
  display: flex;
  gap: 40px;
  margin-left: auto;
  margin-right: 50px;
  pointer-events: auto;
  align-items: center;
}

.nav-link {
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  position: relative;
  font-weight: 500;
  color: #1a1a24;
  text-decoration: none;
  transition: color 0.3s;
  padding: 10px;
  display: inline-block;
}

.nav-link::after {
  content: '';
  position: absolute;
  bottom: 5px;
  left: 10px;
  right: 10px;
  height: 1px;
  background: #ff4081;
  transform: scaleX(0);
  transition: transform 0.4s ease;
  transform-origin: right;
}

.nav-link:hover::after,
.nav-link.active::after {
  transform: scaleX(1);
  transform-origin: left;
}

.nav-close {
  color: #ff4081;
  display: none;
  font-weight: 600;
}

.nav-close.active {
  display: inline-block;
  animation: fadeIn 0.5s ease forwards;
}

.cart-btn {
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  font-weight: 500;
  transition: color 0.3s;
  padding: 10px;
}

.cart-icon {
  width: 22px;
  height: 22px;
  border: 1.5px solid #1a1a24;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 0.7rem;
  font-weight: 600;
  transition: all 0.3s ease;
}

.cart-btn:hover .cart-icon {
  border-color: #ff4081;
  background: rgba(255, 64, 129, 0.1);
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
