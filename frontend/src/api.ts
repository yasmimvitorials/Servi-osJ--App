export type Role = 'CLIENTE' | 'PRESTADOR';
export type Auth = { token: string; id: number; nome: string; perfil: Role };
export type Address = { rua: string; numero: string; cep: string; cidade: string; latitude: number; longitude: number };
export type Profile = { id: number; nome: string; telefone: string; email: string; perfil: Role; endereco: Address | null };
export type Service = { id: number; nome: string; categoriaNome: string; descricao: string };
export type Order = {
  id: number; status: 'ABERTO' | 'ACEITO' | 'EM_ANDAMENTO' | 'CONCLUIDO' | 'CANCELADO';
  servicoId: number; servicoNome: string; descricao: string; clienteId: number; clienteNome: string;
  prestadorId: number | null; prestadorNome: string | null; valorProposto: number;
  valorFinal: number | null; modalidade: string; urgente: boolean; dataHoraServico: string | null;
  criadoEm: string; endereco: Address; fotos: string[];
};
export type Offer = { servicoId: number; servicoNome: string; categoriaNome: string; precoBase: number };
export type Slot = { diaSemana: string; horaInicio: string; horaFim: string };
export type Invite = {
  pedidoId: number; servicoNome: string; descricao: string; valorProposto: number; endereco: Address;
  viabilidade: { viavel: boolean; distanciaKm: number; tempoEstimadoMinutos?: number; motivo: string | null };
};
export type Message = { id: number; autorId: number; autorNome: string; texto: string; enviadaEm: string };
export type Review = { id: number; pedidoId: number; avaliadorId: number; nota: number; comentario: string | null };
export type Payment = { id: number; pedidoId: number; valor: number; forma: string; status: string };

export async function orderPayment(orderId: number, token: string): Promise<Payment | null> {
  try { return await api<Payment>(`/pedidos/${orderId}/pagamento`, token); }
  catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function myOrderReview(order: Pick<Order, 'id' | 'clienteId' | 'prestadorId'>, auth: Auth): Promise<Review | null> {
  const recipientId = auth.perfil === 'CLIENTE' ? order.prestadorId : order.clienteId;
  if (recipientId == null) throw new Error('O pedido ainda não tem um participante para avaliar.');
  const reviews = await api<Review[]>(`/usuarios/${recipientId}/avaliacoes`, auth.token);
  return reviews.find(review => review.pedidoId === order.id && review.avaliadorId === auth.id) ?? null;
}

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function api<T>(path: string, token?: string, method = 'GET', body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}) },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new ApiError(0, 'Não foi possível conectar. Confira sua conexão e tente novamente.');
  }
  const text = await response.text();
  let data: Record<string, unknown> | undefined;
  try { data = text ? JSON.parse(text) : undefined; } catch { /* e.g. gateway error */ }
  if (!response.ok) {
    const details = data?.detalhes ?? data?.campos ?? data?.erros;
    const detailText = details && typeof details === 'object' ? Object.values(details).join(' · ') : '';
    const message = response.status === 401 ? 'Sessão expirada ou e-mail e senha inválidos.'
      : typeof data?.mensagem === 'string' ? data.mensagem
      : typeof data?.message === 'string' ? data.message
      : `Não foi possível concluir a operação (${response.status}).`;
    throw new ApiError(response.status, detailText ? `${message} ${detailText}` : message);
  }
  return data as T;
}

export function savedAuth(): Auth | null {
  try {
    const value = JSON.parse(sessionStorage.getItem('sj-auth') ?? 'null');
    return value && typeof value.token === 'string' && ['CLIENTE', 'PRESTADOR'].includes(value.perfil) ? value : null;
  } catch { return null; }
}

export const money = (value: number | null) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value ?? 0);
export const statusLabel: Record<Order['status'], string> = {
  ABERTO: 'Procurando prestador', ACEITO: 'Aceito', EM_ANDAMENTO: 'Em andamento', CONCLUIDO: 'Concluído', CANCELADO: 'Cancelado',
};
