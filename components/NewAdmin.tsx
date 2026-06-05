import Link from 'next/link';
import { ReactNode } from 'react';
import { AlertCircle, CalendarDays, CheckCircle2, Home, LogOut, Mail, MessageSquare, Package, Settings, ShoppingBag, Users, UserCog, Search } from 'lucide-react';
import { Logo } from './Logo';

export const newAdminNav = [
  ['Dashboard','/admin',Home],
  ['Reservas','/admin/reservas',CalendarDays],
  ['Pedidos','/admin/pedidos-take-away',ShoppingBag],
  ['Productos','/admin/productos',Package],
  ['Opiniones','/admin/opiniones',MessageSquare],
  ['Mensajes','/admin/mensajes',Mail],
  ['Clientes','/admin/clientes',Users],
  ['Usuarios','/admin/usuarios',UserCog],
  ['Configuración','/admin/configuracion',Settings],
] as const;

export function BackofficeShell({ active, children }: { active: string; children: ReactNode }) {
  return <div className="min-h-screen bg-[#f8f3ea] text-ink lg:flex">
    <aside className="hidden w-[280px] shrink-0 border-r border-ink/10 bg-[#17251e] px-5 py-7 text-ivory lg:block">
      <Logo />
      <p className="mt-5 text-xs uppercase tracking-[0.28em] text-ivory/55">Backoffice</p>
      <nav className="mt-6 space-y-1">
        {newAdminNav.map(([label, href, Icon]) => <Link key={href} href={href} className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${active === label ? 'bg-gold text-white shadow-soft' : 'text-ivory/75 hover:bg-white/10 hover:text-white'}`}><Icon size={18}/>{label}</Link>)}
      </nav>
      <Link href="/admin/logout" className="mt-10 flex items-center gap-2 rounded-2xl px-4 py-3 text-sm text-ivory/70 hover:bg-white/10 hover:text-white"><LogOut size={18}/>Cerrar sesión</Link>
    </aside>
    <main className="min-w-0 flex-1 p-4 md:p-8 lg:p-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 lg:hidden">
        <b>Rosendo Admin</b>
        <Link href="/admin/logout" className="btn btn-outline py-2 text-xs">Salir</Link>
      </div>
      {children}
    </main>
  </div>;
}

export function PageHead({ title, subtitle, children }: { title: string; subtitle: string; children?: ReactNode }) {
  return <header className="mb-7 flex flex-wrap items-start justify-between gap-4">
    <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-gold">Panel interno</p><h1 className="serif text-4xl font-semibold md:text-5xl">{title}</h1><p className="mt-2 max-w-3xl text-ink/65">{subtitle}</p></div>
    {children}
  </header>;
}

export function FilterForm({ values, statuses, showDate = true }: { values: Record<string, any>; statuses?: { value: string; label: string }[]; showDate?: boolean }) {
  return <form className={`mb-6 grid gap-3 ${showDate ? 'md:grid-cols-[1fr_220px_180px_170px_150px]' : statuses ? 'md:grid-cols-[1fr_220px_150px]' : 'md:grid-cols-[1fr_150px]'}`} method="get">
    <div className="relative"><input className="input pr-10" name="q" placeholder="Buscar..." defaultValue={values.q || ''}/><Search className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink/40" size={18}/></div>
    {statuses ? <select className="input" name="estado" defaultValue={values.estado || ''}><option value="">Todos los estados</option>{statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select> : null}
    {showDate ? <input className="input" name="fecha" type="date" defaultValue={values.fecha || ''}/> : null}
    {showDate ? <select className="input" name="rango" defaultValue={values.rango || ''}><option value="">Solo hoy</option><option value="todos">Todo el historial</option></select> : null}
    <button className="btn btn-primary justify-center py-3 text-xs" type="submit">Filtrar</button>
  </form>;
}

export function KpiCards({ items }: { items: { label: string; value: ReactNode; note?: string; tone?: 'ok'|'warn'|'bad'|'neutral' }[] }) {
  return <div className="mb-7 grid gap-4 md:grid-cols-2 xl:grid-cols-4">{items.map((item) => <div key={item.label} className="rounded-3xl border border-ink/10 bg-white p-6 shadow-sm"><p className="text-sm text-ink/60">{item.label}</p><div className="serif mt-2 text-4xl">{item.value}</div>{item.note ? <p className={`mt-2 text-sm ${item.tone === 'bad' ? 'text-red-700' : item.tone === 'warn' ? 'text-amber-700' : item.tone === 'ok' ? 'text-green-700' : 'text-ink/55'}`}>{item.note}</p> : null}</div>)}</div>;
}

export function StatusBadge({ value }: { value: string }) {
  const tone = /cancel|ocult|cerrado|paus/i.test(value) ? 'bg-red-50 text-red-700 border-red-100' : /pend|prepara|recib/i.test(value) ? 'bg-amber-50 text-amber-800 border-amber-100' : 'bg-green-50 text-green-700 border-green-100';
  return <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${tone}`}>{value || '—'}</span>;
}

export function Table({ headers, rows, empty = 'Sin registros.' }: { headers: string[]; rows: ReactNode[][]; empty?: string }) {
  if (!rows.length) return <div className="rounded-3xl border border-ink/10 bg-white p-12 text-center"><h3 className="serif text-3xl">{empty}</h3><p className="mt-2 text-ink/60">Cuando haya actividad real aparecerá aquí.</p></div>;
  return <div className="overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-sm"><div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="bg-cream"><tr>{headers.map((h) => <th key={h} className="border-b border-ink/10 px-5 py-4 font-semibold">{h}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i} className="border-b border-ink/10 last:border-0">{row.map((cell, j) => <td key={j} className="px-5 py-4 align-top">{cell}</td>)}</tr>)}</tbody></table></div><div className="flex justify-between px-5 py-4 text-sm text-ink/55"><span>{rows.length} registros</span><span>Actualizado automáticamente al guardar</span></div></div>;
}

export function SmallButton({ children }: { children: ReactNode }) { return <button className="btn btn-outline justify-center py-2 text-xs">{children}</button>; }
export function PrimaryButton({ children }: { children: ReactNode }) { return <button className="btn btn-primary justify-center py-2 text-xs">{children}</button>; }

export function ActionNotice({ type, text }: { type?: string; text?: string }) {
  if (!text) return null;
  const ok = type !== 'error';
  return (
    <div className={`mb-6 flex items-start gap-3 rounded-3xl border px-5 py-4 text-sm shadow-sm ${ok ? 'border-green-200 bg-green-50 text-green-800' : 'border-red-200 bg-red-50 text-red-800'}`}>
      {ok ? <CheckCircle2 className="mt-0.5 shrink-0" size={18} /> : <AlertCircle className="mt-0.5 shrink-0" size={18} />}
      <div><b>{ok ? 'Acción realizada correctamente' : 'No se pudo completar la acción'}</b><p className="mt-1 opacity-85">{text}</p></div>
    </div>
  );
}
