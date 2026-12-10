import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { CATEGORIES } from '../lib/categories';
import { toLocalInputValue } from '../lib/datetime';
import { money, timeLeftLabel } from '../lib/format';
import SafeImage from './SafeImage';

const Section = ({ title, hint, children }) => (
  <section className="grid gap-6 border-t border-line py-8 md:grid-cols-[200px_1fr] md:gap-10">
    <div>
      <h2 className="text-sm font-semibold text-bone">{title}</h2>
      {hint && <p className="mt-1 text-xs leading-relaxed text-bone-3">{hint}</p>}
    </div>
    <div className="space-y-5">{children}</div>
  </section>
);

/**
 * Shared listing form for creating and editing a lot. The right column is a
 * live preview of how the lot card will look on the floor.
 */
const ItemForm = ({ value, onChange, onSubmit, submitting, submitLabel, mode = 'create', idPrefix = 'item' }) => {
  const [imgOk, setImgOk] = useState(true);
  const set = (e) => {
    if (e.target.name === 'image') setImgOk(true);
    onChange({ ...value, [e.target.name]: e.target.value });
  };

  return (
    <form onSubmit={onSubmit} className="grid gap-12 lg:grid-cols-[1fr_340px] lg:gap-16">
      <div>
        <Section title="The lot" hint="A precise title and an honest description sell better than adjectives.">
          <div>
            <label className="label" htmlFor={`${idPrefix}-title`}>Title</label>
            <input id={`${idPrefix}-title`} name="title" value={value.title} onChange={set} placeholder="Omega Seamaster 300, 1964" required className="field" />
          </div>
          <div>
            <label className="label" htmlFor={`${idPrefix}-desc`}>Description</label>
            <textarea id={`${idPrefix}-desc`} name="description" value={value.description} onChange={set} rows={6} placeholder="Condition, provenance, what's included." required className="field resize-y" />
          </div>
        </Section>

        <Section title="Price and timing" hint="Bidding opens at the starting price. The lot closes at the exact time you set.">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor={`${idPrefix}-price`}>Starting price</label>
              <div className="relative">
                <span className="field-affix num">$</span>
                <input type="number" inputMode="decimal" id={`${idPrefix}-price`} name="startingPrice" value={value.startingPrice} onChange={set} placeholder="1000" required min="0" step="0.01" className="field num pl-8" />
              </div>
            </div>
            <div>
              <label className="label" htmlFor={`${idPrefix}-category`}>Category</label>
              <select id={`${idPrefix}-category`} name="category" value={value.category} onChange={set} required className="field">
                {mode === 'create' && <option value="">Choose a category</option>}
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor={`${idPrefix}-enddate`}>Closes at</label>
              <input
                type="datetime-local"
                id={`${idPrefix}-enddate`}
                name="endDate"
                min={mode === 'create' ? toLocalInputValue(Date.now() + 5 * 60000) : undefined}
                value={value.endDate}
                onChange={set}
                required
                className="field num"
              />
              <p className="hint">Your local time</p>
            </div>
            {mode === 'edit' && (
              <div>
                <label className="label" htmlFor={`${idPrefix}-status`}>Status</label>
                <select id={`${idPrefix}-status`} name="status" value={value.status} onChange={set} className="field">
                  <option value="active">Active</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            )}
          </div>
        </Section>

        <Section title="Photo" hint="Paste a link to a photo of the lot. Landscape images, 4:3, look best.">
          <div>
            <label className="label" htmlFor={`${idPrefix}-image`}>Image URL</label>
            <input type="url" id={`${idPrefix}-image`} name="image" value={value.image} onChange={set} placeholder="https://" className="field" />
            {value.image && !imgOk && <p className="hint !text-down">That link didn't load as an image.</p>}
          </div>
        </Section>

        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-8">
          <button type="submit" disabled={submitting} className="btn btn-primary btn-lg min-w-[180px]" id={mode === 'create' ? 'create-item-btn' : 'update-item-btn'}>
            {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : submitLabel}
          </button>
        </div>
      </div>

      <aside className="hidden lg:block">
        <div className="sticky top-[calc(var(--nav-h)+24px)]">
          <p className="kicker mb-3">Preview</p>
          <div className="media aspect-[4/3] rounded-lg">
            {value.image ? (
              <SafeImage key={value.image} src={value.image} alt="" onError={() => setImgOk(false)} />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-bone-4">Photo appears here</div>
            )}
          </div>
          <p className="mt-3.5 truncate text-[15px] font-medium text-bone">{value.title || 'Your lot title'}</p>
          <p className="mt-0.5 text-xs text-bone-3">{value.category || 'Category'}</p>
          <div className="mt-3 flex items-baseline justify-between border-t border-line pt-3">
            <span className="price text-[17px]">{money(value.startingPrice || 0)}</span>
            <span className="num text-xs text-bone-2">{value.endDate ? timeLeftLabel(new Date(value.endDate)) : '—'}</span>
          </div>
        </div>
      </aside>
    </form>
  );
};

export default ItemForm;
