const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

let API = localStorage.getItem('apiUrl') || 'http://localhost:8080';
let token = sessionStorage.getItem('token');
let categorias = [];
let servicos = [];
let modo = null; // {tipo:'categoria'|'servico', id|null}

// ---------- API ----------
// publica = true: rota que não usa token (login). Assim um token antigo guardado no navegador
// não é enviado junto e não atrapalha a tentativa de entrar.
async function api(path, { method = 'GET', body, publica = false } = {}) {
  let res;
  try {
    res = await fetch(API + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token && !publica ? { Authorization: 'Bearer ' + token } : {})
      },
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (e) {
    console.error('Falha de rede/CORS ao chamar', API + path, e);
    throw new Error('Não foi possível conectar à API. Verifique se ela está rodando e se o CORS está liberado.');
  }
  // 401 em rota protegida = token expirado ou inválido. No login, 401 significa senha errada.
  if (res.status === 401 && !publica) { sair('Sessão expirada. Entre novamente.'); throw new Error('Sessão expirada.'); }
  if (res.status === 204) return null;
  let dados = null;
  try { dados = await res.json(); } catch { /* 401/403 podem vir sem corpo */ }
  if (!res.ok) {
    if (dados?.mensagem) {
      const det = dados.detalhes?.length ? ' (' + dados.detalhes.join('; ') + ')' : '';
      throw new Error(dados.mensagem + det);
    }
    if (res.status === 403) throw new Error('Você não tem permissão para esta ação.');
    if (res.status === 401) throw new Error('E-mail ou senha inválidos.');
    throw new Error('Erro ' + res.status);
  }
  return dados;
}

// ---------- Login / sessão ----------
$('login-api').value = API;

$('form-login').addEventListener('submit', async (e) => {
  e.preventDefault();
  const erro = $('login-erro');
  erro.hidden = true;
  API = $('login-api').value.replace(/\/+$/, '');
  localStorage.setItem('apiUrl', API);
  try {
    const r = await api('/auth/login', {
      method: 'POST',
      publica: true,
      body: { email: $('login-email').value.trim(), senha: $('login-senha').value }
    });
    if (r.perfil !== 'ADMIN') throw new Error('Esta conta não é de administrador.');
    token = r.token;
    sessionStorage.setItem('token', token);
    $('login-senha').value = '';
    await iniciar();
  } catch (err) {
    erro.textContent = err.message;
    erro.hidden = false;
  }
});

function sair(msg) {
  token = null;
  categorias = [];
  servicos = [];
  sessionStorage.removeItem('token');
  $('tela-app').hidden = true;
  $('tela-login').hidden = false;
  if (msg) { $('login-erro').textContent = msg; $('login-erro').hidden = false; }
}
$('btn-sair').addEventListener('click', () => sair());

function aviso(msg) {
  const a = $('aviso');
  a.textContent = msg || '';
  a.hidden = !msg;
}

// ---------- Telas ----------
async function iniciar() {
  $('tela-login').hidden = true;
  $('tela-app').hidden = false;
  await carregarCategorias();
  await carregarServicos();
}

document.querySelectorAll('.aba').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.aba').forEach(x => x.classList.toggle('ativa', x === b));
  $('aba-categorias').hidden = b.dataset.aba !== 'categorias';
  $('aba-servicos').hidden = b.dataset.aba !== 'servicos';
  aviso('');
}));

async function carregarCategorias() {
  try {
    categorias = await api('/categorias');
    $('lista-categorias').innerHTML = categorias.length ? categorias.map(c => `
      <tr><td>${c.id}</td><td>${esc(c.nome)}</td>
      <td class="acoes">
        <button class="btn peq" data-acao="edit-cat" data-id="${c.id}">Editar</button>
        <button class="btn peq perigo" data-acao="del-cat" data-id="${c.id}">Excluir</button>
      </td></tr>`).join('') : '<tr><td colspan="3">Nenhuma categoria cadastrada.</td></tr>';
    const atual = $('filtro-categoria').value;
    $('filtro-categoria').innerHTML = '<option value="">Todas as categorias</option>' +
      categorias.map(c => `<option value="${c.id}">${esc(c.nome)}</option>`).join('');
    $('filtro-categoria').value = atual;
  } catch (e) { aviso(e.message); }
}

