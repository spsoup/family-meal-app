export const CATEGORY_STYLES = {
  '아침 죽': {
    bg: 'bg-[#FFF5DC]',
    softBg: 'bg-[#FFFBF0]',
    text: 'text-[#9A5B00]',
    badge: 'bg-[#FFE7B3] text-[#7A4700]',
    border: 'border-[#F8DFAB]',
    accent: '#F59E0B',
  },
  '덮밥·카레': {
    bg: 'bg-[#FFF0E6]',
    softBg: 'bg-[#FFF9F5]',
    text: 'text-[#B24F1E]',
    badge: 'bg-[#FFDCC5] text-[#8E3C12]',
    border: 'border-[#F7CFB4]',
    accent: '#F58A38',
  },
  '국·탕': {
    bg: 'bg-[#E9F3FF]',
    softBg: 'bg-[#F5FAFF]',
    text: 'text-[#1E4B85]',
    badge: 'bg-[#CFE3FF] text-[#163B6B]',
    border: 'border-[#C6DCFA]',
    accent: '#3B82F6',
  },
  '집어먹는 반찬': {
    bg: 'bg-[#E8F7F0]',
    softBg: 'bg-[#F4FBF8]',
    text: 'text-[#1D6B4F]',
    badge: 'bg-[#C8EEDB] text-[#14513B]',
    border: 'border-[#BEE6D2]',
    accent: '#10B981',
  },
}

export function getCategoryStyle(category) {
  return (
    CATEGORY_STYLES[category] ?? {
      bg: 'bg-[#EDF3F9]',
      softBg: 'bg-[#F6F9FC]',
      text: 'text-[#1E3A5F]',
      badge: 'bg-[#DCE8F4] text-[#1E3A5F]',
      border: 'border-[#D4E2F0]',
      accent: '#1E3A5F',
    }
  )
}

export const RECIPE_FILTER_CATEGORIES = [
  '전체',
  '이번 식단',
  '아침 죽',
  '덮밥·카레',
  '국·탕',
  '집어먹는 반찬',
]

export const DAY_OF_WEEK_STYLE = {
  토: 'bg-[#E8ECFF] text-[#36498F]',
  일: 'bg-[#FFEBE8] text-[#B83B2A]',
  default: 'bg-[#E4F1FC] text-[#1E3A5F]',
}

export function getDayBadgeStyle(dayOfWeek) {
  return DAY_OF_WEEK_STYLE[dayOfWeek] ?? DAY_OF_WEEK_STYLE.default
}
