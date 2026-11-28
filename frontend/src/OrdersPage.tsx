import { useState } from 'react';
import { ClipboardList, MapPin, RefreshCw, User } from 'lucide-react';
import { money, statusLabel, type Order, type Role } from './api';

type Filter = 'all' | 'active' | 'completed' | 'cancelled';
const activeStatuses = new Set<Order['status']>(['ABERTO', 'ACEITO', 'EM_ANDAMENTO']);
const statusStyles: Record<Order['status'], string> = {
  ABERTO: 'bg-amber-50 text-amber-800',
  ACEITO: 'bg-blue-50 text-blue-800',
  EM_ANDAMENTO: 'bg-violet-50 text-violet-800',
  CONCLUIDO: 'bg-emerald-50 text-emerald-800',
  CANCELADO: 'bg-muted text-muted-foreground',
};
const modalities: Record<string, string> = { HOJE: 'Hoje', ESTA_SEMANA: 'Esta semana', AGENDADO: 'Agendado' };

function dateTime(value: string | null) {
  if (!value) return 'Não informado';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Não informado' : new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(date);
}

export default function OrdersPage({ orders, role, loading, refresh, open, create }: {
  orders: Order[]; role: Role; loading: boolean;
  refresh: () => void; open: (id: number) => void; create: () => void;
}) {
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const activeCount = orders.filter(o => activeStatuses.has(o.status)).length;
  const completedCount = orders.filter(o => o.status === 'CONCLUIDO').length;
  const filters: [Filter, string, number][] = [
    ['all', 'Todos', orders.length], ['active', 'Em aberto', activeCount],
    ['completed', 'Concluídos', completedCount], ['cancelled', 'Cancelados', orders.filter(o => o.status === 'CANCELADO').length],
  ];
  const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
  const query = normalize(search.trim());
  const visible = orders.filter(o => {
    const matchesStatus = filter === 'all' || (filter === 'active' && activeStatuses.has(o.status))
      || (filter === 'completed' && o.status === 'CONCLUIDO') || (filter === 'cancelled' && o.status === 'CANCELADO');
    const text = [o.id, o.servicoNome, o.descricao, o.clienteNome, o.prestadorNome, o.endereco?.rua, o.endereco?.cidade].join(' ');
    return matchesStatus && normalize(text).includes(query);
  });

  return <div className="flex-1 px-5 pt-7 pb-28">
    <header className="flex items-start justify-between gap-3">
      <div><p className="text-xs font-semibold uppercase tracking-widest text-primary">Acompanhamento</p>
        <h1 className="mt-1 text-2xl font-extrabold">{role === 'CLIENTE' ? 'Meus pedidos' : 'Meus serviços'}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Consulte os detalhes e o histórico dos seus atendimentos.</p>
      </div>
      <button type="button" aria-label="Atualizar lista de pedidos" disabled={loading} onClick={refresh}
        className="shrink-0 rounded-xl border p-3 text-primary disabled:opacity-50"><RefreshCw size={19} className={loading ? 'animate-spin' : ''} /></button>
    </header>

    <div className="mt-6 grid grid-cols-3 gap-2">
      {([['Total', orders.length], ['Em aberto', activeCount], ['Concluídos', completedCount]] as const).map(([label, count]) =>
        <div key={label} className="rounded-2xl bg-accent px-3 py-4"><p className="text-2xl font-extrabold text-primary">{count}</p><p className="mt-1 text-xs text-muted-foreground">{label}</p></div>)}
    </div>

    <label className="mt-6 block"><span className="mb-2 block text-sm font-semibold">Buscar pedido</span>
      <input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Serviço, número, pessoa ou endereço"
        className="w-full rounded-xl border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
    </label>
    <div aria-label="Filtrar por situação" className="mt-4 flex flex-wrap gap-2">
      {filters.map(([key, label, count]) => <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}
        className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${filter === key ? 'border-primary bg-primary text-primary-foreground' : 'text-muted-foreground hover:border-primary'}`}>
        {label} <span className="ml-1 opacity-75">{count}</span>
      </button>)}
    </div>

    <p aria-live="polite" className="mt-5 mb-3 text-xs text-muted-foreground">{visible.length} {visible.length === 1 ? 'pedido encontrado' : 'pedidos encontrados'}</p>
    {visible.length === 0 && <div className="rounded-2xl border border-dashed px-5 py-9 text-center">
      <ClipboardList className="mx-auto text-primary" size={30} />
      <h2 className="mt-3 font-bold">{orders.length ? 'Nenhum pedido neste filtro' : 'Seu histórico começa aqui'}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{orders.length ? 'Tente outra busca ou selecione Todos.' : role === 'CLIENTE' ? 'Solicite um serviço para acompanhar o atendimento.' : 'Os serviços que você aceitar aparecerão aqui. Os convites ficam no início.'}</p>
      {!orders.length && role === 'CLIENTE' && <button type="button" onClick={create} className="mt-5 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Solicitar serviço</button>}
    </div>}

    <div className="space-y-4">{visible.map(o => <article key={o.id} className="overflow-hidden rounded-2xl border bg-background shadow-sm">
      <div className="border-b px-4 py-4"><div className="flex items-center justify-between gap-2"><span className="text-xs font-semibold text-muted-foreground">PEDIDO #{o.id}</span>
        <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyles[o.status]}`}>{statusLabel[o.status]}</span></div>
        <h2 className="mt-3 text-lg font-bold">{o.servicoNome}</h2>
        <p className="mt-1 break-words text-sm leading-relaxed text-muted-foreground">{o.descricao}</p>
        <div className="mt-3 flex flex-wrap gap-2"><span className="rounded-lg bg-muted px-2 py-1 text-xs">{modalities[o.modalidade] ?? o.modalidade}</span>
          {o.urgente && <span className="rounded-lg bg-red-50 px-2 py-1 text-xs font-semibold text-red-700">Urgente</span>}</div>
      </div>
      <div className="space-y-3 px-4 py-4">
        <div className="flex items-start gap-2.5"><MapPin size={16} className="mt-0.5 shrink-0 text-primary" /><div className="min-w-0 text-sm"><p className="break-words">{[o.endereco?.rua, o.endereco?.numero].filter(Boolean).join(', ') || 'Endereço não informado'}</p><p className="text-xs text-muted-foreground">{o.endereco?.cidade}{o.endereco?.cep ? ` · CEP ${o.endereco.cep}` : ''}</p></div></div>
        <div className="flex items-start gap-2.5"><User size={16} className="mt-0.5 shrink-0 text-primary" /><div className="text-sm"><span className="text-xs text-muted-foreground">{role === 'CLIENTE' ? 'Prestador' : 'Cliente'}</span><p>{role === 'CLIENTE' ? o.prestadorNome ?? 'Aguardando um profissional' : o.clienteNome}</p></div></div>
        <dl className="grid grid-cols-2 gap-3 rounded-xl bg-muted/50 p-3 text-xs"><div><dt className="text-muted-foreground">Criado em</dt><dd className="mt-1 font-medium">{dateTime(o.criadoEm)}</dd></div><div><dt className="text-muted-foreground">Agendamento</dt><dd className="mt-1 font-medium">{o.dataHoraServico ? dateTime(o.dataHoraServico) : modalities[o.modalidade] ?? 'Não agendado'}</dd></div></dl>
        <div className="flex items-end justify-between gap-3 pt-1"><div><p className="text-xs text-muted-foreground">{o.valorFinal !== null ? 'Valor final' : 'Valor proposto'}</p><p className="text-xl font-extrabold text-primary">{money(o.valorFinal ?? o.valorProposto)}</p>{o.valorFinal !== null && <p className="mt-1 text-xs text-muted-foreground">Proposto: {money(o.valorProposto)}</p>}</div></div>
        <button type="button" onClick={() => open(o.id)} aria-label={`Ver detalhes do pedido ${o.id}`} className="w-full rounded-full bg-gradient-brand py-3 text-sm font-semibold text-primary-foreground shadow-soft">Ver detalhes e conversa</button>
      </div>
    </article>)}</div>
  </div>;
}
