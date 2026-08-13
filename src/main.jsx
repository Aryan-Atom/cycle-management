const isErmV2 = import.meta.env.VITE_ERM_V2 === 'true';

if (isErmV2) {
  await import('./mainErmV2.jsx');
} else {
  await import('./react-globals.js');
  await import('./styles/index.js');
  await import('./bootstrap.js');
  document.documentElement.lang = 'ko';
  if (window.ELMSPA?.boot) {
    window.ELMSPA.boot();
  }
}
