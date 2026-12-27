import {
  BellRing,
  Check,
  Clock,
  Flame,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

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

const DEFAULT_PRESETS = [2, 3, 4, 5, 20]

export default function CookingGuideModal({
  session,
  recipeMap,
  checkedSteps,
  onToggleStep,
  onResetSteps,
  onSelectRecipe,
  onClose,
}) {
  const [selectedMinutes, setSelectedMinutes] = useState(4)
  const [secondsLeft, setSecondsLeft] = useState(4 * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [activeTimerLabel, setActiveTimerLabel] = useState('감자 찜기 4분')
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

  const timeline = session.timeline ?? []
  const completedCount = timeline.filter((step) => checkedSteps?.[step.id]).length
  const progressPercent =
    timeline.length > 0 ? Math.round((completedCount / timeline.length) * 100) : 0
  const linkedRecipes = (session.recipeIds ?? []).map((id) => recipeMap[id]).filter(Boolean)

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
                병렬 조리 가이드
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

        {/* Built-in Countdown Timer (sticky inside modal) */}
        <div className="bg-white px-4 py-3 border-b border-[#D7E7F5] shadow-[0_6px_16px_-10px_rgba(30,58,95,0.16)]">
          <div
            className={`rounded-2xl p-3.5 transition-colors ${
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
                    <BellRing className="h-3.5 w-3.5 animate-bounce" />
                  ) : (
                    <Timer className="h-3.5 w-3.5" />
                  )}
                  <span className="truncate">
                    {isFinished ? '타이머 완료! 확인해 주세요' : activeTimerLabel}
                  </span>
                </div>
                <div
                  id="cooking-timer-display"
                  className={`mt-0.5 text-[34px] font-extrabold leading-none tracking-tight tabular-nums ${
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
                  className={`tap-scale flex h-9 w-9 items-center justify-center rounded-xl border ${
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
                  className={`tap-scale flex h-9 w-9 items-center justify-center rounded-xl border ${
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
                  className={`tap-scale flex h-9 items-center gap-1 rounded-xl px-3 text-[12.5px] font-bold shadow-sm ${
                    isRunning
                      ? 'bg-[#F58A38] text-white'
                      : 'bg-[#1E3A5F] text-white'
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
                  className={`tap-scale flex h-9 w-9 items-center justify-center rounded-xl border ${
                    isRunning
                      ? 'border-white/25 bg-white/10 text-white'
                      : 'border-[#CFE3F5] bg-white text-[#4A6583]'
                  }`}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {DEFAULT_PRESETS.map((mins) => (
                <button
                  key={mins}
                  id={`timer-preset-${mins}`}
                  type="button"
                  onClick={() => applyPreset(mins, `${mins}분 타이머`)}
                  className={`tap-scale shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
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
        </div>

        {/* Scrollable timeline body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {/* Equipment & Progress */}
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
            <div className="mt-3 flex items-center justify-between text-[12px]">
              <span className="font-bold text-[#1E3A5F]">
                진행 현황 ({completedCount} / {timeline.length}단계)
              </span>
              {completedCount > 0 && (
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
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Parallel Timeline Steps */}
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
                            applyPreset(step.timerMinutes, step.timerLabel || `${step.timerMinutes}분`)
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

          {/* Linked recipes quick jump */}
          {linkedRecipes.length > 0 && (
            <div className="card-surface rounded-2xl p-3.5">
              <p className="text-[12px] font-bold text-[#1E3A5F] mb-2">함께 보는 메뉴 레시피</p>
              <div className="flex flex-wrap gap-1.5">
                {linkedRecipes.map((recipe) => (
                  <button
                    key={recipe.id}
                    type="button"
                    onClick={() => onSelectRecipe(recipe)}
                    className="tap-scale inline-flex items-center gap-1 rounded-xl border border-[#CFE3F5] bg-[#F5FAFF] px-2.5 py-1.5 text-[12px] font-semibold text-[#1E3A5F]"
                  >
                    <span>{recipe.emoji}</span>
                    <span>{recipe.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
