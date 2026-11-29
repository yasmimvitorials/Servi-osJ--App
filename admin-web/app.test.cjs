const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function page(profile = 'ADMIN') {
  const elements = new Map();
  const calls = [];
  const storage = new Map();
  const element = id => {
    if (!elements.has(id)) elements.set(id, {
      value: '', hidden: false, textContent: '', innerHTML: '', handlers: {},
      addEventListener(type, callback) { this.handlers[type] = callback; },
    });
    return elements.get(id);
  };
  const sandbox = {
    window: { location: { protocol: 'https:', origin: 'https://demo.trycloudflare.com' } },
    document: { getElementById: element, querySelectorAll: () => [], addEventListener() {} },
    sessionStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) },
    console,
    fetch: async (url, options) => {
      calls.push({ url, options });
      return Response.json(url.endsWith('/auth/login') ? { perfil: profile, token: 'teste-admin' } : []);
    },
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8'), sandbox);
  return { element, calls, storage };
}

test('painel usa o proxy HTTPS do site e envia token somente após login', async () => {
  const p = page();
  p.element('login-email').value = 'admin@example.com';
  p.element('login-senha').value = 'senha-de-teste';
  await p.element('form-login').handlers.submit({ preventDefault() {} });
  assert.equal(p.calls[0].url, 'https://demo.trycloudflare.com/api/auth/login');
  assert.equal(p.calls[0].options.headers.Authorization, undefined);
  assert.equal(p.calls[1].url, 'https://demo.trycloudflare.com/api/categorias');
  assert.equal(p.calls[1].options.headers.Authorization, 'Bearer teste-admin');
  assert.equal(p.calls[2].url, 'https://demo.trycloudflare.com/api/servicos');
  assert.equal(p.element('login-senha').value, '');
});

test('conta de cliente não abre o painel administrativo', async () => {
  const p = page('CLIENTE');
  await p.element('form-login').handlers.submit({ preventDefault() {} });
  assert.equal(p.storage.has('token'), false);
  assert.equal(p.calls.length, 1);
  assert.match(p.element('login-erro').textContent, /administrador/);
});

test('logout remove o token do painel', async () => {
  const p = page();
  await p.element('form-login').handlers.submit({ preventDefault() {} });
  p.element('btn-sair').handlers.click();
  assert.equal(p.storage.has('token'), false);
  assert.equal(p.element('tela-app').hidden, true);
});
