import { BookOpen, CalendarDays, Home, ShieldCheck, ShoppingBasket } from 'lucide-react'

const TABS = [
  { key: 'home', label: '홈', Icon: Home },
  { key: 'mealplan', label: '식단표', Icon: CalendarDays },
  { key: 'recipes', label: '레시피', Icon: BookOpen },
  { key: 'shopping', label: '장보기', Icon: ShoppingBasket },
  { key: 'tips', label: '보관팁', Icon: ShieldCheck },
]

export default function BottomNav({ activeTab, onChangeTab, uncheckedShoppingCount }) {
  return (
    <nav
      aria-label="하단 메뉴"
      className="nav-surface safe-bottom fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-[#D7E7F5] bg-white/95 backdrop-blur-md"
    >
      <div className="grid grid-cols-5 px-2 pt-1.5 pb-1">
        {TABS.map(({ key, label, Icon }) => {
          const isActive = activeTab === key
          const showBadge = key === 'shopping' && uncheckedShoppingCount > 0
          return (
            <button
              key={key}
              id={`nav-tab-${key}`}
              type="button"
              onClick={() => onChangeTab(key)}
              aria-current={isActive ? 'page' : undefined}
              className="tap-scale group flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 outline-none focus-visible:ring-2 focus-visible:ring-[#5C95C9]"
            >
              <span
                className={`relative flex h-8 w-12 items-center justify-center rounded-full transition-colors ${
                  isActive
                    ? 'bg-[#EAF4FC] text-[#1E3A5F]'
                    : 'text-[#6C839E] group-hover:bg-[#F3F8FD] group-hover:text-[#1E3A5F]'
                }`}
              >
                <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.4 : 2} />
                {showBadge && (
                  <span className="absolute -top-0.5 right-1 min-w-[16px] rounded-full bg-[#F58A38] px-1 text-center text-[9.5px] font-bold leading-[16px] text-white shadow-sm">
                    {uncheckedShoppingCount > 99 ? '99+' : uncheckedShoppingCount}
                  </span>
                )}
              </span>
              <span
                className={`text-[11px] leading-tight ${
                  isActive ? 'font-bold text-[#1E3A5F]' : 'font-medium text-[#6C839E]'
                }`}
              >
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
