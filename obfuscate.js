const KEY = 23;

function encode(str) {
  let out = '';
  for (let i = 0; i < str.length; i++) {
    out += String.fromCharCode(str.charCodeAt(i) ^ KEY);
  }
  return Buffer.from(out).toString('base64url');
}

function decode(str) {
  const buf = Buffer.from(str, 'base64url').toString();
  let out = '';
  for (let i = 0; i < buf.length; i++) {
    out += String.fromCharCode(buf.charCodeAt(i) ^ KEY);
  }
  return out;
}

module.exports = { encode, decode };
