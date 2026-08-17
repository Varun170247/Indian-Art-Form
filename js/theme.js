/**
 * EXHIBITION THEME SWITCHER (MIDNIGHT GALLERY & SANDSTONE PARCHMENT)
 */

export function initTheme() {
  const toggleBtn = document.getElementById('btn-theme-toggle');
  
  // Read saved theme or default to dark royal exhibition
  const savedTheme = localStorage.getItem('exhibition_theme') || 'dark';
  applyTheme(savedTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      applyTheme(newTheme);
      localStorage.setItem('exhibition_theme', newTheme);
    });
  }
}

function applyTheme(theme) {
  const toggleBtn = document.getElementById('btn-theme-toggle');
  if (theme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    if (toggleBtn) {
      toggleBtn.innerHTML = `
        <!-- Moon Icon for Light Mode -->
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
      `;
      toggleBtn.setAttribute('title', 'Switch to Midnight Gallery Mode');
      toggleBtn.setAttribute('aria-label', 'Switch to Midnight Gallery Mode');
    }
  } else {
    document.documentElement.removeAttribute('data-theme');
    if (toggleBtn) {
      toggleBtn.innerHTML = `
        <!-- Sun Icon for Dark Mode -->
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
      `;
      toggleBtn.setAttribute('title', 'Switch to Sandstone Parchment Mode');
      toggleBtn.setAttribute('aria-label', 'Switch to Sandstone Parchment Mode');
    }
  }
}
