'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

type InitialCustomer = { name?: string; email?: string; phone?: string } | null;

export function ReservationForm({ initialCustomer = null, enabled = true, pauseReason = '' }: { initialCustomer?: InitialCustomer; enabled?: boolean; pauseReason?: string }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(formData: FormData) {
    if (!enabled) {
      setError(pauseReason || 'Las reservas online están temporalmente pausadas.');
      return;
    }
    setLoading(true);
    setError('');
    const date = String(formData.get('date'));
    if (new Date(date) < new Date(new Date().toDateString())) {
      setError('La fecha debe ser futura.');
      setLoading(false);
      return;
    }
    const payload = {
      date,
      time: String(formData.get('time')),
      guests: Number(formData.get('guests')),
      name: String(formData.get('name')),
      phone: String(formData.get('phone')),
      email: String(formData.get('email')),
      notes: String(formData.get('notes') || ''),
      website: String(formData.get('website') || ''),
    };
    const res = await fetch('/api/reservations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(json.error || 'No se pudo enviar la reserva.');
      return;
    }
    router.push(`/reservas/seguimiento?id=${json.id}&code=${json.tracking_code}`);
  }

  return (
    <form action={submit} className="card grid gap-4 p-8">
      <h3 className="serif text-4xl text-gold">Datos de la reserva</h3>
      {!enabled ? <div className="rounded-2xl bg-red-50 p-4 text-sm text-red-800"><b>Reservas temporalmente no disponibles.</b><br />{pauseReason || 'En este momento no estamos aceptando nuevas reservas online. Puedes llamarnos para consultar disponibilidad.'}</div> : null}
      <div className="grid gap-4 md:grid-cols-2"><input name="date" className="input" type="date" required /><input name="time" className="input" type="time" required /></div>
      <input name="guests" className="input" type="number" min="1" placeholder="Número de personas" required />
      <input name="name" className="input" placeholder="Nombre y apellidos" defaultValue={initialCustomer?.name || ''} required />
      <input name="phone" className="input" placeholder="Teléfono" inputMode="numeric" pattern="[0-9]{9}" maxLength={9} defaultValue={initialCustomer?.phone || ''} onInput={(e) => { e.currentTarget.value = e.currentTarget.value.replace(/\D/g, '').slice(0, 9); }} title="Introduce 9 dígitos, solo números" required />
      <input name="email" className="input" type="email" placeholder="Email" defaultValue={initialCustomer?.email || ''} readOnly={Boolean(initialCustomer?.email)} required />
      <textarea name="notes" className="input min-h-32" placeholder="Comentarios (opcional)" />
      {error ? <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" />
      <button disabled={loading || !enabled} className="btn btn-primary justify-center disabled:opacity-50">{loading ? 'Enviando...' : 'Reservar mesa'}</button>
      <p className="text-xs text-ink/55">Al enviar, podrás consultar el estado de tu reserva desde tu zona cliente y desde la página de seguimiento.</p>
    </form>
  );
}
