const SERVICE_WORKER_URL = '/sw.js';

export function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || import.meta.env.DEV) {
    return;
  }

  window.addEventListener('load', () => {
    navigator.serviceWorker.register(SERVICE_WORKER_URL).catch((error) => {
      console.warn('Service worker registration failed.', error);
    });
  });
}
