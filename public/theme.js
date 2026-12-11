// Runs before first paint. Light by default; dark only when the visitor picked it.
try {
  if (localStorage.getItem('pqc-theme') === 'dark') document.documentElement.classList.add('dark');
} catch (e) {}
