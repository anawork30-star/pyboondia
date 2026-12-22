export const BTN = 'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50'
export const CARD = 'rounded-[1.75rem] bg-white p-5 shadow-[0_18px_45px_-28px_rgb(86_48_168/0.55)] ring-1 ring-[#5630A8]/8 sm:p-6'
export const FIELD = 'w-full min-w-0 rounded-2xl border border-[#272235]/15 bg-white px-4 py-3 text-[15px] focus:border-[#5630A8] focus:outline-none focus:ring-4 focus:ring-[#5630A8]/15'

export function Empty({ text }) {
  return <div className="rounded-[1.5rem] border border-dashed border-[#5630A8]/30 bg-white/60 p-8 text-center text-[#272235]/60">{text}</div>
}

export function PageTitle({ kicker, title, children }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        {kicker && <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5630A8]">{kicker}</p>}
        <h1 className="mt-1.5 font-display text-4xl font-medium tracking-[-0.02em] sm:text-5xl">{title}</h1>
      </div>
      {children}
    </div>
  )
}
