<script setup>
import { ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { api, formatPrice } from '../api.js';
import { refreshHeader } from '../state.js';

const route = useRoute();
const product = ref(null);
const error = ref('');
const added = ref(false);

watch(() => route.params.id, loadProduct, { immediate: true });

async function loadProduct() {
  product.value = null;
  error.value = '';
  try {
    product.value = await api(`/products/${route.params.id}`);
  } catch (requestError) {
    error.value = requestError.message;
  }
}

async function addToCart() {
  error.value = '';
  added.value = false;
  try {
    await api('/cart/items', {
      method: 'POST',
      body: JSON.stringify({ productId: product.value.id, quantity: 1 }),
    });
    await refreshHeader();
    added.value = true;
  } catch (requestError) {
    error.value = requestError.message;
  }
}
</script>

<template>
  <section class="page-section">
    <RouterLink class="back-link" to="/">← Zurück zum Shop</RouterLink>
    <p v-if="error" class="notice notice-error" role="alert">{{ error }}</p>
    <div v-if="product" class="product-detail">
      <div class="detail-visual">
        <span aria-hidden="true">{{ product.icon }}</span>
      </div>
      <div class="detail-copy">
        <p class="eyebrow">{{ product.category }}</p>
        <h1>{{ product.name }}</h1>
        <p class="detail-description">{{ product.description }}</p>
        <p class="stock-note">{{ product.stock > 0 ? `${product.stock} Stück verfügbar` : 'Derzeit nicht verfügbar' }}</p>
        <div class="detail-purchase">
          <strong>{{ formatPrice(product.priceCents) }}</strong>
          <button class="button button-dark" type="button" :disabled="product.stock < 1" @click="addToCart">
            In den Warenkorb
          </button>
        </div>
        <p v-if="added" class="notice notice-success" role="status">Im Warenkorb. <RouterLink to="/cart">Zum Warenkorb</RouterLink></p>
      </div>
    </div>
  </section>
</template>
