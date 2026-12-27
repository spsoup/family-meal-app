import { Baby, Check, Pencil, StickyNote, X } from 'lucide-react'
import { useState } from 'react'
import { getCategoryStyle, getDayBadgeStyle } from '../utils/categoryTheme'

export default function MealPlanTab({
  week,
  recipeMap,
  daycareNotes,
  onSaveDaycareNote,
  onSelectRecipe,
}) {
  const [editingDate, setEditingDate] = useState(null)
  const [draft, setDraft] = useState('')

  const startEdit = (day, currentText) => {
    setEditingDate(day.date)
    setDraft(currentText)
  }

  const commitEdit = (date) => {
    onSaveDaycareNote(date, draft.trim())
    setEditingDate(null)
  }

  return (
    <div className="space-y-3.5 px-4 pb-6">
      <div className="flex items-center justify-between px-0.5">
        <div>
          <h2 className="text-[17px] font-extrabold text-[#1E3A5F]">상세 식단표</h2>
          <p className="text-[12px] text-[#4A6583]">{week.period}</p>
        </div>
        <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#1E3A5F] shadow-xs border border-[#DCE8F4]">
          {week.days?.length ?? 0}일 일정
        </span>
      </div>

      {week.days?.map((day) => {
        const linkedIds = Array.from(
          new Set([...(day.breakfastRecipeIds ?? []), ...(day.dinnerRecipeIds ?? [])])
        )
        const linkedRecipes = linkedIds.map((id) => recipeMap[id]).filter(Boolean)
        const savedNote = daycareNotes?.[day.date]
        const displayDaycare = savedNote !== undefined ? savedNote : day.daycareLunch || ''
        const isEditing = editingDate === day.date

        return (
          <article key={day.date} className="card-surface rounded-[24px] p-4 space-y-3">
            {/* Day Header */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[16px] font-extrabold text-[#1E3A5F] tabular-nums">
                  {day.shortDate}
                </span>
                <span
                  className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${getDayBadgeStyle(
                    day.dayOfWeek
                  )}`}
                >
                  {day.dayOfWeek}요일
                </span>
              </div>
              <div className="flex flex-wrap gap-1">
                {day.tags?.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-[#FFF1E2] px-2 py-0.5 text-[10.5px] font-bold text-[#C85C1C]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Breakfast / Dinner / Solhee Sub */}
            <div className="space-y-2">
              <div className="flex items-start gap-2.5 rounded-2xl bg-[#FFFBF0] border border-[#F8DFAB] px-3 py-2.5">
                <span className="mt-0.5 shrink-0 rounded-md bg-[#FFE7B3] px-1.5 py-0.5 text-[10.5px] font-bold text-[#7A4700]">
                  자인 아침
                </span>
                <p className="text-[13px] font-semibold text-[#1E3A5F] leading-snug">
                  {day.breakfast}
                </p>
              </div>

              <div className="flex items-start gap-2.5 rounded-2xl bg-[#F4F6FF] border border-[#DCE2FA] px-3 py-2.5">
                <span className="mt-0.5 shrink-0 rounded-md bg-[#DFE6FF] px-1.5 py-0.5 text-[10.5px] font-bold text-[#36498F]">
                  자인 저녁
                </span>
                <p className="text-[13px] font-semibold text-[#1E3A5F] leading-snug">
                  {day.dinner}
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-2xl bg-[#FFF6F1] border border-[#F6DFD2] px-3 py-2">
                <span className="shrink-0 rounded-md bg-[#FFE3D3] px-1.5 py-0.5 text-[10.5px] font-bold text-[#B0522D]">
                  솔희 서브
                </span>
                <p className="text-[12.5px] font-medium text-[#1E3A5F]">
                  {day.solheeSub || '자유 식사'}
                </p>
              </div>
            </div>

            {/* Optional Weekday Daycare Lunch (Duplicate-prevention Memo) */}
            {day.isWeekday && (
              <div className="rounded-2xl border border-dashed border-[#A8D5BE] bg-[#F3FAF7] px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-[#1D6B4F]">
                    <Baby className="h-3.5 w-3.5 shrink-0" />
                    <span>어린이집 점심 (중복 방지 메모)</span>
                  </div>
                  {!isEditing && (
                    <button
                      id={`daycare-edit-btn-${day.date}`}
                      type="button"
                      onClick={() => startEdit(day, displayDaycare)}
                      className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-0.5 text-[10.5px] font-bold text-[#1D6B4F] border border-[#C3E6D3]"
                    >
                      <Pencil className="h-2.5 w-2.5" />
                      <span>{displayDaycare ? '수정' : '기록'}</span>
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <div className="mt-2 flex items-center gap-1.5">
                    <input
                      id={`daycare-input-${day.date}`}
                      type="text"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitEdit(day.date)
                        if (e.key === 'Escape') setEditingDate(null)
                      }}
                      placeholder="예: 카레라이스, 미역국 (저녁 중복 피하기)"
                      className="min-w-0 flex-1 rounded-xl border border-[#A8D5BE] bg-white px-2.5 py-1.5 text-[12.5px] text-[#1E3A5F] outline-none focus:border-[#1D7051]"
                    />
                    <button
                      id={`daycare-save-btn-${day.date}`}
                      type="button"
                      aria-label="저장"
                      onClick={() => commitEdit(day.date)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#1D7051] text-white"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="취소"
                      onClick={() => setEditingDate(null)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#6C839E] border border-[#DCE8F4]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : displayDaycare ? (
                  <p
                    id={`daycare-note-${day.date}`}
                    className="mt-1 text-[12.5px] font-medium text-[#1E3A5F]"
                  >
                    {displayDaycare}
                  </p>
                ) : (
                  <p className="mt-1 text-[11.5px] text-[#5B8574]">
                    1월 어린이집 식단표 연동 전 메모를 자유롭게 적어 두세요.
                  </p>
                )}
              </div>
            )}

            {/* Memo & Linked Recipe Chips */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              {day.memo ? (
                <div className="flex items-center gap-1.5 text-[12px] text-[#4A6583]">
                  <StickyNote className="h-3.5 w-3.5 shrink-0 text-[#5C95C9]" />
                  <span>{day.memo}</span>
                </div>
              ) : (
                <span />
              )}

              {linkedRecipes.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {linkedRecipes.map((recipe) => {
                    const style = getCategoryStyle(recipe.category)
                    return (
                      <button
                        key={recipe.id}
                        type="button"
                        onClick={() => onSelectRecipe(recipe)}
                        className={`tap-scale inline-flex items-center gap-1 rounded-xl border ${style.border} ${style.softBg} px-2.5 py-1 text-[11px] font-bold text-[#1E3A5F]`}
                      >
                        <span>{recipe.emoji}</span>
                        <span>{recipe.name}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </article>
        )
      })}
    </div>
  )
}
