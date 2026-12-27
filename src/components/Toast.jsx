import { CheckCircle2, Info } from 'lucide-react'

export default function Toast({ toast }) {
  if (!toast) return null
  const isInfo = toast.tone === 'info'
  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-toast-pop fixed bottom-24 left-1/2 z-[70] flex max-w-[90%] -translate-x-1/2 items-center gap-2 rounded-2xl bg-[#1E3A5F] px-4 py-2.5 text-[13px] font-semibold text-white shadow-xl"
    >
      {isInfo ? (
        <Info className="h-4 w-4 shrink-0 text-[#FFD166]" />
      ) : (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#6EE7B7]" />
      )}
      <span className="whitespace-nowrap">{toast.message}</span>
    </div>
  )
}
