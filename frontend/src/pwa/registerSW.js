export function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.info('PWA Service Worker registrado con alcance:', registration.scope)
        })
        .catch((error) => {
          console.warn('Error al registrar Service Worker:', error)
        })
    })
  }
}
