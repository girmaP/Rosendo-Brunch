import Link from 'next/link';
import { categories } from '@/lib/data';

export function CategoryMotionRail({ hrefPrefix = '/carta#', compact = false }: { hrefPrefix?: string; compact?: boolean }) {
  const repeated = [...categories, ...categories, ...categories];
  return (
    <nav className={compact ? 'category-rail category-rail--embedded' : 'container category-rail'} aria-label="Categorías Rosendo">
      <div className="category-rail__viewport">
        <div className="category-rail__track">
          {repeated.map(([name, Icon], index) => (
            <Link
              key={`${name}-${index}`}
              href={`${hrefPrefix}${encodeURIComponent(name)}`}
              className="category-rail__item group"
              aria-hidden={index >= categories.length ? true : undefined}
              tabIndex={index >= categories.length ? -1 : undefined}
            >
              <Icon size={22} className="text-gold transition duration-300 group-hover:-translate-y-1 group-hover:scale-110" />
              <span>{name}</span>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
