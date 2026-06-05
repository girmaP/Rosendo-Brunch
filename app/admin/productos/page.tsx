export const dynamic = 'force-dynamic';

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ActionNotice, BackofficeShell, FilterForm, KpiCards, PageHead, PrimaryButton, SmallButton, StatusBadge } from '@/components/NewAdmin';
import { adminList, saveProduct, setProductVisible, str, type SearchParams } from '@/lib/adminBackoffice';

function enc(value: string) {
  return encodeURIComponent(value);
}

async function submitProduct(formData: FormData) {
  'use server';
  const result = await saveProduct(formData);
  if (result?.ok) redirect('/admin/productos?ok=' + enc(formData.get('id') ? 'Producto actualizado y visible en la web según su configuración.' : 'Producto añadido correctamente.'));
  redirect('/admin/productos?error=' + enc(result?.error || 'No se pudo guardar el producto.'));
}

async function toggleProduct(formData: FormData) {
  'use server';
  const visible = String(formData.get('visible')) === 'true';
  const result = await setProductVisible(str(formData.get('id'), 80), visible);
  if (result?.ok) redirect('/admin/productos?ok=' + enc(visible ? 'Producto mostrado en la web.' : 'Producto ocultado de la web.'));
  redirect('/admin/productos?error=' + enc(result?.error || 'No se pudo cambiar la visibilidad.'));
}

function ProductEditor({ row, compact = false }: { row?: any; compact?: boolean }) {
  const isEdit = Boolean(row?.id);
  return (
    <form action={submitProduct} className={`rounded-3xl border border-ink/10 bg-white shadow-sm ${compact ? 'p-5' : 'p-6'}`}>
      {row?.id ? <input type="hidden" name="id" value={row.id} /> : null}
      <div className="grid gap-4 md:grid-cols-12">
        <label className="md:col-span-4">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-ink/55">Nombre</span>
          <input className="input" name="name" required placeholder="Ej. Croissant artesanal" defaultValue={row?.name || ''} />
        </label>
        <label className="md:col-span-3">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-ink/55">Categoría</span>
          <input className="input" name="section" placeholder="Brunch, Dulces..." defaultValue={row?.section || 'Brunch'} />
        </label>
        <label className="md:col-span-2">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-ink/55">Precio</span>
          <input className="input" name="price" type="number" step="0.01" min="0" required placeholder="0.00" defaultValue={row?.price ?? ''} />
        </label>
        <label className="md:col-span-2">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-ink/55">Stock</span>
          <input className="input" name="stock" type="number" min="0" placeholder="100" defaultValue={row?.stock ?? 100} />
        </label>
        <label className="md:col-span-1">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-ink/55">Slug</span>
          <input className="input" name="slug" placeholder="auto" defaultValue={row?.slug || ''} />
        </label>
        <label className="md:col-span-6">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-ink/55">Descripción</span>
          <textarea className="input min-h-[120px]" name="description" required placeholder="Descripción visible para el cliente" defaultValue={row?.description || ''} />
        </label>
        <label className="md:col-span-3">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-ink/55">Dónde aparece</span>
          <select className="input" name="type" defaultValue={row?.type || 'dine_in_takeaway'}>
            <option value="dine_in_takeaway">Carta y Take Away</option>
            <option value="dine_in">Solo carta</option>
            <option value="takeaway">Solo Take Away</option>
          </select>
        </label>
        <label className="md:col-span-3">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-ink/55">Imagen</span>
          <input className="input" name="image_url" placeholder="URL de imagen" defaultValue={row?.image_url || ''} />
        </label>
        <div className="flex flex-wrap items-center gap-5 md:col-span-8">
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="available" defaultChecked={row ? row.available !== false && row.is_active !== false : true} /> Visible en la web</label>
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="featured" defaultChecked={row?.featured === true} /> Destacado</label>
        </div>
        <div className="flex items-center justify-end gap-3 md:col-span-4">
          {isEdit ? <Link href="/admin/productos" className="btn btn-outline py-3 text-xs">Cancelar edición</Link> : null}
          <PrimaryButton>{isEdit ? 'Guardar cambios' : 'Añadir producto'}</PrimaryButton>
        </div>
      </div>
    </form>
  );
}

function VisibilityForm({ row }: { row: any }) {
  const visible = row.available !== false && row.is_active !== false;
  return (
    <form action={toggleProduct}>
      <input type="hidden" name="id" value={row.id} />
      <input type="hidden" name="visible" value={String(!visible)} />
      <SmallButton>{visible ? 'Ocultar' : 'Mostrar'}</SmallButton>
    </form>
  );
}

