import { LayoutGrid, Rows3 } from 'lucide-react';
import ItemCard, { ItemCardSkeleton, ItemRow } from './ItemCard';
import { Stagger, StaggerItem } from './fx/Reveal';

export const GRID = 'grid grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

/** Gallery / list switch. */
export const ViewToggle = ({ value, onChange }) => (
  <div className="flex rounded-full border border-line-strong p-0.5" role="group" aria-label="Layout">
    {[
      ['grid', 'Gallery', LayoutGrid],
      ['list', 'List', Rows3],
    ].map(([v, label, Icon]) => (
      <button
        key={v}
        onClick={() => onChange(v)}
        aria-pressed={value === v}
        aria-label={`${label} view`}
        title={`${label} view`}
        className={`flex h-8 w-9 items-center justify-center rounded-full transition-colors ${value === v ? 'bg-champagne text-champagne-ink' : 'text-bone-3 hover:text-bone'}`}
      >
        <Icon className="h-4 w-4" />
      </button>
    ))}
  </div>
);

/** The catalogue: a gallery of portrait plates or a ledger of rows. */
const LotGrid = ({ items, view = 'grid', loading = false, skeletons = 8, animateKey }) => {
  if (loading) {
    return <div className={GRID}>{Array.from({ length: skeletons }, (_, i) => <ItemCardSkeleton key={i} />)}</div>;
  }
  if (view === 'list') {
    return (
      <Stagger key={`list-${animateKey}`} as="ul" gap={0.04} className="divide-y divide-line border-y border-line">
        {items.map((item) => (
          <StaggerItem as="li" y={14} key={item._id}>
            <ItemRow item={item} />
          </StaggerItem>
        ))}
      </Stagger>
    );
  }
  return (
    <Stagger key={`grid-${animateKey}`} className={GRID}>
      {items.map((item, i) => (
        <StaggerItem key={item._id}>
          <ItemCard item={item} priority={i < 4} />
        </StaggerItem>
      ))}
    </Stagger>
  );
};

export default LotGrid;
