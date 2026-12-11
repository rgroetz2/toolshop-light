<script setup>
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api, formatPrice } from '../api.js';
import { refreshHeader } from '../state.js';

const products = ref([]);
const error = ref('');
const added = ref('');

onMounted(async () => {
  try {
    products.value = await api('/products');
  } catch (requestError) {
    error.value = requestError.message;
  }
});

async function addToCart(product) {
  error.value = '';
  added.value = '';
  try {
    await api('/cart/items', {
      method: 'POST',
      body: JSON.stringify({ productId: product.id, quantity: 1 }),
    });
    await refreshHeader();
    added.value = `${product.name} liegt im Warenkorb.`;
  } catch (requestError) {
    error.value = requestError.message;
  }
}
</script>

<template>
  <section class="hero">
    <div>
      <p class="eyebrow">Werkzeug für jeden Tag</p>
      <h1>Gutes Werkzeug.<br /><span>Gute Arbeit.</span></h1>
      <p class="hero-copy">Das Wichtigste für Werkstatt, Zuhause und jedes neue Projekt.</p>
      <a class="button button-dark" href="#produkte">Produkte entdecken <span aria-hidden="true">↓</span></a>
    </div>
    <div class="hero-art" aria-hidden="true">
      <span class="hero-art-circle"></span>
      <span class="hero-tool">🔨</span>
      <span class="hero-spark">✳</span>
    </div>
  </section>

  <section id="produkte" class="catalog-section">
    <div class="section-heading">
      <div>
        <p class="eyebrow">Unsere Auswahl</p>
        <h2>Werkzeug, das anpackt</h2>
      </div>
      <span class="product-count">{{ products.length }} Produkte</span>
    </div>

    <p v-if="error" class="notice notice-error" role="alert">{{ error }}</p>
    <p v-if="added" class="notice notice-success" role="status">{{ added }} <RouterLink to="/cart">Zum Warenkorb</RouterLink></p>

    <div class="product-grid">
      <article v-for="(product, index) in products" :key="product.id" class="product-card">
        <RouterLink class="product-visual" :class="`product-visual-${index % 4}`" :to="`/products/${product.id}`">
          <span class="product-icon" aria-hidden="true">{{ product.icon }}</span>
          <span class="product-category">{{ product.category }}</span>
        </RouterLink>
        <div class="product-info">
          <RouterLink class="product-name" :to="`/products/${product.id}`">{{ product.name }}</RouterLink>
          <p class="product-description">{{ product.description }}</p>
          <div class="product-buy-row">
            <strong>{{ formatPrice(product.priceCents) }}</strong>
            <button
              class="icon-button"
              type="button"
              :aria-label="`${product.name} in den Warenkorb legen`"
              :disabled="product.stock < 1"
              @click="addToCart(product)"
            >
              +
            </button>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>
