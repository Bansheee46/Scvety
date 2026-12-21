# Scvety — Ethereal Botanical

**Сайт цветочной студии, где каталог, доставка и корзина живут внутри одной 3D-сцены: Vue 3, Three.js, GSAP и кастомный курсор.**

[![Live Demo](https://img.shields.io/badge/Открыть_сайт-bansheee46.github.io%2FScvety-bb5e7a?style=for-the-badge&logo=githubpages&logoColor=white)](https://bansheee46.github.io/Scvety/)
[![Vue](https://img.shields.io/badge/Vue-3.4-4FC08D?style=flat-square&logo=vuedotjs&logoColor=white)](https://vuejs.org)
[![Three.js](https://img.shields.io/badge/Three.js-0.164-000000?style=flat-square&logo=threedotjs&logoColor=white)](https://threejs.org)
[![GSAP](https://img.shields.io/badge/GSAP-3.12-88CE02?style=flat-square&logo=greensock&logoColor=white)](https://gsap.com)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)

<img src="docs/preview.jpg" alt="Ethereal Botanical — герой с 3D-сценой и букетом" width="100%" />

<table>
<tr>
<td width="50%"><img src="docs/preview-2.jpg" alt="Секции каталога и студии" /></td>
<td align="center" valign="middle"><sub>Каталог, студия, доставка и корзина переключаются как сцены одного фильма — без перезагрузки и с плавными GSAP-переходами.</sub></td>
</tr>
</table>

## О проекте

**Ethereal Botanical** — концепт премиальной флористики на стыке математики и природы: светлая фарфорово-розовая палитра, зерно-оверлей, Cormorant Garamond + Jost и процедурная 3D-сцена вместо привычных карточек.

Визуальный язык унаследован от первого концепта [`Etheral_botanical`](https://github.com/Bansheee46/Etheral_botanical), а техническая основа собрана на Vue 3 + Vite.

- **3D-сцена на Three.js** — цветочная композиция строится процедурно; на клик по сцене расходится «рябь» (`triggerRipple`).
- **Разделы как сцены** — Hero, Каталог, Студия и Доставка открываются внутри одного экрана; `CartDrawer` выезжает поверх сцены.
- **Кастомный курсор** — точка и контур следуют за мышью с инерцией; `contextmenu` отключён ради иммерсивности.
- **Анимации входа** — GSAP-таймлайн: лоадер «Сборка сцены...», затем заголовок, карточка товара, навигация и футер.
- **Корзина и заказ** — собственный реактивный стор на `reactive` (без Pinia), модальные окна, количество и toast-уведомления.

## Технологии

| Слой | Технологии |
|------|------------|
| Фреймворк | Vue 3 (`<script setup>`), Vite 5 (`@vitejs/plugin-vue`) |
| 3D | Three.js 0.164 |
| Анимации | GSAP 3.12 |
| Состояние | Собственный реактивный стор `src/store/cart.js` |
| Стили | CSS3: переменные, grid, `clamp()`, Google Fonts |
| Ассеты | Процедурная 3D-сцена, инлайн-SVG и текстуры |

## Разработка

```bash
npm install
npm run dev       # локальный сервер
npm run build     # production-сборка в dist/
npm run preview   # предпросмотр сборки
```

## Структура

```
src/
├── main.js
├── App.vue                    # лоадер, сцена, разделы, курсор, навигация
├── assets/main.css            # палитра, типографика, общие стили
├── store/cart.js              # стор корзины, текущая страница, ripple-колбэк
├── components/
│   ├── ThreeCanvas.vue        # 3D-сцена: цветы, частицы, рябь
│   ├── Navigation.vue         # навигация и счётчик корзины
│   ├── CartDrawer.vue         # выдвижная корзина
│   ├── CustomCursor.vue       # курсор-точка и курсор-контур
│   └── Toast.vue              # уведомления
└── views/
    ├── HeroSection.vue        # первый экран
    ├── CatalogView.vue        # каталог букетов
    ├── StudioView.vue         # о студии
    └── DeliveryView.vue       # условия доставки
```

## Статус

- Сцена и курсор рассчитаны на десктопный указатель; мобильный лейаут пока в работе.
- Для 3D-сцены нужен WebGL; шрифты загружаются с Google Fonts.

## Автор

Сделано в [**Bansheebbyy**](https://bansheee46.github.io/Bansheebbyy/) — digital-студия уютных интерфейсов · 2026  
[GitHub](https://github.com/Bansheee46) · [Все проекты](https://github.com/Bansheee46?tab=repositories)
