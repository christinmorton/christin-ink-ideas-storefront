import { resolve } from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  build: {
    rollupOptions: {
      input: {
        home: resolve(__dirname, 'index.html'),
        customize: resolve(__dirname, 'customize/index.html'),
        product: resolve(__dirname, 'product/index.html'),
        cart: resolve(__dirname, 'cart/index.html'),
        login: resolve(__dirname, 'login/index.html'),
        register: resolve(__dirname, 'register/index.html'),
        checkout: resolve(__dirname, 'checkout/index.html'),
        checkoutSuccess: resolve(__dirname, 'checkout/success/index.html'),
        account: resolve(__dirname, 'account/index.html'),
        orders: resolve(__dirname, 'account/orders/index.html'),
        orderTrack: resolve(__dirname, 'orders/track/index.html'),
        notFound: resolve(__dirname, '404.html'),
        forgotPassword: resolve(__dirname, 'forgot-password/index.html'),
        resetPassword: resolve(__dirname, 'reset-password/index.html'),
        about: resolve(__dirname, 'about/index.html'),
        contact: resolve(__dirname, 'contact/index.html'),
        faq: resolve(__dirname, 'faq/index.html'),
        shippingPolicy: resolve(__dirname, 'shipping/index.html'),
        returnsPolicy: resolve(__dirname, 'returns/index.html'),
        privacyPolicy: resolve(__dirname, 'privacy/index.html'),
        terms: resolve(__dirname, 'terms/index.html'),
      },
    },
  },
  server: {
    proxy: {
      '/api/v1': {
        target: 'http://christin-ink-ideas-api.test',
        changeOrigin: true,
      },
    },
  },
});
