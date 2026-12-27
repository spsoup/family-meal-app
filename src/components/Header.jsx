import { Calendar, Check, ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

export default function Header({ weeks, selectedWeek, onSelectWeek }) {
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="relative z-30 overflow-visible px-4 pt-4 pb-3">
      <div className="relative rounded-[26px] bg-gradient-to-br from-[#FFF9EE] via-[#FFFFFF] to-[#E2F1FD] px-5 pt-5 pb-4 shadow-[0_10px_28px_-10px_rgba(30,58,95,0.14)] border border-white/90">
        {/* Clipped decorative illustration backdrop so dropdown menu can overflow freely */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[26px]">
        <svg
          aria-hidden="true"
          viewBox="0 0 220 130"
          className="absolute -top-1 -right-3 h-[106px] w-[176px] opacity-90"
        >
          {/* Soft sun glow */}
          <circle cx="176" cy="34" r="32" fill="#FFE8A3" opacity="0.55" />
          <circle cx="176" cy="34" r="18" fill="#FFD166" />
          {/* Gentle cloud */}
          <path
            d="M28 40c0-7 6-13 13-13 2 0 4 .5 6 1.5C50 22 57 18 65 18c10 0 19 8 20 18h2c6 0 11 5 11 11s-5 11-11 11H40c-7 0-12-5-12-12z"
            fill="#FFFFFF"
            opacity="0.72"
          />
          {/* Small floating heart/sparkle dots */}
          <circle cx="126" cy="30" r="3" fill="#F58A38" opacity="0.55" />
          <circle cx="110" cy="48" r="2.2" fill="#70A7D8" opacity="0.55" />
          <circle cx="199" cy="68" r="2.5" fill="#F58A38" opacity="0.45" />
          {/* Steam lines */}
          <path
            d="M141 64c0-4 3-6 3-10M152 60c0-4 3-6 3-10M163 64c0-4 3-6 3-10"
            stroke="#F58A38"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
            opacity="0.8"
          />
          {/* Cozy cooking pot */}
          <rect x="116" y="75" width="72" height="6" rx="3" fill="#1E3A5F" />
          <path
            d="M123 81h58v16c0 13-10.5 23.5-23.5 23.5h-11C133.5 120.5 123 110 123 97V81z"
            fill="#1E3A5F"
          />
          {/* Pot lid dome */}
          <path
            d="M127 75c2-10 12-16 25-16s23 6 25 16h-50z"
            fill="#5C95C9"
          />
          <circle cx="152" cy="56" r="4.5" fill="#F58A38" />
          {/* Smiling warm cheeks on pot */}
          <circle cx="143" cy="96" r="2.1" fill="#FFFFFF" opacity="0.9" />
          <circle cx="161" cy="96" r="2.1" fill="#FFFFFF" opacity="0.9" />
          <circle cx="137" cy="100" r="3" fill="#FF9F7A" opacity="0.65" />
          <circle cx="167" cy="100" r="3" fill="#FF9F7A" opacity="0.65" />
          <path
            d="M147 101c2.5 2.5 7.5 2.5 10 0"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Little wooden ladle */}
          <path
            d="M180 79l18-17"
            stroke="#D98B48"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* Base shadow */}
          <ellipse cx="152" cy="122" rx="34" ry="4" fill="#9BC3E6" opacity="0.45" />
        </svg>
        </div>

        <div className="relative z-10 pr-16">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF1E2] px-2.5 py-0.5 text-[11px] font-semibold text-[#C85C1C] mb-1.5">
            <span>25개월 자인 맞춤 집밥</span>
          </div>
          <h1 className="font-display text-[20px] font-bold tracking-tight text-[#1E3A5F] leading-snug whitespace-nowrap">
            우리 가족 식단&amp;레시피
          </h1>
          <p className="mt-1 text-[11.5px] font-medium text-[#4A6583] leading-snug whitespace-nowrap">
            자인이와 함께하는 건강하고 맛있는 집밥 :)
          </p>
        </div>

        {/* Week Selector Trigger */}
        <div className="relative z-20 mt-4 flex items-center gap-2" ref={dropdownRef}>
          <button
            id="week-selector-btn"
            type="button"
            aria-haspopup="listbox"
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
            className="tap-scale flex w-full items-center justify-between gap-2 rounded-2xl border border-[#CFE3F5] bg-white/95 px-3.5 py-2.5 text-left shadow-sm hover:border-[#9BC3E6]"
          >
            <span className="flex min-w-0 items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#EAF4FC] text-[#1E3A5F]">
                <Calendar className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-[10px] font-semibold tracking-wide text-[#6C839E]">
                  주차 선택
                </span>
                <span className="block truncate text-[13.5px] font-bold text-[#1E3A5F]">
                  {selectedWeek?.label}
                </span>
              </span>
            </span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-[#4A6583] transition-transform duration-200 ${
                open ? 'rotate-180' : ''
              }`}
            />
          </button>

          {open && (
            <div
              role="listbox"
              aria-label="식단 주차 목록"
              className="animate-fade-in absolute top-full left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border border-[#CFE3F5] bg-white shadow-[0_16px_36px_-10px_rgba(30,58,95,0.22)]"
            >
              <div className="max-h-64 overflow-y-auto py-1.5">
                {weeks.map((week) => {
                  const isActive = week.id === selectedWeek?.id
                  return (
                    <button
                      key={week.id}
                      id={`week-option-${week.id}`}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onClick={() => {
                        onSelectWeek(week.id)
                        setOpen(false)
                      }}
                      className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors ${
                        isActive ? 'bg-[#EAF4FC]' : 'hover:bg-[#F5FAFF]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[13.5px] font-bold text-[#1E3A5F]">
                            {week.label}
                          </span>
                          <span className="rounded-md bg-[#F0F5FA] px-1.5 py-0.5 text-[10px] font-medium text-[#4A6583]">
                            {week.id}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-[11.5px] text-[#6C839E]">
                          {week.period} · {week.cookSummary}
                        </p>
                      </div>
                      {isActive && (
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1E3A5F] text-white">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
