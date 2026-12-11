<script setup>
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api, formatPrice } from '../api.js';
import { refreshHeader } from '../state.js';

const cart = ref({ items: [], totalCents: 0 });
const error = ref('');

onMounted(loadCart);

async function loadCart() {
  try {
    cart.value = await api('/cart');
  } catch (requestError) {
    error.value = requestError.message;
  }
}

async function updateQuantity(item, event) {
  error.value = '';
  const quantity = Number(event.target.value);
  try {
    cart.value = await api(`/cart/items/${item.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity }),
    });
    await refreshHeader();
  } catch (requestError) {
    error.value = requestError.message;
    await loadCart();
  }
}

async function removeItem(item) {
  error.value = '';
  try {
    cart.value = await api(`/cart/items/${item.id}`, { method: 'DELETE' });
    await refreshHeader();
  } catch (requestError) {
    error.value = requestError.message;
  }
}
</script>

<template>
  <section class="page-section narrow-section">
    <p class="eyebrow">Deine Auswahl</p>
    <h1>Warenkorb</h1>
    <p v-if="error" class="notice notice-error" role="alert">{{ error }}</p>

    <div v-if="cart.items.length" class="cart-layout">
      <div class="cart-list">
        <article v-for="item in cart.items" :key="item.id" class="cart-item">
          <span class="cart-item-icon" aria-hidden="true">{{ item.icon }}</span>
          <div class="cart-item-info">
            <RouterLink :to="`/products/${item.id}`">{{ item.name }}</RouterLink>
            <small>{{ formatPrice(item.priceCents) }} pro Stück</small>
          </div>
          <label class="quantity-label">
            <span class="visually-hidden">Menge {{ item.name }}</span>
            <select :value="item.quantity" @change="updateQuantity(item, $event)">
              <option v-for="quantity in Math.min(item.stock, 10)" :key="quantity" :value="quantity">{{ quantity }}</option>
            </select>
          </label>
          <strong class="line-total">{{ formatPrice(item.lineTotalCents) }}</strong>
          <button class="remove-button" type="button" :aria-label="`${item.name} entfernen`" @click="removeItem(item)">×</button>
        </article>
      </div>

      <aside class="summary-card">
        <h2>Zusammenfassung</h2>
        <div class="summary-row"><span>Zwischensumme</span><strong>{{ formatPrice(cart.totalCents) }}</strong></div>
        <div class="summary-row"><span>Versand</span><strong>Kostenlos</strong></div>
        <div class="summary-total"><span>Gesamt</span><strong>{{ formatPrice(cart.totalCents) }}</strong></div>
        <p class="summary-note">Demo-Shop: Es wird keine Zahlung ausgelöst.</p>
        <RouterLink class="button button-dark button-full" to="/checkout">Zur Kasse</RouterLink>
      </aside>
    </div>

    <div v-else class="empty-state">
      <span aria-hidden="true">🧺</span>
      <h2>Dein Warenkorb ist noch leer</h2>
      <p>Entdecke Werkzeug für dein nächstes Projekt.</p>
      <RouterLink class="button button-dark" to="/">Zum Shop</RouterLink>
    </div>
  </section>
</template>
