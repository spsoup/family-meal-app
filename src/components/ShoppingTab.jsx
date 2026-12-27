import { Check, ClipboardCopy, RotateCcw, ShoppingBasket } from 'lucide-react'
import { useState } from 'react'
import { copyTextSafely, getDDayInfo, getShoppingProgress } from '../utils/dateUtils'

export default function ShoppingTab({
  week,
  shoppingChecks,
  onToggleItem,
  onResetList,
  onShowToast,
}) {
  const lists = week.shoppingLists ?? []
  const [selectedIndex, setSelectedIndex] = useState(0)

  const safeIndex = selectedIndex < lists.length ? selectedIndex : 0
  const activeList = lists[safeIndex]

  if (!activeList) {
    return (
      <div className="px-4 py-12 text-center">
        <div className="card-surface rounded-[24px] p-6">
          <p className="text-[14px] font-bold text-[#1E3A5F]">등록된 장보기 목록이 없어요</p>
        </div>
      </div>
    )
  }

  const listKey = `${week.id}:${activeList.id}`
  const checkedMap = shoppingChecks?.[listKey] ?? {}
  const progress = getShoppingProgress(activeList, checkedMap)
  const dDay = getDDayInfo(activeList.orderDate)

  const handleCopyUnchecked = async () => {
    const lines = [`[${week.label}] ${activeList.title}`, '']
    let uncheckedCount = 0

    for (const category of activeList.categories ?? []) {
      const remaining = (category.items ?? []).filter((item) => !checkedMap[item.id])
      if (remaining.length === 0) continue
      lines.push(`■ ${category.name}`)
      for (const item of remaining) {
        uncheckedCount += 1
        lines.push(`- ${item.name} (${item.amount}) · ${item.usage}`)
      }
      lines.push('')
    }

    if (uncheckedCount === 0) {
      onShowToast('모든 항목이 체크되어 복사할 목록이 없어요.', 'info')
      return
    }

    const ok = await copyTextSafely(lines.join('\n').trim())
    if (ok) {
      onShowToast(`미체크 ${uncheckedCount}개 항목을 쿠팡용으로 복사했어요!`)
    } else {
      onShowToast('복사에 실패했어요. 다시 시도해 주세요.', 'info')
    }
  }

  return (
    <div className="space-y-3.5 px-4 pb-6">
      {/* Multi-trip Selector if week has more than 1 shopping trip */}
      {lists.length > 1 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {lists.map((list, idx) => (
            <button
              key={list.id}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`tap-scale shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-bold ${
                idx === safeIndex
                  ? 'bg-[#1E3A5F] text-white'
                  : 'bg-white text-[#4A6583] border border-[#D4E4F3]'
              }`}
            >
              {list.orderTimeLabel || list.title}
            </button>
          ))}
        </div>
      )}

      {/* Progress Summary Card */}
      <section className="card-surface rounded-[24px] p-4 bg-gradient-to-br from-white to-[#F2F8FF]">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EAF4FC] text-[#1E3A5F]">
            <ShoppingBasket className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    dDay.urgent ? 'bg-[#F58A38] text-white' : 'bg-[#1E3A5F] text-white'
                  }`}
                >
                  {dDay.badge}
                </span>
                <span className="text-[11px] font-semibold text-[#4A6583]">
                  {activeList.orderTimeLabel}
                </span>
              </div>
              <span
                id="shopping-progress-text"
                className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[11.5px] font-extrabold text-[#1E3A5F] border border-[#D7E7F5] tabular-nums"
              >
                {progress.checked} / {progress.total} 완료
              </span>
            </div>
            <h2 className="mt-1 text-[15px] font-extrabold text-[#1E3A5F] leading-snug">
              {activeList.title}
            </h2>
          </div>
        </div>

        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#E3EFFA]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#5C95C9] to-[#1E3A5F] transition-all duration-300"
            style={{ width: `${progress.percent}%` }}
          />
        </div>
        <p className="mt-1.5 text-[11px] text-[#6C839E]">
          체크 상태는 기기에 자동 저장됩니다. 미체크 항목만 한 번에 복사할 수 있어요.
        </p>
      </section>

      {/* Categories */}
      {activeList.categories?.map((category) => {
        const items = category.items ?? []
        const catChecked = items.filter((item) => checkedMap[item.id]).length
        return (
          <section key={category.name} className="card-surface rounded-[24px] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#EDF4FA] bg-[#F8FBFE] px-4 py-2.5">
              <h3 className="text-[13.5px] font-bold text-[#1E3A5F]">{category.name}</h3>
              <span className="text-[11px] font-bold text-[#6C839E] tabular-nums">
                {catChecked}/{items.length}
              </span>
            </div>

            <div className="divide-y divide-[#F0F5FA]">
              {items.map((item) => {
                const checked = Boolean(checkedMap[item.id])
                return (
                  <button
                    key={item.id}
                    id={`shop-item-${item.id}`}
                    type="button"
                    aria-pressed={checked}
                    onClick={() => onToggleItem(listKey, item.id)}
                    className={`tap-scale flex w-full items-start gap-3 px-4 py-3 text-left transition-colors ${
                      checked ? 'bg-[#F8FBFE]' : 'bg-white hover:bg-[#FAFDFE]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-lg border-2 transition-colors ${
                        checked
                          ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                          : 'border-[#B8D0E6] bg-white'
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`text-[13.5px] font-bold leading-snug ${
                            checked ? 'text-[#8BA1B7] line-through' : 'text-[#1E3A5F]'
                          }`}
                        >
                          {item.name}
                        </span>
                        <span
                          className={`shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                            checked
                              ? 'bg-[#EDF3F8] text-[#8BA1B7]'
                              : 'bg-[#FFF1E2] text-[#C85C1C]'
                          }`}
                        >
                          {item.amount}
                        </span>
                      </div>
                      <p
                        className={`mt-0.5 text-[11.5px] leading-snug ${
                          checked ? 'text-[#A0B3C5]' : 'text-[#6C839E]'
                        }`}
                      >
                        {item.usage}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </section>
        )
      })}

      {/* Bottom Action Buttons */}
      <div className="flex gap-2.5 pt-1">
        <button
          id="copy-coupang-list-btn"
          type="button"
          onClick={handleCopyUnchecked}
          className="tap-scale flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#1E3A5F] px-4 py-3 text-[13.5px] font-bold text-white shadow-md hover:bg-[#274A78]"
        >
          <ClipboardCopy className="h-4 w-4" />
          <span>쿠팡용 목록 복사</span>
        </button>
        <button
          id="reset-shopping-btn"
          type="button"
          onClick={() => onResetList(listKey)}
          className="tap-scale flex shrink-0 items-center justify-center gap-1.5 rounded-2xl border border-[#CFE3F5] bg-white px-4 py-3 text-[13px] font-bold text-[#4A6583] shadow-xs hover:bg-[#F5FAFF]"
        >
          <RotateCcw className="h-4 w-4" />
          <span>체크 초기화</span>
        </button>
      </div>
    </div>
  )
}
