(function () {
  const wrap = url =>
    '/go/' + btoa(
      Array.from(
        new TextEncoder().encode(new URL(url, location.href).href),
        b => String.fromCharCode(b ^ 23)
      ).join('')
    ).replace(/=/g, '');

  /* ---------- fetch interception ---------- */
  const origFetch = window.fetch;
  window.fetch = function (input, init) {
    if (typeof input === 'string') {
      input = wrap(input);
    }
    return origFetch(input, init);
  };

  /* ---------- XHR interception ---------- */
  const OriginalXHR = XMLHttpRequest;
  window.XMLHttpRequest = function () {
    const xhr = new OriginalXHR();
    const open = xhr.open;
    xhr.open = function (method, url, ...rest) {
      return open.call(this, method, wrap(url), ...rest);
    };
    return xhr;
  };
})();
