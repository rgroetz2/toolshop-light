import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import CatalogView from './views/CatalogView.vue';
import ProductView from './views/ProductView.vue';
import CartView from './views/CartView.vue';
import CheckoutView from './views/CheckoutView.vue';
import AccountView from './views/AccountView.vue';
import ConfirmationView from './views/ConfirmationView.vue';
import ServiceView from './views/ServiceView.vue';
import './style.css';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'catalog', component: CatalogView },
    { path: '/products/:id', name: 'product', component: ProductView },
    { path: '/cart', name: 'cart', component: CartView },
    { path: '/checkout', name: 'checkout', component: CheckoutView },
    { path: '/account/:mode', name: 'account', component: AccountView },
    { path: '/order-confirmation', name: 'confirmation', component: ConfirmationView },
    { path: '/service', name: 'service', component: ServiceView },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
});

createApp(App).use(router).mount('#app');
