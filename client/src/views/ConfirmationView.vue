<script setup>
import { RouterLink } from 'vue-router';
import { formatPrice } from '../api.js';

const order = window.history.state?.order;
</script>

<template>
  <section class="confirmation-section">
    <div class="confirmation-mark" aria-hidden="true">✓</div>
    <p class="eyebrow">Vielen Dank</p>
    <h1>Deine Bestellung ist gespeichert.</h1>
    <template v-if="order">
      <p>Bestellnummer <strong>#{{ order.id }}</strong></p>
      <p class="confirmation-total">Gesamt: <strong>{{ formatPrice(order.totalCents) }}</strong></p>
    </template>
    <p class="form-hint">Dies ist eine Demo. Es wurde keine Zahlung ausgelöst.</p>
    <RouterLink class="button button-dark" to="/">Weiter einkaufen</RouterLink>
    <p>Problem mit deiner Bestellung? <RouterLink to="/service">Rückgabe oder Garantie anfragen</RouterLink></p>
  </section>
</template>
