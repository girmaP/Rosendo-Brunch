'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

type InitialCustomer = { name?: string; email?: string; phone?: string } | null;

export function ContactForm({ initialCustomer = null }: { initialCustomer?: InitialCustomer }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(formData: FormData) {
    setLoading(true);
    setError('');
    const payload = {
      name: String(formData.get('name')),
      email: String(formData.get('email')),
      phone: String(formData.get('phone') || ''),
      subject: String(formData.get('subject') || ''),
      message: String(formData.get('message')),
      website: String(formData.get('website') || ''),
    };
    const res = await fetch('/api/messages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(json.error || 'No se pudo enviar el mensaje.');
      return;
    }
    router.push(`/contacto/seguimiento?id=${json.id}&code=${json.tracking_code}`);
  }

  return (
    <form action={submit} className="card grid gap-4 p-8">
      <h3 className="serif text-4xl">Envíanos un mensaje</h3>
      <div className="grid gap-4 md:grid-cols-2"><input name="name" className="input" placeholder="Nombre y apellidos" defaultValue={initialCustomer?.name || ''} required /><input name="email" className="input" type="email" placeholder="Email" defaultValue={initialCustomer?.email || ''} readOnly={Boolean(initialCustomer?.email)} required /></div>
      <input name="phone" className="input" placeholder="Teléfono" inputMode="numeric" pattern="[0-9]{9}" maxLength={9} defaultValue={initialCustomer?.phone || ''} onInput={(e) => { e.currentTarget.value = e.currentTarget.value.replace(/\D/g, '').slice(0, 9); }} title="Introduce 9 dígitos, solo números" />
      <input name="subject" className="input" placeholder="Asunto" required />
      <textarea name="message" className="input min-h-40" placeholder="Mensaje" required />
      <label className="text-sm"><input type="checkbox" required /> He leído y acepto la política de privacidad.</label>
      {error ? <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" />
      <button disabled={loading} className="btn btn-primary justify-center">{loading ? 'Enviando...' : 'Enviar mensaje'}</button>
    </form>
  );
}
