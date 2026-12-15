"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  appendGoal,
  appendGoalStep,
  removeGoal,
  removeGoalStep,
  setGoalDuration,
  setGoalStepTitle,
  setGoalTitle,
} from "@/lib/store"
import type { Goal } from "@/lib/types"

type SkillPageProps = {
  goals: Goal[]
  onChange: (goals: Goal[]) => void
}

export function SkillPage({ goals, onChange }: SkillPageProps) {
  const [openId, setOpenId] = useState<string | null>(null)
  const pendingFocus = useRef<string | null>(null)

  useEffect(() => {
    const id = pendingFocus.current
    if (!id) return
    pendingFocus.current = null
    document.getElementById(`goal-title-${id}`)?.focus()
  }, [goals])

  function addGoal() {
    const next = appendGoal(goals)
    if (!next.id) return
    pendingFocus.current = next.id
    onChange(next.goals)
    setOpenId(next.id)
  }

  return (
    <section className="mt-4 flex min-h-0 flex-1 flex-col" aria-label="Goals">
      {goals.length === 0 ? (
        <p className="text-lg leading-7 text-[#123e3a]/75">Long-term goals. Open one to list the smaller goals inside it.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              open={openId === goal.id}
              onOpen={() => setOpenId(goal.id)}
              onClose={() => setOpenId((current) => (current === goal.id ? null : current))}
              onTitle={(title) => onChange(setGoalTitle(goals, goal.id, title))}
              onDuration={(duration) => onChange(setGoalDuration(goals, goal.id, duration))}
              onRemove={() => {
                onChange(removeGoal(goals, goal.id))
                setOpenId((current) => (current === goal.id ? null : current))
              }}
              onAddStep={() => onChange(appendGoalStep(goals, goal.id))}
              onStepTitle={(stepId, title) => onChange(setGoalStepTitle(goals, goal.id, stepId, title))}
              onRemoveStep={(stepId) => onChange(removeGoalStep(goals, goal.id, stepId))}
            />
          ))}
        </ul>
      )}
      <Button
        type="button"
        variant="outline"
        className="mt-3 h-12 w-full border-[#123e3a]/20 bg-white/70 text-lg text-[#123e3a]"
        onClick={addGoal}
      >
        Add a goal
      </Button>
    </section>
  )
}

function GoalCard({
  goal,
  open,
  onOpen,
  onClose,
  onTitle,
  onDuration,
  onRemove,
  onAddStep,
  onStepTitle,
  onRemoveStep,
}: {
  goal: Goal
  open: boolean
  onOpen: () => void
  onClose: () => void
  onTitle: (title: string) => void
  onDuration: (duration: string) => void
  onRemove: () => void
  onAddStep: () => void
  onStepTitle: (stepId: string, title: string) => void
  onRemoveStep: (stepId: string) => void
}) {
  const title = goal.title.trim() || "New goal"
  const duration = goal.duration.trim()

  return (
    <li className="rounded-xl border border-[#123e3a]/10 bg-white/45">
      {open ? (
        <div className="px-3 pt-3">
          <div className="flex items-start gap-2">
            <label className="min-w-0 flex-1">
              <span className="text-sm font-medium text-[#123e3a]/65">Goal</span>
              <input
                id={`goal-title-${goal.id}`}
                value={goal.title}
                aria-label="Goal"
                onChange={(event) => onTitle(event.target.value)}
                className="mt-1 h-14 w-full rounded-lg border border-[#123e3a]/15 bg-white/80 px-3 text-xl text-[#123e3a] outline-none"
              />
            </label>
            <button
              type="button"
              className="mt-6 grid size-11 shrink-0 place-items-center rounded-lg text-[#123e3a]"
              aria-expanded
              aria-label={`Close ${title}`}
              onClick={onClose}
            >
              <ChevronDown className="size-5 rotate-180" />
            </button>
          </div>
          <label className="mt-2 block">
            <span className="text-sm font-medium text-[#123e3a]/65">Duration</span>
            <input
              value={goal.duration}
              aria-label="Duration"
              placeholder="2 years"
              onChange={(event) => onDuration(event.target.value)}
              className="mt-1 h-14 w-full rounded-lg border border-[#123e3a]/15 bg-white/80 px-3 text-xl text-[#123e3a] outline-none placeholder:text-[#123e3a]/35"
            />
          </label>
          <div className="mt-3 border-t border-[#123e3a]/10 pt-3">
            <p className="text-sm font-medium text-[#123e3a]/65">Smaller goals</p>
            {goal.steps.length > 0 ? (
              <ul className="mt-2 flex flex-col gap-2">
                {goal.steps.map((step, index) => (
                  <li key={step.id} className="flex items-center gap-2">
                    <input
                      value={step.title}
                      aria-label={`Smaller goal ${index + 1}`}
                      onChange={(event) => onStepTitle(step.id, event.target.value)}
                      className="h-14 min-w-0 flex-1 rounded-lg border border-[#123e3a]/15 bg-white/80 px-3 text-xl text-[#123e3a] outline-none"
                    />
                    <button
                      type="button"
                      className="h-14 shrink-0 px-2 text-lg text-[#123e3a]/70"
                      aria-label={`Remove smaller goal ${index + 1}`}
                      onClick={() => onRemoveStep(step.id)}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-lg leading-7 text-[#123e3a]/70">No smaller goals yet.</p>
            )}
            <Button
              type="button"
              variant="outline"
              className="mt-2 h-12 w-full border-[#123e3a]/20 bg-white/70 text-lg text-[#123e3a]"
              onClick={onAddStep}
            >
              Add a smaller goal
            </Button>
          </div>
          <button type="button" className="mt-2 mb-2 h-12 text-lg text-[#123e3a]/70" onClick={onRemove}>
            Remove this goal
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="flex w-full items-center gap-3 px-3 py-3 text-left"
          aria-expanded={false}
          aria-label={`Open ${title}`}
          onClick={onOpen}
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xl font-medium text-[#123e3a]">{title}</span>
            <span className="mt-0.5 block truncate text-lg text-[#123e3a]/65">{duration || "Add a duration"}</span>
          </span>
          <ChevronDown className="size-5 shrink-0 text-[#123e3a]" />
        </button>
      )}
    </li>
  )
}
