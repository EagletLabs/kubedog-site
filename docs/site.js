const one = selector => document.querySelector(selector);
const shot = one('#shot');
for (const link of document.querySelectorAll('.choices a')) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    one('.choices [aria-current]').removeAttribute('aria-current');
    link.setAttribute('aria-current', 'true');
    one('#screen').textContent = link.textContent;
    one('.caption').textContent = link.dataset.caption;
    shot.alt = link.textContent + '. ' + link.dataset.caption;
    shot.src = one('#picture').href = one('#zoom').href = link.href;
  });
}
const dialog = one('dialog');
const video = one('video');
if (dialog.showModal) {
  one('#watch').onclick = event => {
    event.preventDefault();
    dialog.showModal();
    video.play().catch(() => {});
  };
  dialog.onclose = () => video.pause();
  dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
}
const copy = one('#copy');
if (navigator.clipboard) {
  copy.hidden = false;
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(one('.brew code').textContent);
      copy.textContent = 'Copied';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(one('.brew code'));
      copy.textContent = 'Selected';
    }
    setTimeout(() => {copy.textContent = 'Copy';}, 2000);
  };
}

// Resolve versioned filenames when the visitor asks for a download.
// The regular links still lead to Releases without JavaScript or API access.
for (const link of document.querySelectorAll('[data-platform]')) {
  link.addEventListener('click', async event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const label = link.textContent;
    link.textContent = 'Checking…';
    let url = link.href;
    try {
      const response = await fetch('https://api.github.com/repos/EagletLabs/kubedog/releases/latest', {
        signal: AbortSignal.timeout(4500), credentials: 'omit', referrerPolicy: 'no-referrer'
      });
      if (!response.ok) throw new Error();
      const release = await response.json();
      const tag = release.tag_name;
      const name = 'kubedog-' + tag.slice(1) + '-' + link.dataset.platform;
      if (/^v\d+\.\d+\.\d+$/.test(tag) && release.assets.some(asset => asset.name === name)) {
        url = 'https://github.com/EagletLabs/kubedog/releases/download/' + tag + '/' + name;
      }
    } catch { /* Fall back to the release page. */ }
    link.textContent = label;
    location.assign(url);
  });
}
