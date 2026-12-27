import {
  Clock,
  Flame,
  Scale,
  ShieldAlert,
  Snowflake,
  Thermometer,
  X,
} from 'lucide-react'
import { getCategoryStyle } from '../utils/categoryTheme'

export default function RecipeDetailModal({ recipe, statusLabel, isInCurrentWeek, onClose }) {
  if (!recipe) return null
  const style = getCategoryStyle(recipe.category)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipe-modal-title"
      className="animate-fade-in fixed inset-0 z-[60] flex items-end justify-center bg-[#1E3A5F]/45 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-modal-up flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Visual Pastel Header */}
        <div className={`relative ${style.bg} px-5 pt-5 pb-4 border-b ${style.border}`}>
          <button
            id="close-recipe-modal-btn"
            type="button"
            aria-label="닫기"
            onClick={onClose}
            className="tap-scale absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#1E3A5F] shadow-sm"
          >
            <X className="h-4.5 w-4.5" />
          </button>

          <div className="flex items-start gap-3.5 pr-10">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/85 text-3xl shadow-sm">
              {recipe.emoji}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${style.badge}`}>
                  {recipe.category}
                </span>
                <span
                  className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                    isInCurrentWeek
                      ? 'bg-[#1E3A5F] text-white'
                      : 'bg-white/80 text-[#4A6583]'
                  }`}
                >
                  {statusLabel}
                </span>
              </div>
              <h2
                id="recipe-modal-title"
                className="mt-1.5 text-[20px] font-extrabold text-[#1E3A5F] leading-snug"
              >
                {recipe.name}
              </h2>
            </div>
          </div>

          <p className="mt-2.5 text-[13px] font-medium text-[#4A6583] leading-relaxed">
            {recipe.summary}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-xl bg-white/90 px-2.5 py-1 text-[11.5px] font-bold text-[#1E3A5F] shadow-xs">
              <Clock className="h-3.5 w-3.5 text-[#F58A38]" />
              조리 {recipe.cookTime}분
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11.5px] font-bold shadow-xs ${
                recipe.freezable
                  ? 'bg-[#E6F7F0] text-[#1D7051]'
                  : 'bg-[#FFF1E2] text-[#C85C1C]'
              }`}
            >
              <Snowflake className="h-3.5 w-3.5" />
              {recipe.freezeLabel}
            </span>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Ingredients */}
          <section>
            <div className="mb-2.5 flex items-center gap-1.5">
              <Scale className="h-4 w-4 text-[#1E3A5F]" />
              <h3 className="text-[14.5px] font-bold text-[#1E3A5F]">정확한 재료 계량</h3>
            </div>
            <div className="rounded-2xl border border-[#DCE8F4] bg-[#F8FBFE] divide-y divide-[#E7F0F8]">
              {recipe.ingredients?.map((ing, idx) => (
                <div
                  key={`${ing.name}-${idx}`}
                  className="flex items-start justify-between gap-3 px-3.5 py-2.5 text-[13px]"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#1E3A5F]">{ing.name}</p>
                    {ing.note && (
                      <p className="mt-0.5 text-[11.5px] text-[#6C839E]">{ing.note}</p>
                    )}
                  </div>
                  <span className="shrink-0 rounded-lg bg-white px-2 py-0.5 text-[12px] font-bold text-[#1E3A5F] border border-[#DCE8F4] tabular-nums">
                    {ing.amount}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Cooking Steps */}
          <section>
            <div className="mb-2.5 flex items-center gap-1.5">
              <Flame className="h-4 w-4 text-[#F58A38]" />
              <h3 className="text-[14.5px] font-bold text-[#1E3A5F]">단계별 조리 순서</h3>
            </div>
            <ol className="space-y-2.5">
              {recipe.steps?.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-2xl border border-[#E2ECF6] bg-white p-3"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1E3A5F] text-[11.5px] font-bold text-white">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      {step.heat && (
                        <span className="rounded-md bg-[#FFF1E2] px-2 py-0.5 text-[10.5px] font-bold text-[#C85C1C]">
                          {step.heat}
                        </span>
                      )}
                      {step.time && (
                        <span className="rounded-md bg-[#EAF4FC] px-2 py-0.5 text-[10.5px] font-bold text-[#1E3A5F] tabular-nums">
                          {step.time}
                        </span>
                      )}
                    </div>
                    <p className="text-[13.5px] text-[#1E3A5F] leading-relaxed">
                      {step.instruction}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Portions */}
          <section className="grid grid-cols-1 gap-2.5">
            <h3 className="text-[14.5px] font-bold text-[#1E3A5F]">자인 · 솔희 분량 안내</h3>
            <div className="rounded-2xl bg-[#FFFBF0] border border-[#F8DFAB] p-3.5">
              <span className="inline-block rounded-md bg-[#FFE7B3] px-2 py-0.5 text-[11px] font-bold text-[#7A4700]">
                자인 1끼 / 소분
              </span>
              <p className="mt-1.5 text-[13px] font-medium text-[#1E3A5F] leading-relaxed">
                {recipe.portions?.jain}
              </p>
            </div>
            <div className="rounded-2xl bg-[#FFF6F1] border border-[#F6DFD2] p-3.5">
              <span className="inline-block rounded-md bg-[#FFE3D3] px-2 py-0.5 text-[11px] font-bold text-[#B0522D]">
                솔희 서브
              </span>
              <p className="mt-1.5 text-[13px] font-medium text-[#1E3A5F] leading-relaxed">
                {recipe.portions?.solhee}
              </p>
            </div>
          </section>

          {/* Storage & Reheat */}
          <section>
            <div className="mb-2.5 flex items-center gap-1.5">
              <Thermometer className="h-4 w-4 text-[#2563EB]" />
              <h3 className="text-[14.5px] font-bold text-[#1E3A5F]">소분 · 보관 · 재가열</h3>
            </div>
            <div className="rounded-2xl border border-[#DCE8F4] bg-[#F4F9FE] p-3.5 space-y-2 text-[13px]">
              <div className="flex gap-2">
                <span className="w-12 shrink-0 font-bold text-[#4A6583]">냉장</span>
                <span className="text-[#1E3A5F]">{recipe.storage?.fridge}</span>
              </div>
              <div className="flex gap-2">
                <span className="w-12 shrink-0 font-bold text-[#4A6583]">냉동</span>
                <span className="text-[#1E3A5F]">{recipe.storage?.freezer}</span>
              </div>
              <div className="flex gap-2">
                <span className="w-12 shrink-0 font-bold text-[#4A6583]">재가열</span>
                <span className="text-[#1E3A5F] leading-relaxed">{recipe.storage?.reheat}</span>
              </div>
            </div>
          </section>

          {/* 25-Month Safety Checkpoints */}
          {recipe.safetyCheckpoints?.length > 0 && (
            <section className="rounded-2xl border border-[#F7C5A8] bg-[#FFF5EE] p-4">
              <div className="mb-2 flex items-center gap-1.5 text-[#B44A14]">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <h3 className="text-[13.5px] font-bold">25개월 안전 체크포인트</h3>
              </div>
              <ul className="space-y-1.5 text-[12.5px] text-[#5B2E16] leading-relaxed">
                {recipe.safetyCheckpoints.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F58A38]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
