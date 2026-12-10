/**
 * Page title block. Serif headline, optional kicker above (plain sentence
 * case, used only when it carries information), description and actions.
 */
const PageHeader = ({ kicker, title, description, actions, size = 'lg', className = '' }) => (
  <header className={`flex flex-col gap-6 md:flex-row md:items-end md:justify-between ${className}`}>
    <div className="min-w-0 max-w-3xl">
      {kicker && <p className="kicker mb-3">{kicker}</p>}
      <h1 className={`display ${size === 'lg' ? 'text-[44px] sm:text-[56px]' : 'text-4xl sm:text-[44px]'}`}>{title}</h1>
      {description && <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-bone-2">{description}</p>}
    </div>
    {actions && <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>}
  </header>
);

export default PageHeader;
