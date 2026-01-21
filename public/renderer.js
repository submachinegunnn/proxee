const content = document.getElementById('content');
const urlInput = document.getElementById('urlInput');
const goBtn = document.getElementById('go');

function encodeUrl(url) {
  return btoa(
    Array.from(
      new TextEncoder().encode(url),
      b => String.fromCharCode(b ^ 23)
    ).join('')
  ).replace(/=/g, '');
}

goBtn.onclick = () => {
  let url = urlInput.value.trim();
  if (!url) return;

  if (!/^https?:\/\//i.test(url)) {
    url = 'https://' + url;
  }

  content.innerHTML = '';
  const iframe = document.createElement('iframe');
  iframe.src = `/go/${encodeUrl(url)}`;
  content.appendChild(iframe);
};

urlInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') goBtn.click();
});
