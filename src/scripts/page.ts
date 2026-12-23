function markCurrentPage() {
  const active = location.pathname.replace(/\/+$/, '');
  document.querySelectorAll<HTMLAnchorElement>('.site-header a, .site-footer a').forEach(link => {
    if (link.pathname === active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

export function setupPage() {
  markCurrentPage();
  document.addEventListener('productchange',markCurrentPage);
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
    button.addEventListener('click', async () => {
      const content = button.dataset.copy || button.closest('figure')?.querySelector('code')?.textContent;
      const label = button.querySelector('span')!;
      if (!content) return;
      const initial = label.textContent;
      try {
        await navigator.clipboard.writeText(content);
        label.textContent = 'Copied';
      } catch {
        label.textContent = 'Select text to copy';
      }
      button.disabled = true;
      window.setTimeout(() => { label.textContent = initial; button.disabled = false }, 1850);
    });
  }
}