async function carregarServicos() {
  try {
    const cat = $('filtro-categoria').value;
    servicos = await api('/servicos' + (cat ? '?categoriaId=' + cat : ''));
    $('lista-servicos').innerHTML = servicos.length ? servicos.map(s => `
      <tr><td>${s.id}</td><td>${esc(s.nome)}</td><td>${esc(s.descricao)}</td><td>${esc(s.categoriaNome)}</td>
      <td class="acoes">
        <button class="btn peq" data-acao="edit-srv" data-id="${s.id}">Editar</button>
        <button class="btn peq perigo" data-acao="del-srv" data-id="${s.id}">Excluir</button>
      </td></tr>`).join('') : '<tr><td colspan="5">Nenhum serviço encontrado.</td></tr>';
  } catch (e) { aviso(e.message); }
}
$('filtro-categoria').addEventListener('change', carregarServicos);

// ---------- Ações da tabela ----------
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-acao]');
  if (!b) return;
  const id = Number(b.dataset.id);
  aviso('');
  if (b.dataset.acao === 'edit-cat') abrirModal('categoria', categorias.find(c => c.id === id));
  if (b.dataset.acao === 'edit-srv') abrirModal('servico', servicos.find(s => s.id === id));
  if (b.dataset.acao === 'del-cat') await excluir('/admin/categorias/' + id, 'esta categoria', carregarCategorias);
  if (b.dataset.acao === 'del-srv') await excluir('/admin/servicos/' + id, 'este serviço', carregarServicos);
});

async function excluir(path, nome, recarregar) {
  if (!confirm('Excluir ' + nome + '?')) return;
  try { await api(path, { method: 'DELETE' }); await recarregar(); }
  catch (e) { aviso(e.message); }
}

$('nova-categoria').addEventListener('click', () => abrirModal('categoria', null));
$('novo-servico').addEventListener('click', () => abrirModal('servico', null));

// ---------- Modal ----------
function abrirModal(tipo, item) {
  modo = { tipo, id: item?.id ?? null };
  const srv = tipo === 'servico';
  $('modal-titulo').textContent = (item ? 'Editar ' : 'Nova ') + (srv ? 'serviço' : 'categoria');
  $('l-desc').hidden = !srv;
  $('l-cat').hidden = !srv;
  $('m-nome').value = item?.nome ?? '';
  $('m-desc').value = item?.descricao ?? '';
  $('m-cat').innerHTML = categorias.map(c => `<option value="${c.id}">${esc(c.nome)}</option>`).join('');
  if (srv) {
    // CORREÇÃO: o filtro "Todas as categorias" tem valor '' (texto vazio), e '' não é "nulo" para o ??.
    // Com || caímos para a primeira categoria da lista, em vez de deixar o campo sem seleção.
    $('m-cat').value = item?.categoriaId || $('filtro-categoria').value || categorias[0]?.id || '';
  }
  $('modal-erro').hidden = true;
  $('modal').showModal();
}
$('m-cancelar').addEventListener('click', () => $('modal').close());

$('form-modal').addEventListener('submit', async (e) => {
  e.preventDefault();
  const srv = modo.tipo === 'servico';
  const base = srv ? '/admin/servicos' : '/admin/categorias';
  const body = srv
    ? { nome: $('m-nome').value.trim(), descricao: $('m-desc').value.trim(), categoriaId: Number($('m-cat').value) }
    : { nome: $('m-nome').value.trim() };
  if (srv && !body.categoriaId) { $('modal-erro').textContent = 'Cadastre uma categoria primeiro.'; $('modal-erro').hidden = false; return; }
  try {
    await api(modo.id ? `${base}/${modo.id}` : base, { method: modo.id ? 'PUT' : 'POST', body });
    $('modal').close();
    await carregarCategorias();
    await carregarServicos();
  } catch (err) {
    $('modal-erro').textContent = err.message;
    $('modal-erro').hidden = false;
  }
});

// ---------- Início ----------
if (token) iniciar();
