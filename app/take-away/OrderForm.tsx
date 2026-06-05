'use client';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';

type Product = { slug: string; name: string; price: number; description: string; image_url: string };
type CartItem = { slug: string; name: string; price: number; qty: number; image: string };
type InitialCustomer = { name?: string; email?: string; phone?: string } | null;

export function OrderForm({ products, initialCustomer = null, enabled = true, pauseReason = '' }: { products: Product[]; initialCustomer?: InitialCustomer; enabled?: boolean; pauseReason?: string }) {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const total = useMemo(() => cart.reduce((s, i) => s + i.price * i.qty, 0), [cart]);

  function add(item: Product) {
    if (!enabled) { setError(pauseReason || 'Los pedidos Take Away están temporalmente pausados.'); return; }
    setError('');
    setNotice(`${item.name} añadido al carrito.`);
    setCart((c) => {
      const e = c.find((x) => x.slug === item.slug);
      return e ? c.map((x) => x.slug === item.slug ? { ...x, qty: x.qty + 1 } : x) : [...c, { slug: item.slug, name: item.name, price: Number(item.price), qty: 1, image: item.image_url }];
    });
  }
  function update(slug: string, qty: number) { setCart((c) => c.map((x) => x.slug === slug ? { ...x, qty } : x).filter((x) => x.qty > 0)); }

  async function submit(formData: FormData) {
    if (!enabled) {
      setError(pauseReason || 'Los pedidos Take Away están temporalmente pausados.');
      return;
    }
    setLoading(true);
    setError('');
    if (!cart.length) {
      setError('Añade al menos un producto al carrito.');
      setLoading(false);
      return;
    }
    const pickupDate = String(formData.get('pickup_date'));
    const pickupHour = String(formData.get('pickup_hour'));
    const payload = {
      name: String(formData.get('name')),
      phone: String(formData.get('phone')),
      email: String(formData.get('email') || ''),
      pickup_time: new Date(`${pickupDate}T${pickupHour}:00`).toISOString(),
      notes: String(formData.get('notes') || ''),
      website: String(formData.get('website') || ''),
      products: cart.map(({ qty, slug }) => ({ qty, slug })),
    };
    const res = await fetch('/api/takeaway', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(json.error || 'No se pudo enviar el pedido.');
      return;
    }
    router.push(`/take-away/seguimiento?id=${json.id}&code=${json.tracking_code}`);
  }

  return (
    <section id="pedido" className="container grid gap-8 py-20 xl:grid-cols-[1fr_320px]">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.25em] text-gold">Elige tus productos</p>
        {!enabled ? <div className="mb-6 rounded-2xl bg-red-50 p-4 text-sm text-red-800"><b>Pedidos Take Away temporalmente no disponibles.</b><br />{pauseReason || 'En este momento no estamos aceptando nuevos pedidos online.'}</div> : null}
        <h2 className="serif mb-8 text-5xl">Carrito Take Away</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {products.map((item) => (
            <article key={item.slug} className="card overflow-hidden">
              <div className="relative h-44 overflow-hidden"><img src={item.image_url} alt={item.name} className="h-full w-full object-cover transition duration-300 hover:scale-[1.03]" /></div>
              <div className="p-5"><div className="flex items-start justify-between gap-4"><h3 className="serif text-2xl">{item.name}</h3><b className="text-gold">{Number(item.price).toFixed(2).replace('.', ',')} €</b></div><p className="mt-2 min-h-12 text-sm text-ink/65">{item.description}</p><button type="button" disabled={!enabled} onClick={() => add(item)} className="btn btn-outline mt-4 w-full justify-center disabled:opacity-50"><Plus size={16} />Añadir</button></div>
            </article>
          ))}
        </div>
      </div>
      <form action={submit} className="card h-fit p-6 xl:sticky xl:top-32">
        <div className="mb-5 flex items-center justify-between"><h3 className="serif text-4xl">Tu pedido</h3><ShoppingBag className="text-gold" /></div>
        {notice ? <p className="mb-3 rounded bg-green-50 p-3 text-sm text-green-700">{notice}</p> : null}
        {cart.length ? <div className="space-y-3 border-y border-ink/10 py-4">{cart.map((item) => <div key={item.slug} className="flex items-center gap-3"><img src={item.image} alt="" className="h-14 w-14 rounded-xl object-cover" /><div className="min-w-0 flex-1"><p className="font-semibold">{item.name}</p><p className="text-sm text-ink/55">{item.price.toFixed(2).replace('.', ',')} €</p></div><div className="flex items-center gap-2"><button type="button" onClick={() => update(item.slug, item.qty - 1)} className="rounded border p-1"><Minus size={14} /></button><span>{item.qty}</span><button type="button" onClick={() => update(item.slug, item.qty + 1)} className="rounded border p-1"><Plus size={14} /></button><button type="button" onClick={() => update(item.slug, 0)} className="text-red-700"><Trash2 size={16} /></button></div></div>)}</div> : <p className="rounded-2xl bg-cream p-5 text-sm text-ink/60">Añade productos de la carta para preparar tu pedido.</p>}
        <div className="my-5 flex justify-between text-xl"><span>Total</span><b className="serif text-3xl">{total.toFixed(2).replace('.', ',')} €</b></div>
        <p className="mb-5 rounded-2xl bg-cream p-4 text-sm text-ink/70"><b>Pago:</b> en el local al recoger.</p>
        <input name="website" tabIndex={-1} autoComplete="off" className="hidden" />
        <div className="grid gap-3"><input name="name" className="input" placeholder="Nombre y apellidos" defaultValue={initialCustomer?.name || ''} required /><input name="phone" className="input" placeholder="Teléfono" inputMode="numeric" pattern="[0-9]{9}" maxLength={9} defaultValue={initialCustomer?.phone || ''} onInput={(e) => { e.currentTarget.value = e.currentTarget.value.replace(/\D/g, '').slice(0, 9); }} title="Introduce 9 dígitos, solo números" required /><input name="email" className="input" type="email" placeholder="Email para seguimiento" defaultValue={initialCustomer?.email || ''} readOnly={Boolean(initialCustomer?.email)} /><div className="grid gap-3 sm:grid-cols-2"><input name="pickup_date" className="input" type="date" required /><input name="pickup_hour" className="input" type="time" required /></div><textarea name="notes" className="input min-h-24" placeholder="Notas: alergias, detalles, etc." /></div>
        {error ? <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
        <button disabled={loading || !enabled} className="btn btn-primary mt-5 w-full justify-center disabled:opacity-50">{loading ? 'Enviando...' : 'Confirmar pedido'}</button>
      </form>
    </section>
  );
}
