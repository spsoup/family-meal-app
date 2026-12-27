import { Baby, ChevronRight, StickyNote, Utensils, X } from 'lucide-react'
import { getCategoryStyle, getDayBadgeStyle } from '../utils/categoryTheme'

export default function DayDetailModal({ day, daycareNote, recipeMap, onClose, onSelectRecipe }) {
  if (!day) return null

  const linkedIds = Array.from(
    new Set([...(day.breakfastRecipeIds ?? []), ...(day.dinnerRecipeIds ?? [])])
  )
  const linkedRecipes = linkedIds.map((id) => recipeMap[id]).filter(Boolean)
  const effectiveDaycare = daycareNote || day.daycareLunch

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="day-modal-title"
      className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-[#1E3A5F]/40 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-modal-up flex max-h-[86dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#EAF1F8] bg-gradient-to-r from-[#F4FAFF] to-[#FFF9F2] px-5 pt-5 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-lg px-2 py-0.5 text-[11.5px] font-bold ${getDayBadgeStyle(
                  day.dayOfWeek
                )}`}
              >
                {day.dayOfWeek}요일
              </span>
              {day.tags?.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg bg-[#FFF1E2] px-2 py-0.5 text-[11px] font-semibold text-[#C85C1C]"
                >
                  {tag}
                </span>
              ))}
            </div>
            <h2 id="day-modal-title" className="mt-1.5 text-[20px] font-bold text-[#1E3A5F]">
              {day.shortDate}({day.dayOfWeek}) 식단 상세
            </h2>
          </div>
          <button
            type="button"
            aria-label="닫기"
            onClick={onClose}
            className="tap-scale flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#4A6583] shadow-sm border border-[#DCE8F4]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4 space-y-3">
          <div className="rounded-2xl bg-[#FFFBF0] border border-[#F8DFAB] p-3.5">
            <span className="inline-block rounded-md bg-[#FFE7B3] px-2 py-0.5 text-[11px] font-bold text-[#7A4700]">
              자인 아침
            </span>
            <p className="mt-1.5 text-[14.5px] font-semibold text-[#1E3A5F] leading-snug">
              {day.breakfast}
            </p>
          </div>

          <div className="rounded-2xl bg-[#F4F6FF] border border-[#DCE2FA] p-3.5">
            <span className="inline-block rounded-md bg-[#DFE6FF] px-2 py-0.5 text-[11px] font-bold text-[#36498F]">
              자인 저녁
            </span>
            <p className="mt-1.5 text-[14.5px] font-semibold text-[#1E3A5F] leading-snug">
              {day.dinner}
            </p>
          </div>

          <div className="rounded-2xl bg-[#FFF6F1] border border-[#F6DFD2] p-3.5">
            <span className="inline-block rounded-md bg-[#FFE3D3] px-2 py-0.5 text-[11px] font-bold text-[#B0522D]">
              솔희 서브
            </span>
            <p className="mt-1.5 text-[14px] font-medium text-[#1E3A5F]">
              {day.solheeSub || '별도 서브 없음'}
            </p>
          </div>

          {day.isWeekday && effectiveDaycare && (
            <div className="rounded-2xl bg-[#F3FAF7] border border-[#C9EBD9] p-3.5">
              <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-[#1D6B4F]">
                <Baby className="h-3.5 w-3.5" />
                <span>어린이집 점심 (중복 방지 메모)</span>
              </div>
              <p className="mt-1 text-[13.5px] font-medium text-[#1E3A5F]">{effectiveDaycare}</p>
            </div>
          )}

          {day.memo && (
            <div className="flex items-start gap-2 rounded-2xl bg-[#F4F8FC] px-3.5 py-3 text-[13px] text-[#4A6583]">
              <StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-[#5C95C9]" />
              <span>{day.memo}</span>
            </div>
          )}

          {linkedRecipes.length > 0 && (
            <div className="pt-2">
              <div className="mb-2 flex items-center gap-1.5 text-[12.5px] font-bold text-[#1E3A5F]">
                <Utensils className="h-3.5 w-3.5 text-[#F58A38]" />
                <span>연결된 레시피 바로 보기</span>
              </div>
              <div className="space-y-2">
                {linkedRecipes.map((recipe) => {
                  const style = getCategoryStyle(recipe.category)
                  return (
                    <button
                      key={recipe.id}
                      type="button"
                      onClick={() => onSelectRecipe(recipe)}
                      className={`tap-scale flex w-full items-center justify-between gap-3 rounded-2xl border ${style.border} ${style.softBg} px-3.5 py-2.5 text-left`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-xl shrink-0">{recipe.emoji}</span>
                        <div className="min-w-0">
                          <p className="truncate text-[13.5px] font-bold text-[#1E3A5F]">
                            {recipe.name}
                          </p>
                          <p className="text-[11.5px] text-[#4A6583]">
                            {recipe.category} · {recipe.cookTime}분 · {recipe.freezeLabel}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#6C839E]" />
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