function ProductCard({ row, editing }: { row: any; editing: boolean }) {
  const visible = row.available !== false && row.is_active !== false;
  const typeLabel = row.type === 'dine_in' ? 'Solo carta' : row.type === 'takeaway' ? 'Solo Take Away' : 'Carta y Take Away';
  return (
    <article className="rounded-3xl border border-ink/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-soft">
      <div className="grid gap-5 lg:grid-cols-[120px_1fr_auto]">
        <div className="h-[120px] overflow-hidden rounded-2xl bg-cream">
          {row.image_url ? <img src={row.image_url} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-xs text-ink/45">Sin imagen</div>}
        </div>
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <StatusBadge value={visible ? 'Visible' : 'Oculto'} />
            <StatusBadge value={typeLabel} />
            {row.featured ? <StatusBadge value="Destacado" /> : null}
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{row.section || 'Sin categoría'}</p>
          <h3 className="serif mt-1 text-3xl">{row.name}</h3>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/65">{row.description}</p>
          <div className="mt-3 flex flex-wrap gap-4 text-sm text-ink/55">
            <span>Slug: <b className="text-ink/75">{row.slug || '—'}</b></span>
            <span>Stock: <b className="text-ink/75">{row.stock ?? 0}</b></span>
          </div>
        </div>
        <div className="flex flex-col items-start gap-3 lg:items-end">
          <div className="serif text-4xl">{Number(row.price || 0).toFixed(2)} €</div>
          <div className="flex gap-2">
            <Link href={`/admin/productos?edit=${row.id}`} className="btn btn-outline py-3 text-xs">Editar</Link>
            <VisibilityForm row={row} />
          </div>
        </div>
      </div>
      {editing ? <div className="mt-5 border-t border-ink/10 pt-5"><ProductEditor row={row} compact /></div> : null}
    </article>
  );
}

export default async function Page({ searchParams }: { searchParams?: Promise<SearchParams> }) {
  const params = (await searchParams) || {};
  const rows = await adminList('menu_items', 'products:read', params, { limit: 500 });
  const editId = str(params.edit, 80);
  const ok = str(params.ok, 500);
  const error = str(params.error, 500);
  const visible = rows.filter((r) => r.available !== false && r.is_active !== false).length;
  const hidden = rows.length - visible;
  const takeawayCount = rows.filter((r) => ['takeaway', 'dine_in_takeaway'].includes(r.type)).length;
  const dineInCount = rows.filter((r) => ['dine_in', 'dine_in_takeaway'].includes(r.type)).length;

  return (
    <BackofficeShell active="Productos">
      <PageHead title="Productos" subtitle="Gestiona la carta y el Take Away desde un panel limpio. Cada cambio se refleja en la web al guardar." />
      <ActionNotice type={error ? 'error' : 'ok'} text={error || ok} />
      <KpiCards items={[{ label: 'Productos', value: rows.length }, { label: 'Visibles', value: visible, tone: 'ok' }, { label: 'Ocultos', value: hidden, tone: hidden ? 'warn' : 'ok' }, { label: 'Take Away', value: takeawayCount }]} />

      <section className="mb-8 rounded-[2rem] border border-ink/10 bg-cream/70 p-5 md:p-7">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Nuevo producto</p>
            <h2 className="serif text-3xl">Añadir a la carta</h2>
          </div>
          <p className="max-w-xl text-sm text-ink/60">Elige si aparecerá en carta, Take Away o ambos. Si lo marcas como oculto, desaparece de la web pública.</p>
        </div>
        <ProductEditor />
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="serif text-3xl">Listado de productos</h2>
            <p className="text-sm text-ink/60">{dineInCount} en carta · {takeawayCount} en Take Away · {hidden} ocultos</p>
          </div>
        </div>
        <FilterForm values={params} statuses={[{ value: 'visible', label: 'Visibles' }, { value: 'oculto', label: 'Ocultos' }, { value: 'dine_in', label: 'Solo carta' }, { value: 'takeaway', label: 'Solo Take Away' }, { value: 'dine_in_takeaway', label: 'Carta y Take Away' }]} showDate={false} />
        {rows.length ? <div className="grid gap-4">{rows.map((row) => <ProductCard key={row.id} row={row} editing={editId === row.id} />)}</div> : <div className="rounded-3xl border border-ink/10 bg-white p-12 text-center"><h3 className="serif text-3xl">Sin productos</h3><p className="mt-2 text-ink/60">Añade el primer producto para empezar a construir la carta.</p></div>}
      </section>
    </BackofficeShell>
  );
}
