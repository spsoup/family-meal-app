/**
 * Parse YYYY-MM-DD in local calendar time (avoids UTC offset shift).
 */
export function parseLocalDate(dateString) {
  if (!dateString) return null
  const [year, month, day] = dateString.split('-').map(Number)
  if (!year || !month || !day) return null
  return new Date(year, month - 1, day)
}

/**
 * Calculate D-day badge text and urgency relative to today's local date.
 */
export function getDDayInfo(dateString) {
  const target = parseLocalDate(dateString)
  if (!target) return { badge: '일정', urgent: false, diffDays: null }

  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return { badge: 'D-Day', urgent: true, diffDays }
  if (diffDays === 1) return { badge: 'D-1', urgent: true, diffDays }
  if (diffDays > 1) return { badge: `D-${diffDays}`, urgent: diffDays <= 3, diffDays }
  return { badge: `D+${Math.abs(diffDays)}`, urgent: false, diffDays }
}

/**
 * Sort weeks newest first by startDate so newly appended weeks auto-select by default.
 */
export function sortWeeksNewestFirst(weeks) {
  return [...weeks].sort((a, b) => {
    const aTime = parseLocalDate(a.startDate)?.getTime() ?? 0
    const bTime = parseLocalDate(b.startDate)?.getTime() ?? 0
    return bTime - aTime
  })
}

/**
 * Gather all recipe IDs referenced by a week (featured, daily meals, cooking sessions).
 */
export function getWeekRecipeIds(week) {
  const ids = new Set()
  if (!week) return ids

  for (const id of week.featuredRecipeIds ?? []) ids.add(id)
  for (const day of week.days ?? []) {
    for (const id of day.breakfastRecipeIds ?? []) ids.add(id)
    for (const id of day.dinnerRecipeIds ?? []) ids.add(id)
  }
  for (const session of week.cookingSessions ?? []) {
    for (const id of session.recipeIds ?? []) ids.add(id)
  }
  return ids
}

/**
 * Count total items and checked items for a shopping list.
 */
export function getShoppingProgress(shoppingList, checkedMap) {
  if (!shoppingList) return { total: 0, checked: 0, percent: 0 }
  let total = 0
  let checked = 0
  for (const category of shoppingList.categories ?? []) {
    for (const item of category.items ?? []) {
      total += 1
      if (checkedMap?.[item.id]) checked += 1
    }
  }
  const percent = total > 0 ? Math.round((checked / total) * 100) : 0
  return { total, checked, percent }
}

/**
 * Copy text to clipboard with execCommand fallback for non-HTTPS local preview / mobile webviews.
 */
export async function copyTextSafely(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Fallback below
    }
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.left = '-9999px'
    textarea.style.top = '0'
    document.body.appendChild(textarea)
    textarea.focus()
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}
