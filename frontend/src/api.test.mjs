import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { api, ApiError, myOrderReview, orderPayment, savedAuth } from './api.ts';

const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; delete globalThis.sessionStorage; });

test('login envia JSON sem token e devolve a sessão da API', async () => {
  globalThis.fetch = async (url, init) => {
    assert.equal(url, '/api/auth/login');
    assert.equal(init.method, 'POST');
    assert.equal(init.headers.Authorization, undefined);
    assert.deepEqual(JSON.parse(init.body), { email: 'teste@example.com', senha: 'teste123' });
    return Response.json({ token: 'token-de-teste', id: 1, nome: 'Teste', perfil: 'CLIENTE' });
  };
  const result = await api('/auth/login', undefined, 'POST', { email: 'teste@example.com', senha: 'teste123' });
  assert.equal(result.perfil, 'CLIENTE');
});

test('consultas protegidas enviam Bearer e usam o proxy /api', async () => {
  globalThis.fetch = async (url, init) => {
    assert.equal(url, '/api/pedidos/meus');
    assert.equal(init.headers.Authorization, 'Bearer credencial');
    return Response.json([{ id: 10 }]);
  };
  assert.deepEqual(await api('/pedidos/meus', 'credencial'), [{ id: 10 }]);
});

test('204 sem conteúdo não provoca erro de JSON', async () => {
  globalThis.fetch = async () => new Response(null, { status: 204 });
  assert.equal(await api('/prestadores/me/servicos/10', 't', 'DELETE'), undefined);
});

test('401 é reportado com status para encerrar sessão', async () => {
  globalThis.fetch = async () => new Response(null, { status: 401 });
  await assert.rejects(api('/usuarios/me', 'expirado'), e => e instanceof ApiError && e.status === 401);
});

test('erros de validação mostram detalhes retornados pelo backend', async () => {
  globalThis.fetch = async () => Response.json({ mensagem: 'Dados inválidos.', detalhes: ['cpf: CPF inválido'] }, { status: 400 });
  await assert.rejects(api('/auth/cadastro', undefined, 'POST', {}), /CPF inválido/);
});

test('HTML de erro do gateway não é tratado como sucesso', async () => {
  globalThis.fetch = async () => new Response('<html>Bad gateway</html>', { status: 502 });
  await assert.rejects(api('/pedidos'), e => e.status === 502);
});

test('falha de rede recebe mensagem compreensível', async () => {
  globalThis.fetch = async () => { throw new TypeError('fetch failed'); };
  await assert.rejects(api('/pedidos'), /Não foi possível conectar/);
});

test('sessão corrompida ou com perfil inválido não autentica', () => {
  globalThis.sessionStorage = { getItem: () => '{quebrado' };
  assert.equal(savedAuth(), null);
  globalThis.sessionStorage = { getItem: () => JSON.stringify({ token: 't', perfil: 'ADMIN' }) };
  assert.equal(savedAuth(), null);
});

test('sessão de cliente válida pode ser restaurada', () => {
  const auth = { token: 't', nome: 'Teste', id: 1, perfil: 'CLIENTE' };
  globalThis.sessionStorage = { getItem: () => JSON.stringify(auth) };
  assert.deepEqual(savedAuth(), auth);
});

test('ao reabrir, reconhece somente a avaliação do mesmo autor e pedido', async () => {
  globalThis.fetch = async (url, init) => {
    assert.equal(url, '/api/usuarios/2/avaliacoes');
    assert.equal(init.headers.Authorization, 'Bearer t');
    return Response.json([
      { id: 1, pedidoId: 10, avaliadorId: 99, nota: 3 },
      { id: 2, pedidoId: 11, avaliadorId: 1, nota: 4 },
      { id: 3, pedidoId: 10, avaliadorId: 1, nota: 5, comentario: 'Bom' },
    ]);
  };
  const review = await myOrderReview({ id: 10, clienteId: 1, prestadorId: 2 }, { id: 1, perfil: 'CLIENTE', token: 't' });
  assert.equal(review.id, 3);
});

test('prestador consulta avaliações recebidas pelo cliente', async () => {
  globalThis.fetch = async url => {
    assert.equal(url, '/api/usuarios/1/avaliacoes');
    return Response.json([{ id: 4, pedidoId: 10, avaliadorId: 2, nota: 4 }]);
  };
  const review = await myOrderReview({ id: 10, clienteId: 1, prestadorId: 2 }, { id: 2, perfil: 'PRESTADOR', token: 't' });
  assert.equal(review.id, 4);
});

test('avaliações de outros pedidos não bloqueiam um pedido novo', async () => {
  globalThis.fetch = async () => Response.json([{ pedidoId: 99, avaliadorId: 1 }]);
  assert.equal(await myOrderReview({ id: 10, clienteId: 1, prestadorId: 2 }, { id: 1, perfil: 'CLIENTE', token: 't' }), null);
});

test('falha de consulta não é confundida com ausência de avaliação', async () => {
  globalThis.fetch = async () => new Response(null, { status: 503 });
  await assert.rejects(myOrderReview({ id: 10, clienteId: 1, prestadorId: 2 }, { id: 1, perfil: 'CLIENTE', token: 't' }), e => e.status === 503);
});

test('reabertura do pedido reconhece pagamento salvo', async () => {
  globalThis.fetch = async (url, init) => {
    assert.equal(url, '/api/pedidos/10/pagamento');
    assert.equal(init.headers.Authorization, 'Bearer t');
    return Response.json({ id: 8, pedidoId: 10, valor: 50, forma: 'PIX', status: 'PAGO' });
  };
  assert.equal((await orderPayment(10, 't')).status, 'PAGO');
});

test('404 do pagamento representa pedido ainda sem registro', async () => {
  globalThis.fetch = async () => new Response(null, { status: 404 });
  assert.equal(await orderPayment(10, 't'), null);
});

test('erro ao consultar pagamento não permite presumir que está sem registro', async () => {
  globalThis.fetch = async () => new Response(null, { status: 503 });
  await assert.rejects(orderPayment(10, 't'), e => e.status === 503);
});
