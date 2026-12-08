import Link from 'next/link';
import { notFound } from 'next/navigation';

const sections = { parts: 'Запчасти', batteries: 'Аккумуляторы' } as const;

export default async function AccessoriesPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (section !== 'parts' && section !== 'batteries') notFound();

  return (
    <>
      <div className="sectionhead">
        <div>
          <div className="eyebrow">Комплектующие</div>
          <h1>{sections[section]}</h1>
        </div>
      </div>
      <div className="empty">
        <h2>Раздел в разработке</h2>
        <Link className="secondary" href="/">К автомобилям</Link>
      </div>
    </>
  );
}
