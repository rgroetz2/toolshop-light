import { reactive } from 'vue';
import { api } from './api.js';

export const shopState = reactive({
  user: null,
  cartCount: 0,
});

export async function refreshHeader() {
  const [account, cart] = await Promise.all([
    api('/auth/me'),
    api('/cart'),
  ]);
  shopState.user = account.user;
  shopState.cartCount = cart.itemCount;
}
