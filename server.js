const express = require('express');
const fetch = require('node-fetch');
const path = require('path');
const { encode, decode } = require('./obfuscate');
const { RateLimiterMemory } = require('rate-limiter-flexible');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('trust proxy', 1);

/* ---------- Rate limiting ---------- */
const limiter = new RateLimiterMemory({
  points: 100,
  duration: 60
});

app.use(async (req, res, next) => {
  try {
    await limiter.consume(req.ip);
    next();
  } catch {
    res.status(429).send('Too many requests');
  }
});

/* ---------- Static UI ---------- */
app.use(express.static(path.join(__dirname, 'public')));

/* ---------- Safety checks ---------- */
function isBlocked(url) {
  return (
    url.hostname === 'localhost' ||
    url.hostname.startsWith('127.') ||
    !['http:', 'https:'].includes(url.protocol)
  );
}

/* ---------- Proxy endpoint ---------- */
app.get('/go/:data', async (req, res) => {
  let targetUrl;

  try {
    targetUrl = new URL(decode(req.params.data));
    if (isBlocked(targetUrl)) throw new Error();
  } catch {
    return res.status(400).send('Invalid URL');
  }

  let upstream;
  try {
    upstream = await fetch(targetUrl.href, {
      headers: {
        'user-agent': req.headers['user-agent'] || 'Mozilla/5.0'
      }
    });
  } catch {
    return res.status(502).send('Upstream fetch failed');
  }

  const contentType = upstream.headers.get('content-type') || '';

  /* ---------- Stream non-HTML ---------- */
  if (!contentType.includes('text/html')) {
    res.setHeader('content-type', contentType);
    return upstream.body.pipe(res);
  }

  /* ---------- Rewrite HTML ---------- */
  let html = await upstream.text();

  const wrap = url =>
    `/go/${encode(new URL(url, targetUrl).href)}`;

  html = html.replace(
    /(href|src)=["']([^"']+)["']/gi,
    (_, attr, url) => `${attr}="${wrap(url)}"`
  );

  html = html.replace(
    '</head>',
    `<script src="/inject.js"></script></head>`
  );

  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.send(html);
});

/* ---------- Fallback ---------- */
app.get('*', (_, res) => {
  res.sendFile(path.join(__dirname, 'public/index.html'));
});

app.listen(PORT, () => {
  console.log(`Sandbox proxy running on port ${PORT}`);
});
