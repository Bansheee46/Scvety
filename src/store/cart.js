import { reactive, computed } from 'vue'
import gsap from 'gsap'

let rippleCallback = null

export function setRippleCallback(fn) {
  rippleCallback = fn
}

function fireRipple(strong = false) {
  if (rippleCallback) rippleCallback(strong)
}

export const catalogData = [
  { id: 2, name: 'Весенний Бриз', price: 8500, desc: 'Нежные тюльпаны, ранункулюсы и воздушная зелень в прозрачном стекле.' },
  { id: 3, name: 'Абсолютная Роза', price: 15000, desc: 'Архитектурный монобукет из 51 премиальной эквадорской розы.' },
  { id: 4, name: 'Ночной Ирис', price: 9200, desc: 'Загадочные глубокие синие ирисы, оттененные серебристой лавандой.' },
  { id: 5, name: 'Стеклянная Орхидея', price: 18000, desc: 'Ветви экзотических орхидей цимбидиум, парящие в невесомости.' }
]

const state = reactive({
  currentPage: 'main',
  cart: [],
  isCartOpen: false
})

export function useStore() {
  const cartTotal = computed(() =>
    state.cart.reduce((sum, item) => sum + item.price, 0)
  )

  const cartCount = computed(() => state.cart.length)

  function openPage(pageId) {
    if (state.currentPage === pageId) return
    state.currentPage = pageId
  }

  function closeAllPages() {
    state.currentPage = 'main'
  }

  function addToCart(product) {
    state.cart.push(product)
    fireRipple(true)
    showToast(`«${product.name}» добавлен!`)
  }

  function removeFromCart(index) {
    state.cart.splice(index, 1)
    fireRipple()
  }

  function toggleCart() {
    state.isCartOpen = !state.isCartOpen
    fireRipple()
  }

  function checkout() {
    if (state.cart.length === 0) {
      showToast('Корзина пуста!')
      return
    }
    state.cart = []
    state.isCartOpen = false
    showToast('Успешно! Ваш заказ оформлен.', 4000)
    fireRipple(true)
  }

  let toastTimeout = null
  function showToast(msg, duration = 2000) {
    const toast = document.getElementById('toast')
    if (!toast) return
    toast.textContent = msg
    toast.classList.add('show')
    clearTimeout(toastTimeout)
    toastTimeout = setTimeout(() => toast.classList.remove('show'), duration)
  }

  return {
    currentPage: computed(() => state.currentPage),
    cart: state.cart,
    cartTotal,
    cartCount,
    isCartOpen: computed(() => state.isCartOpen),
    openPage,
    closeAllPages,
    addToCart,
    removeFromCart,
    toggleCart,
    checkout
  }
}
