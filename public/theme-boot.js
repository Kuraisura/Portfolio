// Apply one explicit theme before first paint, including native form controls.
try {
  const theme = window.localStorage.getItem('portfolio-theme') === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
} catch {
  document.documentElement.dataset.theme = 'light';
  document.documentElement.style.colorScheme = 'light';
}
