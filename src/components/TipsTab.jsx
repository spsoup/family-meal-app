import { AlertTriangle, Flame, PackageCheck, ShieldCheck, Snowflake } from 'lucide-react'

const ACCENT_MAP = {
  sky: {
    Icon: PackageCheck,
    headerBg: 'bg-[#EEF6FE]',
    badge: 'bg-[#CFE3FF] text-[#163B6B]',
    iconBox: 'bg-white text-[#1E4B85]',
    dot: 'bg-[#3B82F6]',
  },
  mint: {
    Icon: Snowflake,
    headerBg: 'bg-[#ECF9F3]',
    badge: 'bg-[#C8EEDB] text-[#14513B]',
    iconBox: 'bg-white text-[#1D7051]',
    dot: 'bg-[#10B981]',
  },
  amber: {
    Icon: Flame,
    headerBg: 'bg-[#FFF8EA]',
    badge: 'bg-[#FFE7B3] text-[#7A4700]',
    iconBox: 'bg-white text-[#B46500]',
    dot: 'bg-[#F59E0B]',
  },
  peach: {
    Icon: ShieldCheck,
    headerBg: 'bg-[#FFF3EC]',
    badge: 'bg-[#FFDCC5] text-[#8E3C12]',
    iconBox: 'bg-white text-[#C85C1C]',
    dot: 'bg-[#F58A38]',
  },
}

const HIGHLIGHT_TONES = {
  sky: 'bg-[#EAF4FC] text-[#1E3A5F] border-[#C6DCFA]',
  orange: 'bg-[#FFF1E2] text-[#B44A14] border-[#F7CFB4]',
  indigo: 'bg-[#E8ECFF] text-[#36498F] border-[#D1DAFA]',
}

export default function TipsTab({ tips }) {
  return (
    <div className="space-y-4 px-4 pb-6">
      <div className="px-0.5">
        <h2 className="text-[17px] font-extrabold text-[#1E3A5F]">보관 · 재가열 · 안전 가이드</h2>
        <p className="text-[12px] text-[#4A6583]">
          25개월 자인이를 위한 주방 위생과 분량 기준을 한눈에 확인해요
        </p>
      </div>

      {tips.map((tip) => {
        const theme = ACCENT_MAP[tip.accent] ?? ACCENT_MAP.sky
        const Icon = theme.Icon
        return (
          <article key={tip.id} className="card-surface overflow-hidden rounded-[24px]">
            <div className={`flex items-start gap-3 ${theme.headerBg} px-4 py-3.5 border-b border-[#EAF1F8]`}>
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl shadow-xs ${theme.iconBox}`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <span className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-extrabold ${theme.badge}`}>
                  {tip.badge}
                </span>
                <h3 className="mt-1 text-[15.5px] font-extrabold text-[#1E3A5F]">
                  {tip.title}
                </h3>
                <p className="mt-0.5 text-[12px] font-medium text-[#4A6583] leading-relaxed">
                  {tip.summary}
                </p>
              </div>
            </div>

            <div className="space-y-3 p-4">
              {tip.highlights && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {tip.highlights.map((hl) => (
                    <div
                      key={hl.label}
                      className={`rounded-2xl border px-3 py-2 text-center ${
                        HIGHLIGHT_TONES[hl.tone] ?? HIGHLIGHT_TONES.sky
                      }`}
                    >
                      <p className="text-[10.5px] font-semibold opacity-85">{hl.label}</p>
                      <p className="mt-0.5 text-[12.5px] font-extrabold">{hl.value}</p>
                    </div>
                  ))}
                </div>
              )}

              {tip.portionsTable && (
                <div className="overflow-hidden rounded-2xl border border-[#F7D8C5] bg-[#FFFBF8]">
                  <div className="grid grid-cols-2 border-b border-[#F7D8C5] bg-[#FFF1E6] px-3.5 py-2 text-[11.5px] font-bold text-[#8E3C12]">
                    <span>구분</span>
                    <span className="text-right">자인 1끼 권장 분량</span>
                  </div>
                  <div className="divide-y divide-[#F8E7DC]">
                    {tip.portionsTable.map((row) => (
                      <div
                        key={row.meal}
                        className="grid grid-cols-2 items-center px-3.5 py-2 text-[13px]"
                      >
                        <span className="font-semibold text-[#1E3A5F]">{row.meal}</span>
                        <span className="text-right font-extrabold text-[#C85C1C] tabular-nums">
                          {row.amount}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <ul className="space-y-2 text-[13px] text-[#1E3A5F] leading-relaxed">
                {tip.points?.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${theme.dot}`} />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              {tip.forbiddenFoods && (
                <div className="rounded-2xl border border-[#F7C3B6] bg-[#FFF2EF] p-3">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#B83B2A]">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>질식 예방 · 통째 급여 금지</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {tip.forbiddenFoods.map((item) => (
                      <span
                        key={item}
                        className="rounded-full bg-white px-2.5 py-1 text-[11.5px] font-bold text-[#B83B2A] border border-[#F5CFC5]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </article>
        )
      })}
    </div>
  )
}
