<script setup>
import { onMounted, reactive, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { api } from '../api.js';

const form = reactive({ name: '', email: '', orderNumber: '', message: '' });
const error = ref('');
const submitting = ref(false);
const delivered = ref(false);

// An unchanged retry keeps its id so the server never delivers it twice.
let requestId = crypto.randomUUID();
watch(form, () => { requestId = crypto.randomUUID(); }, { flush: 'sync' });

onMounted(async () => {
  try {
    const { user } = await api('/auth/me');
    if (user) {
      form.name ||= user.name;
      form.email ||= user.email;
    }
  } catch {
    // Prefilling is optional; guests can always fill in the form themselves.
  }
});

async function submit() {
  error.value = '';
  submitting.value = true;
  try {
    await api('/service-requests', {
      method: 'POST',
      body: JSON.stringify({ requestId, ...form }),
    });
    delivered.value = true;
  } catch (requestError) {
    error.value = requestError.message;
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <section v-if="delivered" class="confirmation-section" role="status">
    <div class="confirmation-mark" aria-hidden="true">✓</div>
    <p class="eyebrow">Vielen Dank</p>
    <h1>Deine Anfrage ist eingegangen.</h1>
    <p>Unser Serviceteam antwortet dir innerhalb von zwei Werktagen persönlich per E-Mail.</p>
    <RouterLink class="button button-dark" to="/">Zum Shop</RouterLink>
  </section>

  <section v-else class="page-section narrow-section">
    <RouterLink class="back-link" to="/">← Zurück zum Shop</RouterLink>
    <p class="eyebrow">Service</p>
    <h1>Rückgabe &amp; Garantie</h1>

    <form class="form-card service-form" @submit.prevent="submit">
      <p class="form-hint">Beschreibe dein Anliegen. Ein Konto ist nicht nötig.</p>

      <label for="service-name">Name</label>
      <input id="service-name" v-model="form.name" name="name" autocomplete="name" required minlength="2" maxlength="100" />

      <label for="service-email">E-Mail</label>
      <input id="service-email" v-model="form.email" name="email" type="email" autocomplete="email" required maxlength="254" />

      <label for="service-order">Bestellnummer (optional)</label>
      <input id="service-order" v-model="form.orderNumber" name="orderNumber" maxlength="50" />

      <label for="service-message">Nachricht</label>
      <textarea id="service-message" v-model="form.message" name="message" required maxlength="4000" rows="6"></textarea>

      <p v-if="error" class="notice notice-error" role="alert">{{ error }}</p>
      <button class="button button-dark button-full" type="submit" :disabled="submitting">
        {{ submitting ? 'Anfrage wird gesendet …' : 'Anfrage senden' }}
      </button>
      <p class="form-hint">Wir löschen die in der App gespeicherten Angaben nach 48 Stunden. Unser Serviceteam erhält sie per E-Mail.</p>
    </form>
  </section>
</template>
