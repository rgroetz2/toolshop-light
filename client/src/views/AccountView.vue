<script setup>
import { computed, reactive, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { api } from '../api.js';
import { refreshHeader } from '../state.js';

const route = useRoute();
const router = useRouter();
const isRegister = computed(() => route.params.mode === 'register');
const form = reactive({ name: '', email: '', password: '' });
const error = ref('');
const submitting = ref(false);

async function submit() {
  error.value = '';
  submitting.value = true;
  try {
    const endpoint = isRegister.value ? '/auth/register' : '/auth/login';
    const payload = isRegister.value
      ? form
      : { email: form.email, password: form.password };
    await api(endpoint, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    await refreshHeader();
    await router.push('/');
  } catch (requestError) {
    error.value = requestError.message;
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <section class="account-section">
    <div class="form-card account-card">
      <p class="eyebrow">{{ isRegister ? 'Neu bei Werkmarkt?' : 'Schön, dass du da bist' }}</p>
      <h1>{{ isRegister ? 'Konto erstellen' : 'Anmelden' }}</h1>
      <p class="form-hint">Ein Konto ist freiwillig. Du kannst auch als Gast bestellen.</p>

      <form @submit.prevent="submit">
        <template v-if="isRegister">
          <label for="account-name">Name</label>
          <input id="account-name" v-model="form.name" name="name" autocomplete="name" required minlength="2" maxlength="100" />
        </template>

        <label for="account-email">E-Mail</label>
        <input id="account-email" v-model="form.email" name="email" type="email" autocomplete="email" required maxlength="254" />

        <label for="account-password">Passwort</label>
        <input
          id="account-password"
          v-model="form.password"
          name="password"
          type="password"
          :autocomplete="isRegister ? 'new-password' : 'current-password'"
          required
          :minlength="isRegister ? 8 : undefined"
          maxlength="128"
        />
        <small v-if="isRegister" class="field-help">Mindestens 8 Zeichen.</small>

        <p v-if="error" class="notice notice-error" role="alert">{{ error }}</p>
        <button class="button button-dark button-full" type="submit" :disabled="submitting">
          {{ submitting ? 'Einen Moment …' : (isRegister ? 'Konto erstellen' : 'Anmelden') }}
        </button>
      </form>

      <p v-if="isRegister" class="account-switch">Schon ein Konto? <RouterLink to="/account/login">Jetzt anmelden</RouterLink></p>
      <p v-else class="account-switch">Noch kein Konto? <RouterLink to="/account/register">Jetzt registrieren</RouterLink></p>
    </div>
  </section>
</template>
