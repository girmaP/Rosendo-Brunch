import { ReactNode } from 'react';
import { Search, Plus } from 'lucide-react';
import { AnimatedNumber } from './AnimatedMetrics';

export type KpiItem = { title: string; value: string | number; note?: string; tone?: 'ok' | 'warn' | 'bad' | 'neutral' };

export function AdminTitle({ icon, title, subtitle, children }: { icon: ReactNode; title: string; subtitle: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-5">
      <div className="flex items-center gap-5">
        <div className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-gold to-[#806404] text-white shadow-soft">{icon}</div>
        <div>
          <h1 className="serif text-4xl font-semibold md:text-5xl">{title}</h1>
          <p className="text-ink/65">{subtitle}</p>
        </div>
      </div>
      {children ? <div className="flex flex-wrap gap-3">{children}</div> : null}
    </div>
  );
}

export function AddButton({ children = 'Guardar' }: { children?: ReactNode }) {
  return <button className="btn btn-primary"><Plus size={16} />{children}</button>;
}

export function KpiGrid({ items }: { items: KpiItem[] }) {
  return (
    <div className="mb-8 grid gap-5 md:grid-cols-2 xl:grid-cols-5">
      {items.map((item) => (
        <div key={item.title} className="card p-7">
          <p className="text-sm text-ink/65">{item.title}</p>
          <div className="serif mt-2 text-5xl">{typeof item.value === 'number' ? <AnimatedNumber value={item.value} /> : item.value}</div>
          {item.note ? <p className={`mt-3 text-sm ${item.tone === 'bad' ? 'text-red-700' : item.tone === 'warn' ? 'text-amber-700' : item.tone === 'ok' ? 'text-green-700' : 'text-ink/55'}`}>{item.note}</p> : null}
        </div>
      ))}
    </div>
  );
}

export function FilterBar({ simple = false, statusOptions = [], values = {}, showDate = true }: { simple?: boolean; statusOptions?: { value: string; label: string }[]; values?: { q?: string; estado?: string; fecha?: string; historial?: string }; showDate?: boolean }) {
  const showStatus = !simple && statusOptions.length > 0;
  const cols = showStatus && showDate ? 'md:grid-cols-[1.4fr_.8fr_.8fr_.8fr]' : showStatus ? 'md:grid-cols-[1.4fr_.8fr]' : showDate ? 'md:grid-cols-[1.4fr_.8fr_.8fr]' : 'md:grid-cols-[1fr]';
  return (
    <form className={`mb-6 grid gap-4 ${cols}`} action="" method="get">
      <label className="relative">
        <Search className="absolute right-4 top-3.5 text-ink/70" size={20} />
        <input name="q" className="input" placeholder="Buscar en esta sección..." defaultValue={values.q || ''} />
      </label>
      {showStatus ? <select name="estado" className="input" defaultValue={values.estado || ''}><option value="">Todos los estados</option>{statusOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select> : null}
      {showDate ? <input name="fecha" className="input" type="date" title="Filtrar por día" defaultValue={values.fecha || ''} /> : null}
      {showDate ? <select name="historial" className="input" title="Rango" defaultValue={values.historial || ''}><option value="">Solo hoy</option><option value="15">Últimos 15 días</option></select> : null}
    </form>
  );
}

export function EmptyState({ title = 'Sin datos todavía', body = 'Cuando haya actividad, aparecerá aquí.' }: { title?: string; body?: string }) {
  return <div className="card p-12 text-center"><h3 className="serif text-3xl">{title}</h3><p className="mt-2 text-ink/60">{body}</p></div>;
}

export function DataTable({ headers, rows }: { headers: string[]; rows: ReactNode[][] }) {
  if (!rows.length) return <EmptyState />;
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-cream/70"><tr>{headers.map((h) => <th key={h} className="border-b border-ink/10 px-6 py-5 font-semibold">{h}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i} className="table-row border-b border-ink/10">{r.map((c, j) => <td key={j} className="px-6 py-5 align-middle">{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <div className="flex items-center justify-between p-5 text-sm text-ink/65"><span>Mostrando {rows.length} registros</span><span className="status ok">Actualizado</span></div>
    </div>
  );
}

export function Badge({ s }: { s: string }) {
  const label = s || 'pendiente';
  const c = /cancel|rechaz|inactiv|expir|ocult/i.test(label) ? 'bad' : /pend|prepara|program|borrador|nuevo/i.test(label) ? 'warn' : 'ok';
  return <span className={`status ${c}`}>{label}</span>;
}

export function FormCard({ title, children }: { title: string; children: ReactNode }) {
  return <section className="card mb-8 p-7"><h2 className="serif mb-5 text-3xl">{title}</h2>{children}</section>;
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block"><span className="mb-2 block text-sm font-semibold text-ink/75">{label}</span>{children}</label>;
}
