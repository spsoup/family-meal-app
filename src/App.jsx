import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import BottomNav from './components/BottomNav'
import CookingGuideModal from './components/CookingGuideModal'
import DayDetailModal from './components/DayDetailModal'
import Header from './components/Header'
import HomeTab from './components/HomeTab'
import MealPlanTab from './components/MealPlanTab'
import RecipeDetailModal from './components/RecipeDetailModal'
import RecipesTab from './components/RecipesTab'
import ShoppingTab from './components/ShoppingTab'
import TipsTab from './components/TipsTab'
import Toast from './components/Toast'
import recipesData from './data/recipes.json'
import tipsData from './data/tips.json'
import weeksData from './data/weeks.json'
import { useLocalStorage } from './hooks/useLocalStorage'
import { getShoppingProgress, getWeekRecipeIds, sortWeeksNewestFirst } from './utils/dateUtils'

const EMPTY_OBJ = {}

export default function App() {
  const sortedWeeks = useMemo(() => sortWeeksNewestFirst(weeksData), [])
  const recipeMap = useMemo(
    () => Object.fromEntries(recipesData.map((r) => [r.id, r])),
    []
  )

  const [selectedWeekId, setSelectedWeekId] = useState(sortedWeeks[0]?.id ?? '')
  const [activeTab, setActiveTab] = useState('home')

  // Persisted client-side states (100% separated from static JSON files)
  const [freezerByWeek, setFreezerByWeek] = useLocalStorage('fm-freezer-v1', EMPTY_OBJ)
  const [cookingChecks, setCookingChecks] = useLocalStorage('fm-cooking-checks-v1', EMPTY_OBJ)
  const [shoppingChecks, setShoppingChecks] = useLocalStorage('fm-shopping-checks-v1', EMPTY_OBJ)
  const [daycareNotesByWeek, setDaycareNotesByWeek] = useLocalStorage('fm-daycare-notes-v1', EMPTY_OBJ)

  // Modals & toast
  const [activeDayModal, setActiveDayModal] = useState(null)
  const [activeCookingSession, setActiveCookingSession] = useState(null)
  const [activeRecipeModal, setActiveRecipeModal] = useState(null)
  const [toast, setToast] = useState(null)
  const toastTimerRef = useRef(null)

  const selectedWeek = useMemo(
    () => sortedWeeks.find((w) => w.id === selectedWeekId) ?? sortedWeeks[0],
    [sortedWeeks, selectedWeekId]
  )

  const weekRecipeIds = useMemo(() => getWeekRecipeIds(selectedWeek), [selectedWeek])

  const showToast = useCallback((message, tone = 'success') => {
    setToast({ message, tone })
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setToast(null), 2400)
  }, [])

  // Close topmost modal on Escape and lock background scrolling
  const hasModal = Boolean(activeRecipeModal || activeCookingSession || activeDayModal)
  useEffect(() => {
    if (!hasModal) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return
      if (activeRecipeModal) setActiveRecipeModal(null)
      else if (activeCookingSession) setActiveCookingSession(null)
      else if (activeDayModal) setActiveDayModal(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [hasModal, activeRecipeModal, activeCookingSession, activeDayModal])

  // Freezer helpers
  const defaultFreezer = selectedWeek?.initialFreezer ?? {
    porridge: 0,
    porridgeTarget: 4,
    dinnerStock: 0,
    dinnerStockTarget: 4,
  }
  const currentFreezer = freezerByWeek[selectedWeek?.id] ?? {
    porridge: defaultFreezer.porridge,
    dinnerStock: defaultFreezer.dinnerStock,
  }

  const handleAdjustFreezer = useCallback(
    (field, delta) => {
      if (!selectedWeek) return
      setFreezerByWeek((prev) => {
        const base = prev[selectedWeek.id] ?? {
          porridge: selectedWeek.initialFreezer?.porridge ?? 0,
          dinnerStock: selectedWeek.initialFreezer?.dinnerStock ?? 0,
        }
        const nextVal = Math.max(0, Math.min(20, (base[field] ?? 0) + delta))
        return {
          ...prev,
          [selectedWeek.id]: {
            ...base,
            [field]: nextVal,
          },
        }
      })
    },
    [selectedWeek, setFreezerByWeek]
  )

  const handleResetFreezer = useCallback(() => {
    if (!selectedWeek) return
    setFreezerByWeek((prev) => {
      const next = { ...prev }
      delete next[selectedWeek.id]
      return next
    })
    showToast('냉동실 재고를 기본값으로 복원했어요.', 'info')
  }, [selectedWeek, setFreezerByWeek, showToast])

  // Cooking timeline checks
  const handleToggleCookingStep = useCallback(
    (sessionId, stepId) => {
      if (!selectedWeek) return
      const key = `${selectedWeek.id}:${sessionId}`
      setCookingChecks((prev) => ({
        ...prev,
        [key]: {
          ...(prev[key] ?? {}),
          [stepId]: !prev[key]?.[stepId],
        },
      }))
    },
    [selectedWeek, setCookingChecks]
  )

  const handleResetCookingSteps = useCallback(
    (sessionId) => {
      if (!selectedWeek) return
      const key = `${selectedWeek.id}:${sessionId}`
      setCookingChecks((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
      showToast('조리 체크리스트를 초기화했어요.', 'info')
    },
    [selectedWeek, setCookingChecks, showToast]
  )

  // Shopping checks
  const handleToggleShoppingItem = useCallback(
    (listKey, itemId) => {
      setShoppingChecks((prev) => ({
        ...prev,
        [listKey]: {
          ...(prev[listKey] ?? {}),
          [itemId]: !prev[listKey]?.[itemId],
        },
      }))
    },
    [setShoppingChecks]
  )

  const handleResetShoppingList = useCallback(
    (listKey) => {
      setShoppingChecks((prev) => {
        const next = { ...prev }
        delete next[listKey]
        return next
      })
      showToast('장보기 체크리스트를 초기화했어요.', 'info')
    },
    [setShoppingChecks, showToast]
  )

  // Daycare lunch memo
  const handleSaveDaycareNote = useCallback(
    (date, text) => {
      if (!selectedWeek) return
      setDaycareNotesByWeek((prev) => ({
        ...prev,
        [selectedWeek.id]: {
          ...(prev[selectedWeek.id] ?? {}),
          [date]: text,
        },
      }))
      showToast(text ? '어린이집 점심 메모를 저장했어요.' : '어린이집 점심 메모를 비웠어요.')
    },
    [selectedWeek, setDaycareNotesByWeek, showToast]
  )

  // Unchecked count badge on bottom nav (across all lists in selected week)
  const uncheckedShoppingCount = useMemo(() => {
    if (!selectedWeek) return 0
    return (selectedWeek.shoppingLists ?? []).reduce((sum, list) => {
      const progress = getShoppingProgress(
        list,
        shoppingChecks[`${selectedWeek.id}:${list.id}`] ?? {}
      )
      return sum + (progress.total - progress.checked)
    }, 0)
  }, [selectedWeek, shoppingChecks])

  const handleSelectWeek = (weekId) => {
    setSelectedWeekId(weekId)
    const target = sortedWeeks.find((w) => w.id === weekId)
    if (target) showToast(`${target.label} 데이터로 전환했어요.`, 'info')
  }

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const activeRecipeIsCurrentWeek = activeRecipeModal
    ? weekRecipeIds.has(activeRecipeModal.id)
    : false
  const activeRecipeStatusLabel = activeRecipeModal
    ? activeRecipeIsCurrentWeek
      ? selectedWeek?.recipeBadges?.[activeRecipeModal.id] || '이번 식단'
      : '다음 식단 후보'
    : ''

  if (!selectedWeek) return null

  return (
    <div className="min-h-dvh w-full">
      {/* Centered Mobile App Frame */}
      <div className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col bg-[#EAF4FC] shadow-[0_0_50px_rgba(30,58,95,0.12)]">
        <Header
          weeks={sortedWeeks}
          selectedWeek={selectedWeek}
          onSelectWeek={handleSelectWeek}
        />

        <main className="flex-1 pb-24 pt-1">
          {activeTab === 'home' && (
            <HomeTab
              week={selectedWeek}
              recipes={recipesData}
              recipeMap={recipeMap}
              freezerState={currentFreezer}
              onAdjustFreezer={handleAdjustFreezer}
              onResetFreezer={handleResetFreezer}
              cookingChecks={cookingChecks}
              shoppingChecks={shoppingChecks}
              onOpenDayModal={setActiveDayModal}
              onOpenCookingModal={setActiveCookingSession}
              onSelectRecipe={setActiveRecipeModal}
              onGoToShopping={() => handleTabChange('shopping')}
              onGoToMealPlan={() => handleTabChange('mealplan')}
            />
          )}

          {activeTab === 'mealplan' && (
            <MealPlanTab
              week={selectedWeek}
              recipeMap={recipeMap}
              daycareNotes={daycareNotesByWeek[selectedWeek.id] ?? EMPTY_OBJ}
              onSaveDaycareNote={handleSaveDaycareNote}
              onSelectRecipe={setActiveRecipeModal}
            />
          )}

          {activeTab === 'recipes' && (
            <RecipesTab
              recipes={recipesData}
              weekRecipeIds={weekRecipeIds}
              weekRecipeBadges={selectedWeek.recipeBadges}
              onSelectRecipe={setActiveRecipeModal}
            />
          )}

          {activeTab === 'shopping' && (
            <ShoppingTab
              week={selectedWeek}
              shoppingChecks={shoppingChecks}
              onToggleItem={handleToggleShoppingItem}
              onResetList={handleResetShoppingList}
              onShowToast={showToast}
            />
          )}

          {activeTab === 'tips' && <TipsTab tips={tipsData} />}
        </main>

        <BottomNav
          activeTab={activeTab}
          onChangeTab={handleTabChange}
          uncheckedShoppingCount={uncheckedShoppingCount}
        />

        {/* Modals */}
        <DayDetailModal
          day={activeDayModal}
          daycareNote={
            activeDayModal
              ? daycareNotesByWeek[selectedWeek.id]?.[activeDayModal.date]
              : undefined
          }
          recipeMap={recipeMap}
          onClose={() => setActiveDayModal(null)}
          onSelectRecipe={(recipe) => setActiveRecipeModal(recipe)}
        />

        <CookingGuideModal
          session={activeCookingSession}
          recipeMap={recipeMap}
          checkedSteps={
            activeCookingSession
              ? cookingChecks[`${selectedWeek.id}:${activeCookingSession.id}`] ?? EMPTY_OBJ
              : EMPTY_OBJ
          }
          onToggleStep={(stepId) =>
            activeCookingSession && handleToggleCookingStep(activeCookingSession.id, stepId)
          }
          onResetSteps={() =>
            activeCookingSession && handleResetCookingSteps(activeCookingSession.id)
          }
          onSelectRecipe={(recipe) => setActiveRecipeModal(recipe)}
          onClose={() => setActiveCookingSession(null)}
        />

        <RecipeDetailModal
          recipe={activeRecipeModal}
          statusLabel={activeRecipeStatusLabel}
          isInCurrentWeek={activeRecipeIsCurrentWeek}
          onClose={() => setActiveRecipeModal(null)}
        />

        <Toast toast={toast} />
      </div>
    </div>
  )
}
