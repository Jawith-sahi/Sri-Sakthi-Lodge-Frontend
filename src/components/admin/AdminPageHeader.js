export function AdminPageHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0 max-w-full">
        <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-primary-900">{title}</h1>
        {description ? <p className="mt-1.5 max-w-2xl text-xs sm:text-sm text-muted leading-relaxed">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto">{actions}</div> : null}
    </div>
  );
}
