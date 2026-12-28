import {
  BellRing,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Flame,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Scale,
  ShieldAlert,
  Timer,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { getCategoryStyle } from '../utils/categoryTheme'

function playChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const now = ctx.currentTime
    const notes = [523.25, 659.25, 783.99]
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + i * 0.16)
      gain.gain.setValueAtTime(0.001, now + i * 0.16)
      gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.16 + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.16 + 0.45)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + i * 0.16)
      osc.stop(now + i * 0.16 + 0.46)
    })
  } catch {
    // Ignore audio context restriction errors
  }
}

function formatMMSS(totalSeconds) {
  const safe = Math.max(0, totalSeconds)
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

/**
 * Parse numeric minutes from step time text like "5분", "20분", or "12~15분".
 */
function parseStepMinutes(timeText) {
  if (!timeText) return null
  const rangeMatch = timeText.match(/(\d+)\s*~\s*(\d+)\s*분/)
  if (rangeMatch) return Number(rangeMatch[2])
  const singleMatch = timeText.match(/(\d+(?:\.\d+)?)\s*분/)
  if (singleMatch) return Math.max(1, Math.round(Number(singleMatch[1])))
  return null
}

const DEFAULT_PRESETS = [2, 3, 5, 15, 20]

export default function CookingGuideModal({
  session,
  recipeMap,
  checkedSteps,
  onToggleStep,
  onResetSteps,
  onSelectRecipe,
  onClose,
}) {
  const [viewMode, setViewMode] = useState('recipes')
  const [collapsedDishes, setCollapsedDishes] = useState({})
  const [selectedMinutes, setSelectedMinutes] = useState(5)
  const [secondsLeft, setSecondsLeft] = useState(5 * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [activeTimerLabel, setActiveTimerLabel] = useState('단호박 찜기 / 덮밥 끓이기')
  const [isFinished, setIsFinished] = useState(false)
  const intervalRef = useRef(null)

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }
    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current)
          setIsRunning(false)
          setIsFinished(true)
          playChime()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isRunning])

  if (!session) return null

  const applyPreset = (mins, label) => {
    setIsRunning(false)
    setIsFinished(false)
    setSelectedMinutes(mins)
    setSecondsLeft(mins * 60)
    setActiveTimerLabel(label || `${mins}분 타이머`)
  }

  const adjustMinutes = (delta) => {
    const nextSecs = Math.max(60, Math.min(90 * 60, secondsLeft + delta * 60))
    setIsRunning(false)
    setIsFinished(false)
    setSecondsLeft(nextSecs)
    setSelectedMinutes(Math.round(nextSecs / 60))
    setActiveTimerLabel(`${Math.round(nextSecs / 60)}분 타이머`)
  }

  const handleToggleRun = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(selectedMinutes * 60)
      setIsFinished(false)
      setIsRunning(true)
      return
    }
    setIsFinished(false)
    setIsRunning((prev) => !prev)
  }

  const handleResetTimer = () => {
    setIsRunning(false)
    setIsFinished(false)
    setSecondsLeft(selectedMinutes * 60)
  }

  const toggleDishCollapse = (recipeId) => {
    setCollapsedDishes((prev) => ({
      ...prev,
      [recipeId]: !prev[recipeId],
    }))
  }

  const timeline = session.timeline ?? []
  const linkedRecipes = (session.recipeIds ?? []).map((id) => recipeMap[id]).filter(Boolean)

  const completedDishCount = linkedRecipes.filter((r) => Boolean(checkedSteps?.[`dish:${r.id}`])).length
  const dishProgressPercent =
    linkedRecipes.length > 0 ? Math.round((completedDishCount / linkedRecipes.length) * 100) : 0

  const completedTimelineCount = timeline.filter((step) => Boolean(checkedSteps?.[step.id])).length
  const timelineProgressPercent =
    timeline.length > 0 ? Math.round((completedTimelineCount / timeline.length) * 100) : 0

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cooking-modal-title"
      className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-[#1E3A5F]/45 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-modal-up flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] bg-[#EAF4FC] shadow-2xl sm:rounded-[28px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 bg-white px-5 pt-5 pb-3.5 border-b border-[#DCE8F4]">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#FFF1E2] px-2 py-0.5 text-[11px] font-bold text-[#C85C1C]">
                <Flame className="h-3 w-3" />
                요리별 조리 가이드
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#EAF4FC] px-2 py-0.5 text-[11px] font-bold text-[#1E3A5F]">
                <Clock className="h-3 w-3" />
                {session.durationMinutes}분
              </span>
            </div>
            <h2
              id="cooking-modal-title"
              className="mt-1.5 text-[18px] font-bold text-[#1E3A5F] leading-snug"
            >
              {session.title}
            </h2>
            <p className="mt-0.5 text-[12px] text-[#4A6583]">{session.timeLabel}</p>
          </div>
          <button
            id="close-cooking-modal-btn"
            type="button"
            aria-label="닫기"
            onClick={onClose}
            className="tap-scale flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F2F7FC] text-[#4A6583] border border-[#D7E7F5]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Sticky Countdown Timer + View Mode Switcher */}
        <div className="bg-white px-4 pt-3 pb-2.5 border-b border-[#D7E7F5] shadow-[0_6px_16px_-10px_rgba(30,58,95,0.16)] space-y-2.5">
          <div
            className={`rounded-2xl p-3 transition-colors ${
              isFinished
                ? 'bg-[#FFF0E2] border border-[#F58A38]'
                : isRunning
                  ? 'bg-[#1E3A5F] text-white'
                  : 'bg-[#F1F7FD] border border-[#CFE3F5]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div
                  className={`flex items-center gap-1.5 text-[11px] font-bold ${
                    isFinished
                      ? 'text-[#C85C1C]'
                      : isRunning
                        ? 'text-[#FFD166]'
                        : 'text-[#4A6583]'
                  }`}
                >
                  {isFinished ? (
                    <BellRing className="h-3.5 w-3.5 animate-bounce shrink-0" />
                  ) : (
                    <Timer className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span className="truncate">
                    {isFinished ? '타이머 완료! 확인해 주세요' : activeTimerLabel}
                  </span>
                </div>
                <div
                  id="cooking-timer-display"
                  className={`mt-0.5 text-[32px] font-extrabold leading-none tracking-tight tabular-nums ${
                    isFinished
                      ? 'text-[#C85C1C]'
                      : isRunning
                        ? 'text-white'
                        : 'text-[#1E3A5F]'
                  }`}
                >
                  {formatMMSS(secondsLeft)}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="1분 줄이기"
                  onClick={() => adjustMinutes(-1)}
                  className={`tap-scale flex h-8.5 w-8.5 items-center justify-center rounded-xl border ${
                    isRunning
                      ? 'border-white/25 bg-white/10 text-white'
                      : 'border-[#CFE3F5] bg-white text-[#1E3A5F]'
                  }`}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="1분 늘리기"
                  onClick={() => adjustMinutes(1)}
                  className={`tap-scale flex h-8.5 w-8.5 items-center justify-center rounded-xl border ${
                    isRunning
                      ? 'border-white/25 bg-white/10 text-white'
                      : 'border-[#CFE3F5] bg-white text-[#1E3A5F]'
                  }`}
                >
                  <Plus className="h-4 w-4" />
                </button>
                <button
                  id="timer-start-pause-btn"
                  type="button"
                  onClick={handleToggleRun}
                  className={`tap-scale flex h-8.5 items-center gap-1 rounded-xl px-2.5 text-[12px] font-bold shadow-sm ${
                    isRunning ? 'bg-[#F58A38] text-white' : 'bg-[#1E3A5F] text-white'
                  }`}
                >
                  {isRunning ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      <span>일시정지</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      <span>시작</span>
                    </>
                  )}
                </button>
                <button
                  id="timer-reset-btn"
                  type="button"
                  aria-label="타이머 리셋"
                  onClick={handleResetTimer}
                  className={`tap-scale flex h-8.5 w-8.5 items-center justify-center rounded-xl border ${
                    isRunning
                      ? 'border-white/25 bg-white/10 text-white'
                      : 'border-[#CFE3F5] bg-white text-[#4A6583]'
                  }`}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {DEFAULT_PRESETS.map((mins) => (
                <button
                  key={mins}
                  id={`timer-preset-${mins}`}
                  type="button"
                  onClick={() => applyPreset(mins, `${mins}분 타이머`)}
                  className={`tap-scale shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-colors ${
                    isRunning
                      ? 'bg-white/15 text-white hover:bg-white/25'
                      : selectedMinutes === mins
                        ? 'bg-[#F58A38] text-white'
                        : 'bg-white text-[#4A6583] border border-[#DCE8F4]'
                  }`}
                >
                  {mins}분
                </button>
              ))}
            </div>
          </div>

          {/* View Mode Segmented Switcher */}
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[#EEF5FB] p-1">
            <button
              id="cooking-mode-recipes"
              type="button"
              onClick={() => setViewMode('recipes')}
              className={`tap-scale rounded-xl py-1.5 text-[12.5px] font-bold transition-all ${
                viewMode === 'recipes'
                  ? 'bg-white text-[#1E3A5F] shadow-xs'
                  : 'text-[#6C839E]'
              }`}
            >
              요리별 레시피 ({linkedRecipes.length}종)
            </button>
            <button
              id="cooking-mode-timeline"
              type="button"
              onClick={() => setViewMode('timeline')}
              className={`tap-scale rounded-xl py-1.5 text-[12.5px] font-bold transition-all ${
                viewMode === 'timeline'
                  ? 'bg-white text-[#1E3A5F] shadow-xs'
                  : 'text-[#6C839E]'
              }`}
            >
              시간순 참고
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3">
          {viewMode === 'recipes' ? (
            <>
              {/* Equipment & Per-Dish Progress */}
              <div className="card-surface rounded-2xl p-3.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {session.equipment?.map((eq) => (
                    <span
                      key={eq}
                      className="rounded-lg bg-[#EAF4FC] px-2 py-0.5 text-[11px] font-semibold text-[#1E3A5F]"
                    >
                      {eq}
                    </span>
                  ))}
                </div>
                <div className="mt-2.5 flex items-center justify-between text-[12px]">
                  <span className="font-bold text-[#1E3A5F] tabular-nums">
                    완료된 요리 ({completedDishCount} / {linkedRecipes.length}종)
                  </span>
                  {Object.values(checkedSteps ?? {}).some(Boolean) && (
                    <button
                      type="button"
                      onClick={onResetSteps}
                      className="text-[11.5px] font-semibold text-[#6C839E] underline underline-offset-2"
                    >
                      체크 초기화
                    </button>
                  )}
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E3EFFA]">
                  <div
                    className="h-full rounded-full bg-[#1E3A5F] transition-all duration-300"
                    style={{ width: `${dishProgressPercent}%` }}
                  />
                </div>
              </div>

              {/* Individual Per-Dish Recipe Cards */}
              {linkedRecipes.map((recipe) => {
                const style = getCategoryStyle(recipe.category)
                const dishKey = `dish:${recipe.id}`
                const dishDone = Boolean(checkedSteps?.[dishKey])
                const isCollapsed = Boolean(collapsedDishes[recipe.id])

                return (
                  <article
                    key={recipe.id}
                    id={`cooking-dish-card-${recipe.id}`}
                    className={`card-surface overflow-hidden rounded-[22px] transition-opacity ${
                      dishDone ? 'opacity-80' : ''
                    }`}
                  >
                    {/* Dish Header */}
                    <div
                      className={`flex items-center gap-2.5 px-3.5 py-3 ${style.bg} border-b ${style.border}`}
                    >
                      <button
                        id={`cook-dish-check-${recipe.id}`}
                        type="button"
                        aria-label={`${recipe.name} 완료 체크`}
                        aria-pressed={dishDone}
                        onClick={() => onToggleStep(dishKey)}
                        className={`tap-scale flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition-colors ${
                          dishDone
                            ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                            : 'border-[#9FB8D0] bg-white'
                        }`}
                      >
                        {dishDone && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleDishCollapse(recipe.id)}
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/90 text-2xl shadow-xs">
                          {recipe.emoji}
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3
                            className={`truncate text-[15px] font-extrabold ${
                              dishDone ? 'text-[#6C839E] line-through' : 'text-[#1E3A5F]'
                            }`}
                          >
                            {recipe.name}
                          </h3>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1">
                            <span
                              className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${style.badge}`}
                            >
                              {recipe.category}
                            </span>
                            <span className="rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-[#1E3A5F] tabular-nums">
                              {recipe.cookTime}분
                            </span>
                            <span
                              className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                                recipe.freezable
                                  ? 'bg-[#E6F7F0] text-[#1D7051]'
                                  : 'bg-[#FFF1E2] text-[#C85C1C]'
                              }`}
                            >
                              {recipe.freezeLabel}
                            </span>
                          </div>
                        </div>
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/75 text-[#4A6583]">
                          {isCollapsed ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronUp className="h-4 w-4" />
                          )}
                        </span>
                      </button>
                    </div>

                    {/* Collapsible Dish Body */}
                    {!isCollapsed && (
                      <div className="space-y-3.5 bg-white p-3.5">
                        {/* Ingredients */}
                        <div>
                          <div className="mb-1.5 flex items-center gap-1.5 text-[12px] font-bold text-[#1E3A5F]">
                            <Scale className="h-3.5 w-3.5 text-[#5C95C9]" />
                            <span>재료 계량</span>
                          </div>
                          <div className="grid grid-cols-1 gap-1.5 rounded-2xl border border-[#E5EFF8] bg-[#F8FBFE] p-2.5">
                            {recipe.ingredients?.map((ing, idx) => (
                              <div
                                key={`${ing.name}-${idx}`}
                                className="flex items-start justify-between gap-2 text-[12.5px]"
                              >
                                <span className="min-w-0 text-[#1E3A5F]">
                                  <strong className="font-semibold">{ing.name}</strong>
                                  {ing.note && (
                                    <span className="ml-1 text-[11px] text-[#6C839E]">
                                      · {ing.note}
                                    </span>
                                  )}
                                </span>
                                <span className="shrink-0 rounded-md bg-white px-1.5 py-0.5 text-[11.5px] font-bold text-[#1E3A5F] border border-[#DCE8F4] tabular-nums">
                                  {ing.amount}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Numbered Steps with 1-tap Timers */}
                        <div>
                          <div className="mb-1.5 flex items-center gap-1.5 text-[12px] font-bold text-[#1E3A5F]">
                            <Flame className="h-3.5 w-3.5 text-[#F58A38]" />
                            <span>조리 순서 (단계별 타이머 연동)</span>
                          </div>
                          <ol className="space-y-2">
                            {recipe.steps?.map((step, idx) => {
                              const stepKey = `step:${recipe.id}:${idx}`
                              const stepChecked = Boolean(checkedSteps?.[stepKey])
                              const stepMinutes = parseStepMinutes(step.time)

                              return (
                                <li
                                  key={idx}
                                  className={`flex items-start gap-2.5 rounded-2xl border p-2.5 transition-colors ${
                                    stepChecked
                                      ? 'border-[#E6EFF7] bg-[#F7FBFF]'
                                      : 'border-[#E2ECF6] bg-white'
                                  }`}
                                >
                                  <button
                                    id={`cook-dish-step-${recipe.id}-${idx}`}
                                    type="button"
                                    aria-label={`${recipe.name} ${idx + 1}단계 완료 체크`}
                                    aria-pressed={stepChecked}
                                    onClick={() => onToggleStep(stepKey)}
                                    className={`tap-scale mt-0.5 flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
                                      stepChecked
                                        ? 'bg-[#1E3A5F] text-white'
                                        : 'bg-[#EAF4FC] text-[#1E3A5F] border border-[#CFE3F5]'
                                    }`}
                                  >
                                    {stepChecked ? (
                                      <Check className="h-3 w-3" strokeWidth={3} />
                                    ) : (
                                      idx + 1
                                    )}
                                  </button>

                                  <div className="min-w-0 flex-1">
                                    <div className="mb-1 flex flex-wrap items-center gap-1.5">
                                      {step.heat && (
                                        <span className="rounded-md bg-[#FFF1E2] px-1.5 py-0.5 text-[10.5px] font-bold text-[#C85C1C]">
                                          {step.heat}
                                        </span>
                                      )}
                                      {stepMinutes ? (
                                        <button
                                          id={`cook-step-timer-${recipe.id}-${idx}`}
                                          type="button"
                                          onClick={() =>
                                            applyPreset(
                                              stepMinutes,
                                              `${recipe.name} · ${step.time}`
                                            )
                                          }
                                          className="tap-scale inline-flex items-center gap-1 rounded-md bg-[#EAF4FC] px-2 py-0.5 text-[10.5px] font-bold text-[#1E3A5F] border border-[#C8DDF2] hover:bg-[#DCEBFA] tabular-nums"
                                        >
                                          <Timer className="h-3 w-3 text-[#F58A38]" />
                                          <span>{step.time} 타이머</span>
                                        </button>
                                      ) : (
                                        step.time && (
                                          <span className="rounded-md bg-[#F2F7FC] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#4A6583]">
                                            {step.time}
                                          </span>
                                        )
                                      )}
                                    </div>
                                    <p
                                      className={`text-[13px] leading-relaxed ${
                                        stepChecked
                                          ? 'text-[#8BA1B7] line-through'
                                          : 'text-[#1E3A5F]'
                                      }`}
                                    >
                                      {step.instruction}
                                    </p>
                                  </div>
                                </li>
                              )
                            })}
                          </ol>
                        </div>

                        {/* Portion + Safety Summary Footer */}
                        <div className="rounded-2xl border border-[#F7D7C2] bg-[#FFF8F2] p-3 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[11.5px] font-bold text-[#9A4A1C]">
                                자인 소분: <span className="font-medium text-[#5B2E16]">{recipe.portions?.jain}</span>
                              </p>
                              {recipe.safetyCheckpoints?.[0] && (
                                <p className="mt-1 flex items-start gap-1 text-[11px] text-[#7C3F1B] leading-snug">
                                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F58A38]" />
                                  <span>{recipe.safetyCheckpoints[0]}</span>
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => onSelectRecipe(recipe)}
                              className="tap-scale inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2 py-1 text-[10.5px] font-bold text-[#1E3A5F] border border-[#E6D4C8]"
                            >
                              <span>상세</span>
                              <ExternalLink className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                )
              })}
            </>
          ) : (
            <>
              {/* Optional Parallel Timeline Reference */}
              <div className="card-surface rounded-2xl p-3.5">
                <p className="text-[11.5px] text-[#4A6583] leading-relaxed">
                  여러 냄비를 동시에 돌릴 때 참고하는 권장 순서입니다. 편하신 대로{' '}
                  <strong className="text-[#1E3A5F]">요리별 레시피</strong> 탭에서 하나씩 보셔도
                  좋아요!
                </p>
                <div className="mt-2.5 flex items-center justify-between text-[12px]">
                  <span className="font-bold text-[#1E3A5F] tabular-nums">
                    참고 타임라인 ({completedTimelineCount} / {timeline.length}단계)
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E3EFFA]">
                  <div
                    className="h-full rounded-full bg-[#1E3A5F] transition-all duration-300"
                    style={{ width: `${timelineProgressPercent}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                {timeline.map((step) => {
                  const checked = Boolean(checkedSteps?.[step.id])
                  return (
                    <div
                      key={step.id}
                      className={`card-surface rounded-2xl p-3.5 transition-all ${
                        checked ? 'opacity-70 bg-[#F7FBFF]' : 'bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          id={`cook-step-check-${step.id}`}
                          type="button"
                          aria-label={`${step.range} 완료 체크`}
                          aria-pressed={checked}
                          onClick={() => onToggleStep(step.id)}
                          className={`tap-scale mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition-colors ${
                            checked
                              ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                              : 'border-[#B8D0E6] bg-white'
                          }`}
                        >
                          {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                        </button>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-md bg-[#1E3A5F] px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
                              {step.range}
                            </span>
                            <span className="rounded-md bg-[#FFF1E2] px-2 py-0.5 text-[11px] font-semibold text-[#C85C1C]">
                              {step.zone}
                            </span>
                          </div>
                          <p
                            className={`mt-2 text-[13.5px] leading-relaxed ${
                              checked ? 'text-[#6C839E] line-through' : 'text-[#1E3A5F] font-medium'
                            }`}
                          >
                            {step.task}
                          </p>
                          {step.timerMinutes > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                applyPreset(
                                  step.timerMinutes,
                                  step.timerLabel || `${step.timerMinutes}분`
                                )
                              }
                              className="tap-scale mt-2.5 inline-flex items-center gap-1.5 rounded-xl bg-[#EAF4FC] px-2.5 py-1.5 text-[11.5px] font-bold text-[#1E3A5F] hover:bg-[#DAEBF9]"
                            >
                              <Timer className="h-3.5 w-3.5 text-[#F58A38]" />
                              <span>{step.timerLabel || `${step.timerMinutes}분 타이머`} 세팅</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
