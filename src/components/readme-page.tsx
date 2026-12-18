"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"

const QUESTIONS = [
  ["I AM GRATITUDE. 我是感恩。"],
  ["I AM COURAGE. 我是勇氣。"],
  ["I AM PEACE. 我是平靜。"],
  ["I AM POWER. 我是力量。"],
  ["I AM WHOLENESS. 我是圓滿。"],
  ["I AM LOVE. 我是愛。"],
  ["I AM RADIANCE. 我是光。"],
  ["I AM FLOW. 我是自在。"],
  ["I AM ABUNDANCE. 我是富足。"],
]

const LINES = QUESTIONS.map((lines) => lines.map((text) => [...text]))
const TOTAL = LINES.reduce((sum, lines) => sum + lines.reduce((count, chars) => count + chars.length, 0), 0)
const CHARS_PER_SECOND = 58 / 13
const LINE_STYLE = { lineHeight: 1.22 }
const LOTUS_HOLD_MS = 6400

export function ReadmePage() {
  const [cursor, setCursor] = useState(0)
  const [motionOk, setMotionOk] = useState(true)
  const sheetRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce) {
      setMotionOk(false)
      setCursor(TOTAL)
      return
    }
    let start = performance.now()
    let frame = 0
    let holding = false
    let holdUntil = 0
    const tick = (now: number) => {
      if (holding) {
        if (now >= holdUntil) {
          holding = false
          start = now
          setCursor(0)
        }
      } else {
        const next = ((now - start) / 1000) * CHARS_PER_SECOND
        if (next >= TOTAL) {
          setCursor(TOTAL)
          holding = true
          holdUntil = now + LOTUS_HOLD_MS
        } else {
          setCursor(next)
        }
      }
      frame = window.requestAnimationFrame(tick)
    }
    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [])

  let read = Math.floor(cursor)
  const groups = LINES.map((lines) => {
    const rendered = lines
      .map((chars) => {
        const shown = Math.max(0, Math.min(chars.length, read))
        read -= chars.length
        return { chars, shown }
      })
      .filter((line) => line.shown > 0)
    return rendered
  }).filter((group) => group.length > 0)

  const finished = cursor >= TOTAL
  const visible = groups.reduce((count, group) => count + group.reduce((sum, line) => sum + line.shown, 0), 0)

  useLayoutEffect(() => {
    const sheet = sheetRef.current
    if (!sheet) return
    const fit = () => {
      sheet.style.removeProperty("--iam-fit")
      const available = sheet.clientWidth
      const lines = sheet.querySelectorAll("p")
      let widest = 0
      lines.forEach((line) => {
        widest = Math.max(widest, line.scrollWidth)
      })
      if (widest <= available || available <= 0 || lines.length === 0) return
      const current = parseFloat(getComputedStyle(lines[0]).fontSize)
      if (!Number.isFinite(current) || current <= 0) return
      const next = current * ((available - 2) / widest)
      sheet.style.setProperty("--iam-fit", `${next}px`)
    }
    fit()
    window.addEventListener("resize", fit)
    return () => window.removeEventListener("resize", fit)
  }, [visible])

  return (
    <article className="relative flex h-full min-h-full flex-col justify-end bg-[#F5F2E8] px-4 pb-6 pt-8" aria-label="I AM...">
      <div ref={sheetRef} className="iam-sheet w-full">
        {finished && (
          <div
            className="pointer-events-none absolute left-1/2 z-10"
            style={{
              top: "calc(40px - max(0.75rem, env(safe-area-inset-top)))",
              transform: "translateX(calc(-50% - 24px))",
            }}
          >
            <Lotus motion={motionOk} />
          </div>
        )}
        <ul className="flex w-full list-none flex-col-reverse items-center gap-3">
          {groups.map((group) => (
            <li key={group[0].chars.join("")} className="w-full text-center">
              {group.map((line) => (
                <p key={line.chars.join("")} className="font-lishu whitespace-nowrap" style={LINE_STYLE}>
                  <GuidedLine chars={line.chars} shown={line.shown} />
                </p>
              ))}
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}

function Lotus({ motion }: { motion: boolean }) {
  return (
    <div className="h-[168px] w-[300px]" data-lotus aria-hidden>
      <style>{`
        @keyframes lotus-bloom {
          0% {
            transform: scale(0.22, 0.4) rotate(-8deg);
            clip-path: ellipse(8% 14% at 58% 32%);
            opacity: 0.55;
          }
          20% { opacity: 1; }
          100% {
            transform: scale(1, 1) rotate(0deg);
            clip-path: ellipse(38% 30% at 58% 36%);
            opacity: 1;
          }
        }
      `}</style>
      <img
        src="/lotus.png"
        alt=""
        className="h-full w-full object-cover"
        style={{
          transformOrigin: "58% 48%",
          animation: motion ? "lotus-bloom 5.4s cubic-bezier(.22,.65,.24,1) both" : "none",
        }}
      />
    </div>
  )
}

function GuidedLine({ chars, shown }: { chars: string[]; shown: number }) {
  return (
    <span className="block">
      {chars.map((char, index) => (
        <span key={`${char}-${index}`} className={index < shown ? "text-[#0D0D0D]" : "text-[#0D0D0D]/28"}>
          {char}
        </span>
      ))}
    </span>
  )
}
