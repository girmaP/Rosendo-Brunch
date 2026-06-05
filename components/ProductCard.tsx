import Link from 'next/link';

export type ProductCardItem = {
  slug: string;
  name: string;
  price: string | number;
  desc?: string;
  description?: string;
  image?: string;
  image_url?: string;
  tags?: string[];
};

export function ProductCard({ item }: { item: ProductCardItem }) {
  const price = typeof item.price === 'number' ? `${item.price.toFixed(2).replace('.', ',')} €` : item.price;
  const image = item.image_url || item.image || 'https://images.unsplash.com/photo-1551218808-94e220e084d2?q=80&w=1200&auto=format&fit=crop';
  const desc = item.description || item.desc || '';
  const tags = Array.isArray(item.tags) ? item.tags : [];
  return (
    <Link href={`/carta/${item.slug}`} className="group card block overflow-hidden">
      <div className="relative h-56 overflow-hidden"><img src={image} alt={item.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" /></div>
      <div className="p-6"><div className="flex items-start justify-between gap-4"><h3 className="serif text-3xl">{item.name}</h3><span className="font-semibold text-gold">{price}</span></div><p className="mt-3 text-sm leading-6 text-ink/70">{desc}</p><div className="mt-4 flex flex-wrap gap-2">{tags.map(t => <span key={t} className="status warn">{t}</span>)}</div></div>
    </Link>
  );
}
