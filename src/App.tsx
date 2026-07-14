import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import type { Task } from './types'

const STORAGE_KEY = 'tasks'

const colorOf = (t: Task) => {
  if (!t.dueDate) return 'bg-slate-700'
  const days = daysUntilDue(t.dueDate)
  if (days < 1) return 'bg-red-600'
  if (days < 3) return 'bg-amber-600'
  return 'bg-slate-700'
}

function daysUntilDue(dueDate: string): number {
  const [year, month, day] = dueDate.split('-').map(Number)
  const due = new Date(year, month - 1, day)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return (due.getTime() - today.getTime()) / 86400000
}

function formatDueDate(dueDate: string): string {
  const [year, month, day] = dueDate.split('-')
  return `${year}/${month}/${day}`
}

function parseDueDateInput(input: string): string | undefined {
  const trimmed = input.trim()
  if (!trimmed) return undefined

  const match = trimmed.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/)
  if (!match) return undefined

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return undefined
  }

  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function formatDueDateInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8)
  if (digits.length <= 4) return digits
  if (digits.length <= 6) return `${digits.slice(0, 4)}/${digits.slice(4)}`
  return `${digits.slice(0, 4)}/${digits.slice(4, 6)}/${digits.slice(6)}`
}

function randomWidth(): number {
  return Math.floor(Math.random() * 31) + 20
}

function loadTasks(): Task[] {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) return []

  try {
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is Task =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.width === 'number' &&
        typeof item.createdAt === 'number' &&
        (item.dueDate === undefined || typeof item.dueDate === 'string'),
    )
  } catch {
    return []
  }
}

const PARTICLE_COLORS = [
  '#a1a1aa',
  '#d4d4d8',
  '#71717a',
  '#e4e4e7',
  '#52525b',
]

function Celebration() {
  const particles = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${8 + Math.random() * 84}%`,
        delay: `${Math.random() * 0.4}s`,
        size: 4 + Math.random() * 5,
        color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
      })),
    [],
  )

  return (
    <div className="relative flex min-h-32 flex-col items-center justify-center py-10">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {particles.map((particle) => (
          <span
            key={particle.id}
            className="celebrate-particle"
            style={{
              left: particle.left,
              bottom: '20%',
              width: particle.size,
              height: particle.size,
              backgroundColor: particle.color,
              animationDelay: particle.delay,
            }}
          />
        ))}
      </div>
      <p className="celebrate-pop celebrate-glow text-4xl font-light tracking-wide text-zinc-100">
        おめでとう！
      </p>
      <p className="celebrate-pop mt-3 text-sm text-zinc-500 [animation-delay:0.2s]">
        山がなくなりました
      </p>
    </div>
  )
}

function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [title, setTitle] = useState('')
  const [dueDateInput, setDueDateInput] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [celebrate, setCelebrate] = useState(false)
  const prevTaskCountRef = useRef<number | null>(null)

  useEffect(() => {
    setTasks(loadTasks())
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks, loaded])

  useEffect(() => {
    if (!loaded) return

    if (
      prevTaskCountRef.current !== null &&
      prevTaskCountRef.current > 0 &&
      tasks.length === 0
    ) {
      setCelebrate(true)
    }

    prevTaskCountRef.current = tasks.length
  }, [tasks.length, loaded])

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return

    const parsedDueDate = parseDueDateInput(dueDateInput)

    const task: Task = {
      id: crypto.randomUUID(),
      title: trimmed,
      width: randomWidth(),
      createdAt: Date.now(),
      ...(parsedDueDate ? { dueDate: parsedDueDate } : {}),
    }
    setTasks((prev) => [...prev, task])
    setCelebrate(false)
    setTitle('')
    setDueDateInput('')
  }

  const handleComplete = () => {
    if (!selectedId) return
    setTasks((prev) => prev.filter((task) => task.id !== selectedId))
    setSelectedId(null)
  }

  const handleSelectTask = (id: string) => {
    setSelectedId((current) => (current === id ? null : id))
  }

  const trimmedTitle = title.trim()
  const canAdd = trimmedTitle.length > 0
  const selectedTask = tasks.find((task) => task.id === selectedId) ?? null

  return (
    <div className="flex min-h-svh flex-col bg-zinc-950 text-zinc-300">
      <header className="px-6 pt-12 pb-8 text-center">
        <p className="text-5xl font-light tracking-tight text-zinc-100">
          残り {tasks.length}
        </p>
      </header>

      <form
        onSubmit={handleAdd}
        className="mx-auto flex w-full max-w-md gap-2 px-6"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="タスクを入力"
          className="min-w-0 flex-1 rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none"
        />
        <div className="relative shrink-0">
          <input
            type="text"
            value={dueDateInput}
            onChange={(e) => setDueDateInput(formatDueDateInput(e.target.value))}
            aria-label="締切"
            inputMode="numeric"
            maxLength={10}
            className="w-36 rounded-md border border-zinc-700 bg-zinc-900 px-2 py-2 text-zinc-300/70 focus:border-zinc-500 focus:outline-none"
          />
          {!dueDateInput && (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 flex items-center px-2 text-sm text-zinc-400/40"
            >
              yyyy/mm/dd
            </span>
          )}
        </div>
        <button
          type="submit"
          disabled={!canAdd}
          className="rounded-md bg-zinc-700 px-4 py-2 text-zinc-100 transition-colors hover:bg-zinc-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          追加
        </button>
      </form>

      {selectedTask && (
        <div className="mx-auto mt-8 flex w-full max-w-md items-center justify-between gap-4 rounded-md border border-zinc-800 bg-zinc-900 px-4 py-3">
          <div className="flex min-w-0 flex-1 items-baseline gap-3">
            <p className="truncate text-zinc-100">{selectedTask.title}</p>
            {selectedTask.dueDate && (
              <span className="shrink-0 text-sm text-zinc-400/50">
                {formatDueDate(selectedTask.dueDate)}
              </span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="閉じる"
              className="rounded-md px-2 py-1.5 text-sm text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
            >
              閉じる
            </button>
            <button
              type="button"
              onClick={handleComplete}
              className="rounded-md bg-zinc-700 px-4 py-1.5 text-sm text-zinc-100 transition-colors hover:bg-zinc-600"
            >
              完了
            </button>
          </div>
        </div>
      )}

      <section className="flex flex-1 flex-col justify-end px-6 pb-12 pt-8">
        {!loaded ? null : tasks.length === 0 ? (
          celebrate ? (
            <Celebration />
          ) : (
            <p className="text-center text-sm text-zinc-500">山がなくなりました</p>
          )
        ) : (
          <div className="mx-auto flex w-full max-w-md flex-col-reverse items-center gap-0.5 transition-all duration-300">
            {tasks.map((task) => (
              <button
                key={task.id}
                type="button"
                title={task.title}
                onClick={() => handleSelectTask(task.id)}
                style={{ width: task.width }}
                className={`h-3 shrink-0 cursor-pointer rounded-sm transition-all duration-300 hover:brightness-125 ${
                  task.id === selectedId
                    ? `${colorOf(task)} ring-1 ring-zinc-300`
                    : colorOf(task)
                }`}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default App
