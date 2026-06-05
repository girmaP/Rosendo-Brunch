'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function ReviewForm() {
  const router = useRouter();
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(formData: FormData) {
    setMsg('');
    setError('');
    setLoading(true);
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: String(formData.get('name')),
        rating: Number(formData.get('rating')),
        content: String(formData.get('content')),
        website: String(formData.get('website') || ''),
      }),
    });
    const json = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setError(json.error || 'No se pudo guardar la opinión.');
      return;
    }
    setMsg('Gracias. Tu opinión ya está publicada.');
    router.refresh();
  }

  return (
    <form action={submit} className="card grid gap-4 p-7">
      <h2 className="serif text-4xl">Deja tu opinión</h2>
      <input name="name" className="input" placeholder="Nombre" required />
      <select name="rating" className="input" defaultValue="5">
        <option value="5">5 estrellas</option><option value="4">4 estrellas</option><option value="3">3 estrellas</option><option value="2">2 estrellas</option><option value="1">1 estrella</option>
      </select>
      <textarea name="content" className="input min-h-32" placeholder="Cuéntanos tu experiencia" required />
      {msg ? <p className="rounded bg-green-50 p-3 text-green-700">{msg}</p> : null}
      {error ? <p className="rounded bg-red-50 p-3 text-red-700">{error}</p> : null}
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" />
      <button disabled={loading} className="btn btn-primary justify-center">{loading ? 'Enviando...' : 'Enviar opinión'}</button>
    </form>
  );
}
