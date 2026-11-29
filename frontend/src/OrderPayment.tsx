import { useEffect, useRef, useState } from 'react';
import { money, orderPayment, type Auth, type Payment } from './api';

export default function OrderPayment({ orderId, auth, busy, act }: {
  orderId: number; auth: Auth; busy: boolean;
  act: (path: string, method: string, body: unknown, message: string) => Promise<boolean>;
}) {
  const [payment, setPayment] = useState<Payment | null>(null);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [sent, setSent] = useState(false);
  const submitting = useRef(false);
  useEffect(() => {
    let active = true;
    setChecking(true); setError('');
    orderPayment(orderId, auth.token).then(existing => { if (active) setPayment(existing); })
      .catch(e => { if (active) setError(e.message); })
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [orderId, auth.token, attempt]);

  const buttonClass = 'mt-3 w-full rounded-full bg-gradient-brand px-4 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50';
  return <section className="mt-6">
    <p className="text-sm text-muted-foreground">Pagamento de demonstração: não realiza cobrança real.</p>
    {checking ? <p role="status" className="mt-3 text-sm">Consultando pagamento...</p>
      : error ? <div role="alert"><p className="mt-3 text-sm text-destructive">Não foi possível consultar o pagamento. {error}</p><button type="button" className={buttonClass} onClick={() => setAttempt(n => n + 1)}>Tentar novamente</button></div>
      : payment || sent ? <div className="mt-3 rounded-xl bg-accent p-4"><h2 className="font-semibold">Pagamento registrado</h2>{payment && <p className="mt-1 text-sm">{money(payment.valor)} · {payment.forma} · {payment.status === 'PAGO' ? 'Pago' : payment.status}</p>}</div>
      : <button type="button" className={buttonClass} disabled={busy} onClick={async () => {
        if (busy || submitting.current) return;
        submitting.current = true;
        try {
          if (await act(`/pedidos/${orderId}/pagamento`, 'POST', { forma: 'PIX' }, 'Pagamento simulado registrado.')) setSent(true);
          setAttempt(n => n + 1);
        } finally { submitting.current = false; }
      }}>Simular pagamento por Pix</button>}
  </section>;
}
