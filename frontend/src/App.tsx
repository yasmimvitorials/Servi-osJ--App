import OrderPayment from './OrderPayment';
import OrdersPage from './OrdersPage';
import { useEffect, useRef, useState, type ReactNode, type InputHTMLAttributes } from 'react';
import { ArrowLeft, Zap, MapPin, Star, Shield, Plus, Home, ClipboardList, User, LogOut, RefreshCw, Wrench } from 'lucide-react';
import logo from './assets/logo.png';
import worker from './assets/worker.png';
import { api, ApiError, myOrderReview, savedAuth, money, statusLabel, type Address, type Auth, type Invite, type Message, type Offer, type Order, type Profile, type Role, type Service, type Slot } from './api';

type Screen = 'welcome' | 'auth' | 'home' | 'pedidos' | 'perfil' | 'novo' | 'detalhe' | 'config';
const emptyAddress: Address = { rua: '', numero: '', cep: '', cidade: '', latitude: NaN, longitude: NaN };
const days = ['SEGUNDA', 'TERCA', 'QUARTA', 'QUINTA', 'SEXTA', 'SABADO', 'DOMINGO'];

export default function App() {
  const [auth, setAuth] = useState<Auth | null>(savedAuth);
  const [screen, setScreen] = useState<Screen>(() => savedAuth() ? 'home' : 'welcome');
  const [role, setRole] = useState<Role>('CLIENTE');
  const [loginMode, setLoginMode] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [version, setVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [confirmExit, setConfirmExit] = useState(false);
  const logout = () => {
    sessionStorage.removeItem('sj-auth'); setAuth(null); setProfile(null); setOrders([]); setInvites([]);
    setOffers([]); setSlots([]); setSelected(null); setScreen('welcome'); setConfirmExit(false); setNotice('');
  };

  useEffect(() => {
    if (!auth) return;
    let active = true;
    setLoading(true); setError('');
    const token = auth.token;
    Promise.all([
      api<Profile>('/usuarios/me', token), api<Service[]>('/catalogo/servicos', token), api<Order[]>('/pedidos/meus', token),
      auth.perfil === 'PRESTADOR' ? api<Invite[]>('/pedidos/convites', token) : Promise.resolve([]),
      auth.perfil === 'PRESTADOR' ? api<Offer[]>('/prestadores/me/servicos', token) : Promise.resolve([]),
      auth.perfil === 'PRESTADOR' ? api<Slot[]>('/prestadores/me/disponibilidade', token) : Promise.resolve([]),
    ]).then(([p, s, o, i, f, d]) => {
      if (active) { setProfile(p); setServices(s); setOrders(o); setInvites(i); setOffers(f); setSlots(d); }
    }).catch(e => {
      if (active) { if (e instanceof ApiError && e.status === 401) logout(); setError(e.message); }
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [auth, version]);

  async function act(action: () => Promise<unknown>, message: string, after?: () => void) {
    if (pending.current) return false;
    pending.current = true; setBusy(true); setError(''); setNotice('');
    try { await action(); setNotice(message); setVersion(v => v + 1); after?.(); return true; }
    catch (e) {
      if (e instanceof ApiError && e.status === 401 && auth) logout();
      setError(e instanceof Error ? e.message : 'Não foi possível concluir.'); return false;
    } finally { pending.current = false; setBusy(false); }
  }
  const open = (id: number) => { setSelected(id); setScreen('detalhe'); setNotice(''); setError(''); };
  const order = orders.find(o => o.id === selected);
  const request = <T,>(path: string, method = 'GET', body?: unknown) => api<T>(path, auth?.token, method, body);
  const choose = (r: Role, login = false) => { setRole(r); setLoginMode(login); setError(''); setScreen('auth'); };

  return <div className="min-h-screen bg-muted flex justify-center">
    <div className="relative w-full max-w-[420px] min-h-screen bg-background flex flex-col shadow-xl overflow-clip">
      {error && <div role="alert" className="m-4 rounded-xl border border-destructive bg-background p-3 text-sm text-destructive">{error}</div>}
      {notice && <div role="status" className="m-4 rounded-xl bg-accent p-3 text-sm text-primary">{notice}</div>}
      {loading && <p role="status" className="p-3 text-center text-sm text-muted-foreground">Atualizando seus dados...</p>}
      <div className="flex flex-1 flex-col animate-screen">
        {screen === 'welcome' && <Welcome onPick={choose} />}
        {screen === 'auth' && <AuthForm role={role} setRole={setRole} login={loginMode} setLogin={setLoginMode} busy={busy}
          back={() => setScreen('welcome')} submit={(data, login) => act(async () => {
            const result = await api<Auth>(login ? '/auth/login' : '/auth/cadastro', undefined, 'POST', data);
            if (!['CLIENTE', 'PRESTADOR'].includes(result.perfil)) throw new Error('Use uma conta de cliente ou prestador.');
            sessionStorage.setItem('sj-auth', JSON.stringify(result)); setAuth(result); setScreen('home');
          }, 'Você entrou na sua conta.')} />}
        {auth && <>
          {screen === 'home' && <div className="flex-1 px-6 pb-28">
            <Logo />
            <div className="flex justify-between items-center border-t pt-4"><h1 className="text-lg">Olá, <b>{(profile?.nome ?? auth.nome).split(' ')[0]}!</b> 👋</h1>
              <button aria-label="Atualizar pedidos" disabled={loading} onClick={() => setVersion(v => v + 1)}><RefreshCw size={20} /></button></div>
            {auth.perfil === 'CLIENTE' ? <Btn onClick={() => setScreen('novo')}><Plus className="inline mr-2" size={20} />Solicitar serviço</Btn>
              : <><div className="mt-5 rounded-2xl bg-gradient-brand p-5 text-primary-foreground"><p className="text-sm">Serviços concluídos</p><b className="text-3xl">{orders.filter(o => o.status === 'CONCLUIDO').length}</b></div>
                <Btn variant="outline" onClick={() => setScreen('config')}><Wrench className="inline mr-2" size={18} />Configurar serviços e horários</Btn>
                <h2 className="mt-6 mb-3 font-bold">Convites recebidos</h2>
                {!invites.length && <div className="text-center text-sm text-muted-foreground"><img src={worker} alt="Prestador aguardando" className="mx-auto h-32" /><p>Nenhum convite no momento. Configure seus serviços e endereço para receber pedidos.</p></div>}
                {invites.map(i => <div key={i.pedidoId} className="my-3 rounded-2xl border p-4"><h3 className="font-bold">{i.servicoNome}</h3><p className="text-sm">{i.descricao}</p><p>{money(i.valorProposto)} · {i.viabilidade.distanciaKm} km</p><p className="text-sm">{i.endereco.cidade}</p>
                  <Btn disabled={busy} onClick={() => act(() => request(`/pedidos/${i.pedidoId}/aceitar`, 'PUT'), 'Pedido aceito.')}>Aceitar</Btn>
                  <Btn variant="outline" disabled={busy} onClick={() => act(() => request(`/pedidos/${i.pedidoId}/recusar`, 'PUT'), 'Convite recusado.')}>Recusar</Btn></div>)}
              </>}
            <h2 className="mt-6 mb-3 font-bold">Pedidos recentes</h2>
            {!orders.length && !loading && <div className="rounded-2xl border p-8 text-center text-sm text-muted-foreground">Você ainda não tem pedidos.</div>}
            {orders.slice(0, 3).map(o => <button key={o.id} onClick={() => open(o.id)} className="mb-3 block w-full rounded-2xl border p-4 text-left hover:border-primary">
              <div className="flex justify-between gap-3"><b>{o.servicoNome}</b><span className="text-xs text-primary">{statusLabel[o.status]}</span></div><p className="line-clamp-2 text-sm text-muted-foreground">{o.descricao}</p><p className="mt-2 text-sm">{money(o.valorFinal ?? o.valorProposto)}</p>
            </button>)}
            {orders.length > 0 && <Btn variant="outline" onClick={() => setScreen('pedidos')}>Ver todos os pedidos</Btn>}
          </div>}
          {screen === 'pedidos' && <OrdersPage orders={orders} role={auth.perfil} loading={loading} refresh={() => setVersion(v => v + 1)} open={open} create={() => setScreen('novo')} />}
          {screen === 'perfil' && profile && <ProfileForm key={JSON.stringify(profile)} profile={profile} busy={busy} save={(data, endereco) => act(async () => {
            await request('/usuarios/me', 'PUT', data);
            if (endereco) await request('/usuarios/me/endereco', 'PUT', endereco);
          }, 'Perfil atualizado.')} />}
          {screen === 'novo' && <NewOrder services={services} initialAddress={profile?.endereco ?? null} busy={busy} back={() => setScreen('home')}
            submit={data => act(() => request('/pedidos', 'POST', data), 'Pedido criado e salvo.', () => setScreen('pedidos'))} />}
          {screen === 'config' && <ProviderConfig services={services} offers={offers} slots={slots} busy={busy} back={() => setScreen('home')}
            act={(path, method, body) => act(() => request(path, method, body), 'Configuração salva.')} />}
          {screen === 'detalhe' && order && <OrderDetail key={order.id} order={order} auth={auth} busy={busy} back={() => setScreen('pedidos')}
            act={(path, method, body, message) => act(() => request(path, method, body), message)} />}
          {screen === 'detalhe' && !order && !loading && <div className="p-6"><p>Pedido não encontrado na lista.</p><Btn onClick={() => setScreen('pedidos')}>Voltar</Btn></div>}
        </>}
      </div>
      {auth && ['home', 'pedidos', 'perfil'].includes(screen) && <nav className="fixed bottom-5 left-1/2 flex w-[min(340px,85vw)] -translate-x-1/2 justify-around rounded-full bg-gradient-brand p-2 text-primary-foreground shadow-soft">
        {([['home', Home, 'Início'], ['pedidos', ClipboardList, 'Pedidos'], ['perfil', User, 'Perfil']] as const).map(([s, Icon, label]) => <button key={s} aria-label={label} onClick={() => setScreen(s)} className={`rounded-full p-3 ${screen === s ? 'bg-accent-foreground' : ''}`}><Icon size={20} /></button>)}
        <button aria-label="Sair" onClick={() => setConfirmExit(true)} className="p-3"><LogOut size={20} /></button>
      </nav>}
      {confirmExit && <div role="dialog" aria-modal="true" aria-label="Sair da conta" className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-6"><div className="w-full max-w-sm rounded-3xl bg-background p-6"><h2 className="text-lg font-bold">Sair da conta?</h2><Btn onClick={logout}>Sim, sair</Btn><Btn variant="outline" onClick={() => setConfirmExit(false)}>Cancelar</Btn></div></div>}
    </div>
  </div>;
}

function Logo() {
  return <div className="flex items-center justify-center gap-2 py-4"><img src={logo} alt="" className="h-8 w-8" /><span className="text-lg font-bold text-primary">Serviço<span className="text-accent-foreground">Já</span></span></div>;
}
function Btn({ children, onClick, variant = 'solid', disabled = false, type = 'button' }: { children: ReactNode; onClick?: () => void; variant?: 'solid' | 'outline'; disabled?: boolean; type?: 'button' | 'submit' }) {
  return <button type={type} onClick={onClick} disabled={disabled} className={`mt-3 w-full rounded-full px-4 py-3 text-sm font-semibold transition disabled:opacity-50 disabled:cursor-default ${variant === 'solid' ? 'bg-gradient-brand text-primary-foreground shadow-soft' : 'border-2 border-primary text-primary hover:bg-accent'}`}>{children}</button>;
}
function Field({ label, ...props }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return <label className="block"><span className="mb-1 block text-sm font-semibold">{label}</span><input {...props} className="w-full rounded-xl border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" /></label>;
}
function Welcome({ onPick }: { onPick: (role: Role, login?: boolean) => void }) {
  return <div className="flex flex-1 flex-col px-6 pb-8"><Logo /><div className="rounded-3xl bg-gradient-shine p-6 text-primary-foreground shadow-soft"><h1 className="text-2xl font-extrabold">Profissionais perto de você, em minutos</h1><p className="mt-2 text-sm">Solicite um serviço e acompanhe o atendimento.</p></div>
    <div className="mt-5 space-y-3 stagger">{([[Zap, 'Rápido', 'Solicite serviços em poucos passos'], [MapPin, 'Por perto', 'Encontre profissionais da sua região'], [Star, 'Avaliados', 'Consulte a reputação dos profissionais'], [Shield, 'Direto', 'Combine detalhes pelo chat']] as const).map(([Icon, title, text]) => <div key={title} className="flex gap-3 rounded-2xl border p-3"><div className="rounded-xl bg-accent p-3 text-primary"><Icon size={20} /></div><div><b>{title}</b><p className="text-xs text-muted-foreground">{text}</p></div></div>)}</div>
    <div className="mt-auto pt-6"><Btn onClick={() => onPick('CLIENTE')}>Sou Cliente · preciso de um serviço</Btn><Btn variant="outline" onClick={() => onPick('PRESTADOR')}>Sou Prestador · quero oferecer serviços</Btn><p className="mt-4 text-center text-sm">Já tem conta? <button className="font-semibold text-primary" onClick={() => onPick('CLIENTE', true)}>Entrar</button></p></div></div>;
}

function AuthForm({ role, setRole, login, setLogin, busy, back, submit }: { role: Role; setRole: (r: Role) => void; login: boolean; setLogin: (v: boolean) => void; busy: boolean; back: () => void; submit: (data: unknown, login: boolean) => Promise<boolean> }) {
  const [values, setValues] = useState({ nome: '', cpf: '', telefone: '', email: '', senha: '' });
  return <form className="flex-1 px-6 pb-8" onSubmit={e => { e.preventDefault(); void submit(login ? { email: values.email, senha: values.senha } : { ...values, perfil: role }, login); }}>
    <button type="button" onClick={back} aria-label="Voltar" className="mt-4"><ArrowLeft /></button><Logo /><h1 className="text-2xl font-extrabold">{login ? 'Entrar na conta' : 'Criar conta'}</h1>
    {!login && <div className="my-5 grid grid-cols-2 gap-3">{(['CLIENTE', 'PRESTADOR'] as const).map(r => <button type="button" key={r} onClick={() => setRole(r)} className={`rounded-xl border-2 p-3 ${role === r ? 'border-primary bg-accent' : ''}`}>{r === 'CLIENTE' ? 'Cliente' : 'Prestador'}</button>)}</div>}
    <div className="mt-5 space-y-4">{!login && <><Field label="Nome completo" required value={values.nome} autoComplete="name" onChange={e => setValues({ ...values, nome: e.target.value })} /><Field label="CPF" required value={values.cpf} inputMode="numeric" onChange={e => setValues({ ...values, cpf: e.target.value })} /><Field label="Telefone" required value={values.telefone} autoComplete="tel" onChange={e => setValues({ ...values, telefone: e.target.value })} /></>}
      <Field label="E-mail" required type="email" autoComplete="email" value={values.email} onChange={e => setValues({ ...values, email: e.target.value })} /><Field label="Senha" required type="password" minLength={login ? 1 : 8} autoComplete={login ? 'current-password' : 'new-password'} value={values.senha} onChange={e => setValues({ ...values, senha: e.target.value })} /></div>
    <Btn type="submit" disabled={busy}>{busy ? 'Aguarde...' : login ? 'Entrar' : 'Criar conta'}</Btn><Btn variant="outline" onClick={() => setLogin(!login)}>{login ? 'Ainda não tenho conta' : 'Já tenho conta'}</Btn>
  </form>;
}

function AddressFields({ value, change }: { value: Address; change: (a: Address) => void }) {
  const [gpsError, setGpsError] = useState('');
  const [locating, setLocating] = useState(false);
  return <div className="space-y-3"><Field label="Rua" required value={value.rua} onChange={e => change({ ...value, rua: e.target.value })} /><Field label="Número" value={value.numero} onChange={e => change({ ...value, numero: e.target.value })} /><Field label="Cidade" required value={value.cidade} onChange={e => change({ ...value, cidade: e.target.value })} /><Field label="CEP" value={value.cep} pattern="[0-9]{5}-?[0-9]{3}|" onChange={e => change({ ...value, cep: e.target.value })} />
    <div className="grid grid-cols-2 gap-3"><Field label="Latitude" required type="number" min={-90} max={90} step="any" value={Number.isFinite(value.latitude) ? value.latitude : ''} onChange={e => change({ ...value, latitude: e.target.valueAsNumber })} /><Field label="Longitude" required type="number" min={-180} max={180} step="any" value={Number.isFinite(value.longitude) ? value.longitude : ''} onChange={e => change({ ...value, longitude: e.target.valueAsNumber })} /></div>
    <Btn variant="outline" disabled={locating} onClick={() => {
      setGpsError(''); if (!navigator.geolocation) { setGpsError('Localização indisponível. Preencha as coordenadas.'); return; }
      setLocating(true); navigator.geolocation.getCurrentPosition(p => { change({ ...value, latitude: p.coords.latitude, longitude: p.coords.longitude }); setLocating(false); }, () => { setGpsError('Não foi possível detectar. Permita a localização ou preencha as coordenadas.'); setLocating(false); }, { timeout: 10000 });
    }}>{locating ? 'Localizando...' : 'Detectar minha localização'}</Btn><p className="text-xs text-muted-foreground">Confira as coordenadas do local: elas são usadas para localizar prestadores próximos.</p>{gpsError && <p role="alert" className="text-sm text-destructive">{gpsError}</p>}
  </div>;
}

function ProfileForm({ profile, busy, save }: { profile: Profile; busy: boolean; save: (data: unknown, address?: Address) => Promise<boolean> }) {
  const [nome, setNome] = useState(profile.nome); const [telefone, setTelefone] = useState(profile.telefone);
  const [address, setAddress] = useState<Address>(profile.endereco ?? emptyAddress);
  const [editAddress, setEditAddress] = useState(!!profile.endereco);
  return <form className="px-6 pb-28" onSubmit={e => { e.preventDefault(); void save({ nome, telefone }, editAddress ? address : undefined); }}><Logo /><h1 className="text-xl font-bold">Meu perfil</h1><p className="mb-5 text-sm text-muted-foreground">{profile.email} · {profile.perfil === 'CLIENTE' ? 'Cliente' : 'Prestador'}</p><div className="space-y-4"><Field label="Nome completo" required value={nome} onChange={e => setNome(e.target.value)} /><Field label="Telefone" required value={telefone} onChange={e => setTelefone(e.target.value)} /><label className="flex gap-2"><input type="checkbox" checked={editAddress} onChange={e => setEditAddress(e.target.checked)} />Cadastrar ou atualizar endereço</label>{editAddress && <AddressFields value={address} change={setAddress} />}</div><Btn type="submit" disabled={busy}>Salvar perfil</Btn></form>;
}

function NewOrder({ services, initialAddress, busy, back, submit }: { services: Service[]; initialAddress: Address | null; busy: boolean; back: () => void; submit: (data: unknown) => Promise<boolean> }) {
  const [step, setStep] = useState(1); const [service, setService] = useState(services[0]?.id ?? 0);
  const [description, setDescription] = useState(''); const [price, setPrice] = useState('');
  const [address, setAddress] = useState(initialAddress ?? emptyAddress);
  const [mode, setMode] = useState('HOJE'); const [urgent, setUrgent] = useState(false); const [date, setDate] = useState('');
  useEffect(() => { if (!service && services[0]) setService(services[0].id); }, [services, service]);
  return <form className="flex-1 px-6 pb-8" onSubmit={e => {
    e.preventDefault(); if (step < 4) { setStep(step + 1); return; }
    void submit({ servicoId: service, descricao: description, valorProposto: Number(price), modalidade: mode, urgente: mode === 'HOJE' && urgent, dataHoraServico: mode === 'AGENDADO' ? date + ':00' : null, endereco: address, fotos: [] });
  }}><div className="flex items-center gap-4 py-5"><button type="button" onClick={() => step > 1 ? setStep(step - 1) : back()} aria-label="Voltar"><ArrowLeft /></button><h1 className="font-bold">Novo pedido ({step}/4)</h1></div><div className="mb-6 grid grid-cols-4 gap-2">{[1, 2, 3, 4].map(i => <div key={i} className={`h-1 rounded ${i <= step ? 'bg-primary' : 'bg-muted'}`} />)}</div>
    {step === 1 && <><h2 className="mb-4 font-bold">Qual serviço você precisa?</h2>{!services.length && <p>O catálogo está vazio. Solicite o cadastro dos serviços.</p>}<div className="grid grid-cols-2 gap-3">{services.map(s => <button key={s.id} type="button" onClick={() => setService(s.id)} className={`rounded-xl border-2 p-4 text-left ${service === s.id ? 'border-primary bg-accent' : ''}`}><Wrench size={20} className="mb-2 text-primary" /><b className="text-sm">{s.nome}</b></button>)}</div></>}
    {step === 2 && <div className="space-y-4"><label className="block font-semibold">Descreva o serviço<textarea required maxLength={1000} rows={5} value={description} onChange={e => setDescription(e.target.value)} className="mt-2 w-full rounded-xl border p-3 font-normal" /></label><Field label="Valor proposto (R$)" required type="number" min="0.01" step="0.01" value={price} onChange={e => setPrice(e.target.value)} /></div>}
    {step === 3 && <><h2 className="mb-4 font-bold">Onde será o serviço?</h2><AddressFields value={address} change={setAddress} /></>}
    {step === 4 && <div className="space-y-4"><label className="block font-semibold">Quando?<select className="mt-2 w-full rounded-xl border p-3" value={mode} onChange={e => setMode(e.target.value)}><option value="HOJE">Hoje</option><option value="ESTA_SEMANA">Esta semana</option><option value="AGENDADO">Agendado</option></select></label>{mode === 'HOJE' && <label className="flex gap-2"><input type="checkbox" checked={urgent} onChange={e => setUrgent(e.target.checked)} />É urgente</label>}{mode === 'AGENDADO' && <Field label="Data e hora" type="datetime-local" required value={date} onChange={e => setDate(e.target.value)} />}<div className="rounded-2xl bg-accent p-4 text-sm"><p>{services.find(s => s.id === service)?.nome}</p><p>{money(Number(price))}</p><p>{address.rua}, {address.numero} · {address.cidade}</p></div></div>}
    <Btn type="submit" disabled={busy || !service}>{busy ? 'Enviando...' : step < 4 ? 'Continuar' : 'Confirmar pedido'}</Btn>
  </form>;
}

function ProviderConfig({ services, offers, slots, busy, back, act }: { services: Service[]; offers: Offer[]; slots: Slot[]; busy: boolean; back: () => void; act: (path: string, method: string, body?: unknown) => Promise<boolean> }) {
  const [id, setId] = useState(services[0]?.id ?? 0); const [price, setPrice] = useState(''); const [radius, setRadius] = useState('10');
  const [day, setDay] = useState(days[0]); const [start, setStart] = useState('08:00'); const [end, setEnd] = useState('18:00');
  useEffect(() => { if (!id && services[0]) setId(services[0].id); }, [services, id]);
  return <div className="px-6 pb-8"><button onClick={back} aria-label="Voltar" className="mt-5"><ArrowLeft /></button><Logo /><h1 className="text-xl font-bold">Configurar atendimento</h1><p className="mt-2 text-sm text-muted-foreground">Cadastre seu endereço no perfil antes de receber pedidos.</p>
    <form className="mt-6 space-y-3" onSubmit={e => { e.preventDefault(); void act('/prestadores/me/servicos', 'POST', { servicoId: id, precoBase: Number(price) }); }}><h2 className="font-bold">Serviços e preços</h2><select aria-label="Serviço oferecido" value={id} onChange={e => setId(Number(e.target.value))} className="w-full rounded-xl border p-3">{services.map(s => <option key={s.id} value={s.id}>{s.nome}</option>)}</select><Field label="Preço mínimo (R$)" required type="number" min="0.01" step="0.01" value={price} onChange={e => setPrice(e.target.value)} /><Btn type="submit" disabled={busy || !id}>Adicionar serviço</Btn></form>
    {offers.map(o => <div key={o.servicoId} className="mt-3 rounded-xl border p-3"><p>{o.servicoNome} · {money(o.precoBase)}</p><Btn variant="outline" disabled={busy} onClick={() => act(`/prestadores/me/servicos/${o.servicoId}`, 'DELETE')}>Remover</Btn></div>)}
    <form className="mt-6" onSubmit={e => { e.preventDefault(); void act('/prestadores/me/raio', 'PUT', { raioAtuacaoKm: Number(radius) }); }}><Field label="Novo raio de atendimento (km)" required type="number" min="1" max="200" step="0.1" value={radius} onChange={e => setRadius(e.target.value)} /><Btn type="submit" disabled={busy}>Atualizar raio</Btn></form>
    <h2 className="mt-6 font-bold">Horários disponíveis</h2>{slots.map((s, i) => <div key={i} className="mt-3 rounded-xl border p-3"><p>{s.diaSemana}: {s.horaInicio}–{s.horaFim}</p><Btn variant="outline" disabled={busy} onClick={() => act('/prestadores/me/disponibilidade', 'PUT', { horarios: slots.filter((_, n) => n !== i) })}>Remover horário</Btn></div>)}
    <form className="mt-4 space-y-3" onSubmit={e => { e.preventDefault(); void act('/prestadores/me/disponibilidade', 'PUT', { horarios: [...slots, { diaSemana: day, horaInicio: start, horaFim: end }] }); }}><select aria-label="Dia da semana" value={day} onChange={e => setDay(e.target.value)} className="w-full rounded-xl border p-3">{days.map(d => <option key={d}>{d}</option>)}</select><Field label="Início" type="time" required value={start} onChange={e => setStart(e.target.value)} /><Field label="Fim" type="time" required value={end} onChange={e => setEnd(e.target.value)} /><Btn type="submit" disabled={busy}>Adicionar horário</Btn></form>
  </div>;
}

function OrderReview({ order, auth, busy, act }: { order: Order; auth: Auth; busy: boolean; act: (path: string, method: string, body: unknown, message: string) => Promise<boolean> }) {
  const [state, setState] = useState<'checking' | 'ready' | 'sent' | 'error'>('checking');
  const [review, setReview] = useState<{ nota: number; comentario: string | null } | null>(null);
  const [rating, setRating] = useState('5');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const submitting = useRef(false);

  useEffect(() => {
    let active = true;
    setState('checking');
    setError('');
    myOrderReview(order, auth).then(existing => {
      if (active) { setReview(existing); setState(existing ? 'sent' : 'ready'); }
    }).catch(e => {
      if (active) { setError(e.message); setState('error'); }
    });
    return () => { active = false; };
  }, [order.id, order.clienteId, order.prestadorId, auth.id, auth.perfil, auth.token, attempt]);

  if (state === 'checking') return <p role="status" className="text-sm text-muted-foreground">Consultando sua avaliação...</p>;
  if (state === 'error') return <div role="alert"><p className="text-sm text-destructive">Não foi possível consultar sua avaliação. {error}</p><Btn variant="outline" onClick={() => setAttempt(n => n + 1)}>Tentar novamente</Btn></div>;
  if (state === 'sent') return <div className="rounded-2xl bg-accent p-4"><h2 className="font-bold">Avaliação enviada</h2><p className="mt-2 text-sm">Você já avaliou este pedido.</p>{review && <><p className="mt-2 font-semibold">Nota: {review.nota} de 5</p>{review.comentario && <p className="mt-1 break-words text-sm">{review.comentario}</p>}</>}</div>;

  return <div><h2 className="font-bold">Avaliar atendimento</h2><form onSubmit={async e => {
    e.preventDefault();
    if (busy || submitting.current || state !== 'ready') return;
    submitting.current = true;
    try {
      if (await act(`/pedidos/${order.id}/avaliacao`, 'POST', { nota: Number(rating), comentario: comment }, 'Avaliação salva.')) {
        setReview({ nota: Number(rating), comentario: comment.trim() || null });
        setState('sent');
      } else {
        // Outra aba pode ter enviado enquanto o formulário estava aberto.
        setAttempt(n => n + 1);
      }
    } finally { submitting.current = false; }
  }}><label className="mt-3 block">Nota<select value={rating} onChange={e => setRating(e.target.value)} className="ml-3 rounded border p-2">{[1, 2, 3, 4, 5].map(n => <option key={n}>{n}</option>)}</select></label><Field label="Comentário (opcional)" maxLength={500} value={comment} onChange={e => setComment(e.target.value)} /><Btn type="submit" disabled={busy}>Enviar avaliação</Btn></form></div>;
}

function OrderDetail({ order: o, auth, busy, back, act }: { order: Order; auth: Auth; busy: boolean; back: () => void; act: (path: string, method: string, body: unknown, message: string) => Promise<boolean> }) {
  const [messages, setMessages] = useState<Message[]>([]); const [text, setText] = useState(''); const [chatError, setChatError] = useState('');
  const canChat = !!o.prestadorId;
  useEffect(() => {
    if (!canChat) return;
    let active = true;
    const load = () => api<Message[]>(`/pedidos/${o.id}/mensagens`, auth.token).then(m => { if (active) { setMessages(m); setChatError(''); } }).catch(e => { if (active) setChatError(e.message); });
    void load(); const interval = window.setInterval(load, 10000);
    return () => { active = false; window.clearInterval(interval); };
  }, [o.id, canChat, auth.token]);
  return <div className="px-6 pb-8"><button onClick={back} aria-label="Voltar" className="mt-5"><ArrowLeft /></button><Logo /><div className="rounded-3xl bg-gradient-shine p-6 text-primary-foreground"><h1 className="text-2xl font-bold">{o.servicoNome}</h1><p className="mt-2">{statusLabel[o.status]}</p></div><div className="my-5 space-y-3 rounded-2xl border p-4"><p>{o.descricao}</p><p>{o.endereco.rua}, {o.endereco.numero} · {o.endereco.cidade}</p><p>{money(o.valorFinal ?? o.valorProposto)}</p><p>Cliente: {o.clienteNome}</p><p>Prestador: {o.prestadorNome ?? 'Aguardando aceite'}</p>{o.dataHoraServico && <p>Agendado: {o.dataHoraServico.replace('T', ' ')}</p>}</div>
    {auth.perfil === 'CLIENTE' && ['ABERTO', 'ACEITO'].includes(o.status) && <Btn variant="outline" disabled={busy} onClick={() => { if (window.confirm('Cancelar este pedido?')) void act(`/pedidos/${o.id}/cancelar`, 'PUT', undefined, 'Pedido cancelado.'); }}>Cancelar pedido</Btn>}
    {auth.perfil === 'PRESTADOR' && o.status === 'ACEITO' && <Btn disabled={busy} onClick={() => act(`/pedidos/${o.id}/iniciar`, 'PUT', undefined, 'Atendimento iniciado.')}>Iniciar serviço</Btn>}
    {auth.perfil === 'PRESTADOR' && o.status === 'EM_ANDAMENTO' && <Btn disabled={busy} onClick={() => act(`/pedidos/${o.id}/concluir`, 'PUT', {}, 'Serviço concluído.')}>Concluir serviço pelo valor proposto</Btn>}
    {canChat && <section className="mt-6"><h2 className="font-bold">Conversa do pedido</h2>{chatError && <p role="alert" className="text-sm text-destructive">{chatError}</p>}<div className="my-3 max-h-72 space-y-2 overflow-y-auto">{!messages.length && <p className="text-sm text-muted-foreground">Nenhuma mensagem.</p>}{messages.map(m => <div key={m.id} className={`rounded-xl p-3 text-sm ${m.autorId === auth.id ? 'bg-accent' : 'bg-muted'}`}><b>{m.autorNome}</b><p className="break-words">{m.texto}</p></div>)}</div>{o.status !== 'CANCELADO' && <form onSubmit={async e => { e.preventDefault(); if (await act(`/pedidos/${o.id}/mensagens`, 'POST', { texto: text }, 'Mensagem enviada.')) { setText(''); try { setMessages(await api<Message[]>(`/pedidos/${o.id}/mensagens`, auth.token)); } catch (e) { setChatError((e as Error).message); } } }}><Field label="Mensagem" required maxLength={1000} value={text} onChange={e => setText(e.target.value)} /><Btn type="submit" disabled={busy || !text.trim()}>Enviar mensagem</Btn></form>}</section>}
    {o.status === 'CONCLUIDO' && <section className="mt-6"><OrderReview order={o} auth={auth} busy={busy} act={act} />
      {auth.perfil === 'CLIENTE' && <OrderPayment orderId={o.id} auth={auth} busy={busy} act={act} />}
    </section>}
    <Btn variant="outline" onClick={back}>Voltar aos pedidos</Btn>
  </div>;
}
