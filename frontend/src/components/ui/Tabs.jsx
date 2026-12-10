import { motion } from 'framer-motion';

/** Underline tabs. The indicator glides between tabs; content swaps instantly. */
const Tabs = ({ tabs, value, onChange, id = 'tabs', className = '' }) => (
  <div role="tablist" className={`no-scrollbar -mx-5 flex gap-6 overflow-x-auto border-b border-line px-5 sm:mx-0 sm:px-0 ${className}`}>
    {tabs.map((tab) => {
      const active = tab.id === value;
      const Icon = tab.icon;
      return (
        <button
          key={tab.id}
          role="tab"
          aria-selected={active}
          onClick={() => onChange(tab.id)}
          className={`relative flex h-11 shrink-0 items-center gap-2 text-sm font-medium transition-colors ${active ? 'text-bone' : 'text-bone-3 hover:text-bone-2'}`}
        >
          {Icon && <Icon className="h-4 w-4" strokeWidth={1.8} />}
          {tab.label}
          {tab.count != null && <span className="num text-xs text-bone-3">{tab.count}</span>}
          {active && (
            <motion.span
              layoutId={`${id}-indicator`}
              className="absolute inset-x-0 -bottom-px h-0.5 bg-champagne"
              transition={{ type: 'spring', duration: 0.35, bounce: 0 }}
            />
          )}
        </button>
      );
    })}
  </div>
);

export default Tabs;
