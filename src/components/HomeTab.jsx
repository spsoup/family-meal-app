import {
  ChevronRight,
  Clock,
  Flame,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBasket,
  Snowflake,
  Sparkles,
} from 'lucide-react'
import { getCategoryStyle, getDayBadgeStyle } from '../utils/categoryTheme'
import { getDDayInfo, getShoppingProgress } from '../utils/dateUtils'

export default function HomeTab({
  week,
  recipes,
  recipeMap,
  freezerState,
  onAdjustFreezer,
  onResetFreezer,
  cookingChecks,
  shoppingChecks,
  onOpenDayModal,
  onOpenCookingModal,
  onSelectRecipe,
  onGoToShopping,
  onGoToMealPlan,
}) {
  const initialFreezer = week.initialFreezer ?? {
    porridge: 0,
    porridgeTarget: 4,
    porridgeLabel: '아침 죽',
    dinnerStock: 0,
    dinnerStockTarget: 4,
    dinnerStockLabel: '저녁 스톡',
  }

  const porridgeCount = freezerState.porridge ?? initialFreezer.porridge
  const dinnerCount = freezerState.dinnerStock ?? initialFreezer.dinnerStock
  const totalCount = porridgeCount + dinnerCount
  const totalTarget = (initialFreezer.porridgeTarget ?? 4) + (initialFreezer.dinnerStockTarget ?? 4)

  const featuredRecipes = (week.featuredRecipeIds ?? [])
    .map((id) => recipeMap[id])
    .filter(Boolean)

  const firstShop = week.shoppingLists?.[0]
  const shopDDay = firstShop ? getDDayInfo(firstShop.orderDate) : null
  const shopCheckedMap = firstShop ? shoppingChecks?.[`${week.id}:${firstShop.id}`] ?? {} : {}
  const shopProgress = firstShop ? getShoppingProgress(firstShop, shopCheckedMap) : null

  return (
    <div className="space-y-4 px-4 pb-6">
      {/* Operation Note Banner */}
      {week.operationNote && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#F8DFAB] bg-[#FFF9EB] px-3.5 py-3 text-[12.5px] leading-relaxed text-[#6E4912]">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#F58A38]" />
          <p className="font-medium">{week.operationNote}</p>
        </div>
      )}

      {/* 1. Freezer 8-Pack Counter Widget */}
      <section className="card-surface rounded-[24px] p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EAF4FC] text-[#1E3A5F]">
              <Snowflake className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="text-[15px] font-bold text-[#1E3A5F]">냉동실 {totalTarget}팩 현황</h2>
              <p className="text-[11px] text-[#6C839E]">180g 용기 6~10개 기준 · 자동 저장</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#EAF4FC] px-2.5 py-1 text-[12px] font-extrabold text-[#1E3A5F] tabular-nums">
              {totalCount} / {totalTarget}팩
            </span>
            <button
              id="freezer-reset-btn"
              type="button"
              aria-label="냉동실 기본값 복원"
              onClick={onResetFreezer}
              className="tap-scale flex h-7 w-7 items-center justify-center rounded-full bg-[#F2F7FC] text-[#6C839E] hover:text-[#1E3A5F]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Capacity Bar */}
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E6F0FA]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#5C95C9] to-[#1E3A5F] transition-all duration-300"
            style={{ width: `${Math.min(100, Math.round((totalCount / Math.max(1, totalTarget)) * 100))}%` }}
          />
        </div>

        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          {/* Morning Porridge */}
          <div className="rounded-2xl border border-[#F8DFAB] bg-[#FFFBF0] p-3">
            <p className="text-[12px] font-bold text-[#9A5B00]">아침 죽</p>
            <p className="mt-0.5 truncate text-[10.5px] text-[#A67834]">
              {initialFreezer.porridgeLabel}
            </p>
            <p
              id="freezer-porridge-count"
              className="mt-1.5 text-[15px] font-extrabold text-[#1E3A5F] tabular-nums"
            >
              {porridgeCount} / {initialFreezer.porridgeTarget}팩
            </p>
            <div className="mt-2 flex items-center gap-1.5">
              <button
                id="freezer-porridge-minus"
                type="button"
                aria-label="아침 죽 1팩 감소"
                onClick={() => onAdjustFreezer('porridge', -1)}
                className="tap-scale flex h-8 flex-1 items-center justify-center rounded-xl bg-white text-[#1E3A5F] border border-[#F2D392] shadow-xs"
              >
                <Minus className="h-4 w-4" />
              </button>
              <button
                id="freezer-porridge-plus"
                type="button"
                aria-label="아침 죽 1팩 증가"
                onClick={() => onAdjustFreezer('porridge', 1)}
                className="tap-scale flex h-8 flex-1 items-center justify-center rounded-xl bg-[#F58A38] text-white shadow-xs"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Dinner Stock */}
          <div className="rounded-2xl border border-[#CFE3F5] bg-[#F4F9FE] p-3">
            <p className="text-[12px] font-bold text-[#1E4B85]">저녁 스톡</p>
            <p className="mt-0.5 truncate text-[10.5px] text-[#567497]">
              {initialFreezer.dinnerStockLabel}
            </p>
            <p
              id="freezer-dinner-count"
              className="mt-1.5 text-[15px] font-extrabold text-[#1E3A5F] tabular-nums"
            >
              {dinnerCount} / {initialFreezer.dinnerStockTarget}팩
            </p>
            <div className="mt-2 flex items-center gap-1.5">
              <button
                id="freezer-dinner-minus"
                type="button"
                aria-label="저녁 스톡 1팩 감소"
                onClick={() => onAdjustFreezer('dinnerStock', -1)}
                className="tap-scale flex h-8 flex-1 items-center justify-center rounded-xl bg-white text-[#1E3A5F] border border-[#C6DCFA] shadow-xs"
              >
                <Minus className="h-4 w-4" />
              </button>
              <button
                id="freezer-dinner-plus"
                type="button"
                aria-label="저녁 스톡 1팩 증가"
                onClick={() => onAdjustFreezer('dinnerStock', 1)}
                className="tap-scale flex h-8 flex-1 items-center justify-center rounded-xl bg-[#1E3A5F] text-white shadow-xs"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Weekly Meal Summary Card */}
      <section className="card-surface rounded-[24px] p-4">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-[15.5px] font-bold text-[#1E3A5F]">이번 주 식단 요약</h2>
            <p className="text-[11.5px] text-[#6C839E]">날짜를 누르면 상세·레시피로 이동해요</p>
          </div>
          <button
            type="button"
            onClick={onGoToMealPlan}
            className="inline-flex items-center gap-0.5 text-[12px] font-bold text-[#4A6583] hover:text-[#1E3A5F]"
          >
            전체보기
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="divide-y divide-[#EEF4FA]">
          {week.days?.map((day) => (
            <button
              key={day.date}
              id={`home-day-${day.date}`}
              type="button"
              onClick={() => onOpenDayModal(day)}
              className="tap-scale flex w-full items-start gap-3 py-3 first:pt-1 last:pb-1 text-left"
            >
              <div className="flex w-13 shrink-0 flex-col items-center pt-0.5">
                <span className="text-[13px] font-extrabold text-[#1E3A5F] tabular-nums">
                  {day.shortDate}
                </span>
                <span
                  className={`mt-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${getDayBadgeStyle(
                    day.dayOfWeek
                  )}`}
                >
                  {day.dayOfWeek}
                </span>
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-start gap-1.5">
                  <span className="mt-0.5 shrink-0 rounded-md bg-[#FFE7B3] px-1.5 py-0.5 text-[10px] font-bold text-[#7A4700]">
                    아침
                  </span>
                  <span className="text-[12.5px] font-medium text-[#1E3A5F] leading-snug">
                    {day.breakfast}
                  </span>
                </div>
                <div className="flex items-start gap-1.5">
                  <span className="mt-0.5 shrink-0 rounded-md bg-[#DFE6FF] px-1.5 py-0.5 text-[10px] font-bold text-[#36498F]">
                    저녁
                  </span>
                  <span className="text-[12.5px] font-semibold text-[#1E3A5F] leading-snug">
                    {day.dinner}
                  </span>
                </div>
                {day.solheeSub && (
                  <div className="flex items-center gap-1.5 pt-0.5">
                    <span className="shrink-0 rounded-md bg-[#FFF0E8] px-1.5 py-0.5 text-[10px] font-semibold text-[#B0522D]">
                      솔희 {day.solheeSub}
                    </span>
                  </div>
                )}
              </div>

              <ChevronRight className="mt-2 h-4 w-4 shrink-0 text-[#A0B6CC]" />
            </button>
          ))}
        </div>
      </section>

      {/* 3. Cooking Schedule Card(s) */}
      {week.cookingSessions?.map((session) => {
        const stepChecks = cookingChecks?.[`${week.id}:${session.id}`] ?? {}
        const sessionRecipes = (session.recipeIds ?? [])
          .map((id) => recipeMap[id])
          .filter(Boolean)
        const doneDishes = sessionRecipes.filter((r) => Boolean(stepChecks[`dish:${r.id}`])).length
        return (
          <section
            key={session.id}
            className="card-surface rounded-[24px] p-4 bg-gradient-to-br from-white via-white to-[#FFF7EE]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFF1E2] text-[#F58A38]">
                  <Flame className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h2 className="text-[15px] font-bold text-[#1E3A5F]">조리 일정</h2>
                  <p className="text-[11.5px] font-semibold text-[#C85C1C]">
                    {session.title} · {session.timeLabel}
                  </p>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#1E3A5F] px-2.5 py-1 text-[11px] font-bold text-white tabular-nums">
                <Clock className="h-3 w-3" />
                {session.durationMinutes}분
              </span>
            </div>

            <p className="mt-2.5 text-[13px] font-medium text-[#1E3A5F] leading-relaxed">
              {session.summary}
            </p>

            {/* Clickable Per-Dish Recipe Chips */}
            {sessionRecipes.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {sessionRecipes.map((recipe) => {
                  const style = getCategoryStyle(recipe.category)
                  const done = Boolean(stepChecks[`dish:${recipe.id}`])
                  return (
                    <button
                      key={recipe.id}
                      id={`home-cook-chip-${recipe.id}`}
                      type="button"
                      onClick={() => onSelectRecipe(recipe)}
                      className={`tap-scale inline-flex items-center gap-1 rounded-xl border ${style.border} ${style.softBg} px-2.5 py-1 text-[11.5px] font-bold text-[#1E3A5F] ${
                        done ? 'opacity-60 line-through' : ''
                      }`}
                    >
                      <span>{recipe.emoji}</span>
                      <span>{recipe.name}</span>
                      <span className="text-[10px] font-semibold text-[#6C839E] tabular-nums">
                        · {recipe.cookTime}분
                      </span>
                    </button>
                  )
                })}
              </div>
            )}

            <div className="mt-2 flex flex-wrap gap-1.5">
              {session.equipment?.map((eq) => (
                <span
                  key={eq}
                  className="rounded-lg bg-[#EAF4FC] px-2 py-0.5 text-[10.5px] font-semibold text-[#4A6583]"
                >
                  {eq}
                </span>
              ))}
            </div>

            <div className="mt-3.5 flex items-center justify-between gap-3">
              <span className="text-[12px] font-semibold text-[#4A6583] tabular-nums">
                요리 {doneDishes}/{sessionRecipes.length}종 완료
              </span>
              <button
                id="open-cooking-guide-btn"
                type="button"
                onClick={() => onOpenCookingModal(session)}
                className="tap-scale inline-flex items-center gap-1 rounded-xl bg-[#F58A38] px-3.5 py-2 text-[12.5px] font-bold text-white shadow-sm hover:bg-[#E57B2B]"
              >
                <span>요리별 레시피 보기</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        )
      })}

      {/* 4. Shopping Reminder Card */}
      {firstShop && (
        <button
          id="home-shopping-card"
          type="button"
          onClick={onGoToShopping}
          className="card-surface tap-scale flex w-full items-center gap-3.5 rounded-[24px] p-4 text-left bg-gradient-to-r from-[#FFFFFF] to-[#F1F8FF]"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EAF4FC] text-[#1E3A5F]">
            <ShoppingBasket className="h-5.5 w-5.5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`rounded-full px-2 py-0.5 text-[10.5px] font-extrabold ${
                  shopDDay?.urgent
                    ? 'bg-[#F58A38] text-white'
                    : 'bg-[#1E3A5F] text-white'
                }`}
              >
                {shopDDay?.badge}
              </span>
              <span className="text-[12px] font-bold text-[#1E3A5F]">
                {firstShop.orderTimeLabel}
              </span>
            </div>
            <p className="mt-1 truncate text-[12.5px] font-medium text-[#4A6583]">
              {firstShop.summary}
            </p>
            <p className="mt-0.5 text-[11px] font-semibold text-[#6C839E] tabular-nums">
              체크리스트 {shopProgress.checked} / {shopProgress.total} 완료
              {week.shoppingLists.length > 1 ? ` · 총 ${week.shoppingLists.length}회 주문` : ''}
            </p>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-[#7A94AE]" />
        </button>
      )}

      {/* 5. Featured Recipes Horizontal Scroll Rail */}
      <section className="pt-1">
        <div className="mb-2.5 flex items-center justify-between px-0.5">
          <h2 className="text-[15.5px] font-bold text-[#1E3A5F]">이번 주 주요 레시피</h2>
          <span className="text-[11.5px] font-medium text-[#6C839E]">
            총 {recipes.length}종 등록됨
          </span>
        </div>

        <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2">
          {featuredRecipes.map((recipe) => {
            const style = getCategoryStyle(recipe.category)
            const badgeText = week.recipeBadges?.[recipe.id] || '이번 식단'
            return (
              <button
                key={recipe.id}
                type="button"
                onClick={() => onSelectRecipe(recipe)}
                className={`card-surface tap-scale flex w-[148px] shrink-0 snap-start flex-col overflow-hidden rounded-[22px] text-left`}
              >
                <div
                  className={`relative flex h-20 items-center justify-center ${style.bg} border-b ${style.border}`}
                >
                  <span className="text-[36px] leading-none">{recipe.emoji}</span>
                  <span className="absolute top-2 left-2 rounded-md bg-[#1E3A5F]/90 px-1.5 py-0.5 text-[9.5px] font-bold text-white">
                    {badgeText.includes('보유') ? '보유중' : '이번 식단'}
                  </span>
                </div>
                <div className="p-2.5">
                  <p className="line-clamp-1 text-[13px] font-bold text-[#1E3A5F]">
                    {recipe.name}
                  </p>
                  <div className="mt-1 flex items-center justify-between text-[10.5px] font-medium text-[#6C839E]">
                    <span>{recipe.cookTime}분</span>
                    <span className={recipe.freezable ? 'text-[#1D7051]' : 'text-[#C85C1C]'}>
                      {recipe.freezable ? '냉동 O' : '냉장 48h'}
                    </span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
