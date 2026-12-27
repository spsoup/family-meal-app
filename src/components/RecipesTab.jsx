import { Clock, Search, Snowflake, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { getCategoryStyle, RECIPE_FILTER_CATEGORIES } from '../utils/categoryTheme'

export default function RecipesTab({ recipes, weekRecipeIds, weekRecipeBadges, onSelectRecipe }) {
  const [query, setQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('전체')

  const filterCounts = useMemo(() => {
    const counts = { 전체: recipes.length, '이번 식단': 0 }
    for (const r of recipes) {
      if (weekRecipeIds.has(r.id)) counts['이번 식단'] += 1
      counts[r.category] = (counts[r.category] ?? 0) + 1
    }
    return counts
  }, [recipes, weekRecipeIds])

  const filteredRecipes = useMemo(() => {
    const q = query.trim().toLowerCase()
    return recipes
      .filter((recipe) => {
        if (activeFilter === '이번 식단' && !weekRecipeIds.has(recipe.id)) return false
        if (
          activeFilter !== '전체' &&
          activeFilter !== '이번 식단' &&
          recipe.category !== activeFilter
        ) {
          return false
        }
        if (!q) return true
        const haystacks = [
          recipe.name,
          recipe.category,
          recipe.summary,
          ...(recipe.ingredients ?? []).map((i) => i.name),
        ]
        return haystacks.some((h) => h?.toLowerCase().includes(q))
      })
      .sort((a, b) => {
        const aCurrent = weekRecipeIds.has(a.id) ? 0 : 1
        const bCurrent = weekRecipeIds.has(b.id) ? 0 : 1
        return aCurrent - bCurrent
      })
  }, [recipes, query, activeFilter, weekRecipeIds])

  return (
    <div className="space-y-3.5 px-4 pb-6">
      {/* Search Bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6C839E]" />
        <input
          id="recipe-search-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="메뉴·재료 검색 (예: 연어, 소고기, 브로콜리)"
          className="w-full rounded-2xl border border-[#CFE3F5] bg-white py-2.5 pr-10 pl-10 text-[13.5px] font-medium text-[#1E3A5F] placeholder:text-[#8BA1B7] shadow-xs outline-none focus:border-[#5C95C9] focus:ring-2 focus:ring-[#5C95C9]/20"
        />
        {query && (
          <button
            type="button"
            aria-label="검색어 지우기"
            onClick={() => setQuery('')}
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-[#EAF4FC] p-1 text-[#4A6583]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Category Filter Chips */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-0.5">
        {RECIPE_FILTER_CATEGORIES.map((category) => {
          const isActive = activeFilter === category
          return (
            <button
              key={category}
              id={`recipe-filter-${category}`}
              type="button"
              onClick={() => setActiveFilter(category)}
              className={`tap-scale shrink-0 rounded-full px-3 py-1.5 text-[12px] font-bold transition-colors ${
                isActive
                  ? 'bg-[#1E3A5F] text-white shadow-sm'
                  : 'bg-white text-[#4A6583] border border-[#D4E4F3] hover:border-[#9BC3E6]'
              }`}
            >
              {category}{' '}
              <span className={isActive ? 'text-[#B9D8F4]' : 'text-[#8BA1B7]'}>
                {filterCounts[category] ?? 0}
              </span>
            </button>
          )
        })}
      </div>

      {/* Result Summary */}
      <div className="flex items-center justify-between px-0.5 text-[12px] text-[#4A6583]">
        <span>
          검색 결과 <strong className="text-[#1E3A5F]">{filteredRecipes.length}종</strong>
        </span>
        <span className="text-[11px] text-[#6C839E]">카드를 눌러 상세 레시피 확인</span>
      </div>

      {/* 2-Column Recipe Grid */}
      {filteredRecipes.length === 0 ? (
        <div className="card-surface rounded-[24px] px-5 py-10 text-center">
          <p className="text-3xl mb-2">🔍</p>
          <p className="text-[14px] font-bold text-[#1E3A5F]">찾는 레시피가 없어요</p>
          <p className="mt-1 text-[12px] text-[#6C839E]">
            다른 메뉴명이나 재료로 검색하거나 필터를 초기화해 보세요.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setActiveFilter('전체')
            }}
            className="tap-scale mt-3 rounded-xl bg-[#EAF4FC] px-3.5 py-1.5 text-[12px] font-bold text-[#1E3A5F]"
          >
            전체 레시피 보기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {filteredRecipes.map((recipe) => {
            const style = getCategoryStyle(recipe.category)
            const isInWeek = weekRecipeIds.has(recipe.id)
            const statusText = isInWeek
              ? weekRecipeBadges?.[recipe.id] || '이번 식단'
              : '다음 식단 후보'

            return (
              <button
                key={recipe.id}
                id={`recipe-card-${recipe.id}`}
                type="button"
                onClick={() => onSelectRecipe(recipe)}
                className="card-surface tap-scale flex flex-col overflow-hidden rounded-[22px] text-left"
              >
                {/* Visual Icon Header */}
                <div
                  className={`relative flex h-24 items-center justify-center ${style.bg} border-b ${style.border}`}
                >
                  <span className="text-[40px] leading-none">{recipe.emoji}</span>
                  <span
                    className={`absolute top-2 left-2 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                      isInWeek
                        ? 'bg-[#1E3A5F] text-white'
                        : 'bg-white/90 text-[#4A6583] border border-[#DCE8F4]'
                    }`}
                  >
                    {statusText.includes('보유') ? '이번·보유' : statusText}
                  </span>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-3">
                  <div>
                    <span className={`inline-block text-[10px] font-bold ${style.text}`}>
                      {recipe.category}
                    </span>
                    <h3 className="mt-0.5 line-clamp-2 text-[13.5px] font-bold leading-snug text-[#1E3A5F]">
                      {recipe.name}
                    </h3>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-1">
                    <span className="inline-flex items-center gap-0.5 rounded-md bg-[#F2F7FC] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#4A6583] tabular-nums">
                      <Clock className="h-2.5 w-2.5" />
                      {recipe.cookTime}분
                    </span>
                    <span
                      className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold ${
                        recipe.freezable
                          ? 'bg-[#E6F7F0] text-[#1D7051]'
                          : 'bg-[#FFF1E2] text-[#C85C1C]'
                      }`}
                    >
                      <Snowflake className="h-2.5 w-2.5" />
                      {recipe.freezable ? '냉동 가능' : '냉장 전용'}
                    </span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
