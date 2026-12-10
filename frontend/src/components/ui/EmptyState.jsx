/** Empty and error states: a headline that names the space, one line, one action. */
const EmptyState = ({ icon: Icon, title, body, action, tone = 'neutral', className = '' }) => (
  <div className={`flex flex-col items-center px-6 py-16 text-center ${className}`} role={tone === 'error' ? 'alert' : undefined}>
    {Icon && (
      <span className={`mb-5 inline-flex h-12 w-12 items-center justify-center rounded-full ring-1 ring-inset ${tone === 'error' ? 'text-down ring-down/30' : 'text-bone-3 ring-line-strong'}`}>
        <Icon className="h-5 w-5" strokeWidth={1.6} />
      </span>
    )}
    <h3 className="display text-2xl">{title}</h3>
    {body && <p className="mt-2 max-w-sm text-sm text-bone-2">{body}</p>}
    {action && <div className="mt-6">{action}</div>}
  </div>
);

export default EmptyState;
