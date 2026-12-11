<script setup>
import { onMounted, reactive, ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { api, formatPrice } from '../api.js';
import { refreshHeader, shopState } from '../state.js';

const router = useRouter();
const cart = ref({ items: [], totalCents: 0 });
const error = ref('');
const submitting = ref(false);
const form = reactive({ name: '', email: '', address: '' });

onMounted(async () => {
  try {
    const [currentCart, account] = await Promise.all([api('/cart'), api('/auth/me')]);
    cart.value = currentCart;
    if (account.user) {
      form.name = account.user.name;
      form.email = account.user.email;
    }
  } catch (requestError) {
    error.value = requestError.message;
  }
});

async function placeOrder() {
  error.value = '';
  submitting.value = true;
  try {
    const result = await api('/orders', {
      method: 'POST',
      body: JSON.stringify(form),
    });
    await refreshHeader();
    await router.push({ name: 'confirmation', state: { order: result.order } });
  } catch (requestError) {
    error.value = requestError.message;
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <section class="page-section narrow-section">
    <RouterLink class="back-link" to="/cart">← Zurück zum Warenkorb</RouterLink>
    <p class="eyebrow">Fast geschafft</p>
    <h1>Lieferdetails</h1>

    <div v-if="cart.items.length" class="checkout-layout">
      <form class="form-card" @submit.prevent="placeOrder">
        <h2>Deine Angaben</h2>
        <p class="form-hint">{{ shopState.user ? 'Du kannst als angemeldeter Nutzer bestellen.' : 'Du bestellst als Gast.' }}</p>

        <label for="checkout-name">Name</label>
        <input id="checkout-name" v-model="form.name" name="name" autocomplete="name" required minlength="2" maxlength="100" />

        <label for="checkout-email">E-Mail</label>
        <input id="checkout-email" v-model="form.email" name="email" type="email" autocomplete="email" required maxlength="254" />

        <label for="checkout-address">Lieferadresse</label>
        <textarea id="checkout-address" v-model="form.address" name="address" autocomplete="street-address" required minlength="5" maxlength="300" rows="3"></textarea>

        <p v-if="error" class="notice notice-error" role="alert">{{ error }}</p>
        <button class="button button-dark button-full" type="submit" :disabled="submitting">
          {{ submitting ? 'Bestellung wird gespeichert …' : 'Bestellung abschicken' }}
        </button>
        <p class="form-hint">Demo-Bestellung: Es werden keine Zahlungsdaten abgefragt und keine Zahlung ausgelöst.</p>
      </form>

      <aside class="summary-card">
        <h2>Deine Bestellung</h2>
        <div v-for="item in cart.items" :key="item.id" class="summary-row">
          <span>{{ item.quantity }} × {{ item.name }}</span>
          <strong>{{ formatPrice(item.lineTotalCents) }}</strong>
        </div>
        <div class="summary-total"><span>Gesamt</span><strong>{{ formatPrice(cart.totalCents) }}</strong></div>
      </aside>
    </div>
    <div v-else class="empty-state compact-empty">
      <h2>Dein Warenkorb ist leer</h2>
      <RouterLink class="button button-dark" to="/">Zum Shop</RouterLink>
    </div>
  </section>
</template>
