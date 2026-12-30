<script setup>
import { onMounted, ref } from 'vue';
import { RouterLink, RouterView, useRouter } from 'vue-router';
import { api } from './api.js';
import { refreshHeader, shopState } from './state.js';

const router = useRouter();
const headerError = ref('');
const versionDialog = ref(null);

onMounted(async () => {
  try {
    await refreshHeader();
  } catch (error) {
    headerError.value = error.message;
  }
});

function openVersion() {
  versionDialog.value?.showModal();
}

function closeVersion() {
  versionDialog.value?.close();
}

async function logout() {
  headerError.value = '';
  try {
    await api('/auth/logout', { method: 'POST' });
    await refreshHeader();
    await router.push('/');
  } catch (error) {
    headerError.value = error.message;
  }
}
</script>

<template>
  <div class="site-shell">
    <header class="site-header">
      <RouterLink class="brand" to="/" aria-label="Werkmarkt Startseite">
        <span class="brand-mark">W</span>
        <span>werkmarkt</span>
      </RouterLink>

      <nav class="main-nav" aria-label="Hauptnavigation">
        <RouterLink to="/">Shop</RouterLink>
        <RouterLink to="/cart">Warenkorb <span class="cart-count">{{ shopState.cartCount }}</span></RouterLink>
        <template v-if="shopState.user">
          <span class="welcome">Hallo, {{ shopState.user.name }}</span>
          <button class="nav-button" type="button" @click="logout">Abmelden</button>
        </template>
        <template v-else>
          <RouterLink to="/account/login">Anmelden</RouterLink>
          <RouterLink class="nav-register" to="/account/register">Registrieren</RouterLink>
        </template>
      </nav>
    </header>

    <p v-if="headerError" class="notice notice-error global-notice" role="alert">{{ headerError }}</p>
    <main>
      <RouterView />
    </main>
    <footer class="site-footer">
      <p>Werkmarkt <span>·</span> Der einfache Shop für gutes Werkzeug</p>
      <small>
        Demo-Shop: Bestellungen werden gespeichert, aber nicht bezahlt.
        <RouterLink class="footer-link" to="/service">Rückgabe &amp; Garantie</RouterLink>
        <button class="version-link" type="button" @click="openVersion">Version</button>
      </small>
    </footer>
    <dialog
      ref="versionDialog"
      class="version-dialog"
      aria-labelledby="version-dialog-title"
      @keydown.esc.prevent="closeVersion"
    >
      <h2 id="version-dialog-title">Version</h2>
      <p>1.0.0</p>
      <form method="dialog">
        <button class="button button-dark" type="submit">Schließen</button>
      </form>
    </dialog>
  </div>
</template>
