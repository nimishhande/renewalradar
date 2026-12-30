function StatCard({ label, value, detail, loading = false, onClick }) {
  const Wrapper = onClick ? 'button' : 'article'

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`flex flex-col justify-between rounded-2xl border border-subtle bg-surface-white px-5 py-4 text-left shadow-sm transition-all duration-150 ${
        onClick
          ? 'cursor-pointer hover:border-accent-mint hover:shadow-card'
          : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-ink-secondary">{label}</span>
        <span
          className="h-2 w-2 shrink-0 rounded-full bg-accent-mint"
          aria-hidden="true"
        />
      </div>

      <div className="mt-2">
        {loading ? (
          <div className="h-9 w-32 animate-pulse rounded-md bg-base" />
        ) : (
          <p className="text-[28px] font-bold leading-tight tracking-tight text-ink-primary tabular-nums">
            {value}
          </p>
        )}
      </div>

      {detail && (
        <p className="mt-2 text-xs font-medium text-ink-secondary">
          {detail}
        </p>
      )}
    </Wrapper>
  )
}

export default StatCard
