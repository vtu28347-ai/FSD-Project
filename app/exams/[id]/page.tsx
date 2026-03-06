"use client"

import { useEffect, useState, useCallback, use } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  AlertTriangle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import type { Exam } from "@/lib/types"

export default function ExamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [exam, setExam] = useState<Exam | null>(null)
  const [currentQ, setCurrentQ] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number | string>>({})
  const [timeLeft, setTimeLeft] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [started, setStarted] = useState(false)
  const [studentName, setStudentName] = useState("")

  useEffect(() => {
    const name = sessionStorage.getItem("studentName")
    if (!name) {
      router.push("/exams")
      return
    }
    setStudentName(name)

    fetch(`/api/exams/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Not found")
        return res.json()
      })
      .then((data: Exam) => {
        setExam(data)
        setTimeLeft(data.duration * 60)
      })
      .catch(() => router.push("/exams"))
  }, [id, router])

  const handleSubmit = useCallback(async () => {
    if (submitting || !exam) return
    setSubmitting(true)

    try {
      const res = await fetch(`/api/exams/${id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentName, answers }),
      })
      const result = await res.json()
      router.push(`/exams/${id}/result/${result.id}`)
    } catch {
      setSubmitting(false)
    }
  }, [submitting, exam, id, studentName, answers, router])

  // Timer
  useEffect(() => {
    if (!started || timeLeft <= 0) return

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval)
          handleSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [started, timeLeft, handleSubmit])

  if (!exam) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted-foreground">
        Loading exam...
      </div>
    )
  }

  const question = exam.questions[currentQ]
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const answeredCount = Object.entries(answers).filter(
    ([, v]) => v !== undefined && v !== ""
  ).length
  const progress = (answeredCount / exam.questions.length) * 100
  const isLowTime = timeLeft < 60

  if (!started) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-6">
        <Card className="w-full max-w-md border-border">
          <CardHeader className="text-center">
            <CardTitle className="text-xl">{exam.title}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-center">
            <p className="text-sm text-muted-foreground">{exam.description}</p>
            <div className="flex justify-center gap-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {exam.duration} minutes
              </span>
              <span>{exam.questions.length} questions</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Student: <span className="font-medium text-foreground">{studentName}</span>
            </p>
            <Button size="lg" onClick={() => setStarted(true)} className="mt-2">
              Begin Exam
            </Button>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/exams">Go Back</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    )
  }

  return (
    <main className="flex min-h-screen flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary">
            <BookOpen className="h-3.5 w-3.5 text-primary-foreground" />
          </div>
          <span className="text-sm font-semibold text-foreground">{exam.title}</span>
        </div>
        <div
          className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-mono font-semibold ${
            isLowTime
              ? "bg-destructive/10 text-destructive"
              : "bg-secondary text-secondary-foreground"
          }`}
        >
          <Clock className="h-3.5 w-3.5" />
          {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
        {/* Progress */}
        <div className="flex items-center gap-3">
          <Progress value={progress} className="h-2 flex-1" />
          <span className="shrink-0 text-xs text-muted-foreground">
            {answeredCount}/{exam.questions.length} answered
          </span>
        </div>

        {/* Question Navigation Dots */}
        <div className="flex flex-wrap gap-2">
          {exam.questions.map((q, i) => (
            <button
              key={q.id}
              onClick={() => setCurrentQ(i)}
              className={`flex h-8 w-8 items-center justify-center rounded-md text-xs font-medium transition-colors ${
                i === currentQ
                  ? "bg-primary text-primary-foreground"
                  : answers[q.id] !== undefined
                    ? "bg-success text-success-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>

        {/* Question Card */}
        <Card className="flex-1 border-border">
          <CardHeader>
            <p className="text-xs font-medium text-muted-foreground">
              Question {currentQ + 1} of {exam.questions.length}
            </p>
            <CardTitle className="text-lg leading-relaxed">{question.text}</CardTitle>
          </CardHeader>
          <CardContent>
            {question.type === "short_answer" ? (
              <div className="flex flex-col gap-2">
                <Label htmlFor="short-answer" className="text-sm text-muted-foreground">
                  Type your answer below
                </Label>
                <Input
                  id="short-answer"
                  placeholder="Your answer..."
                  value={String(answers[question.id] ?? "")}
                  onChange={(e) =>
                    setAnswers((prev) => ({ ...prev, [question.id]: e.target.value }))
                  }
                  className="text-base"
                />
              </div>
            ) : (
              <RadioGroup
                value={answers[question.id]?.toString() ?? ""}
                onValueChange={(val) =>
                  setAnswers((prev) => ({ ...prev, [question.id]: parseInt(val) }))
                }
              >
                <div className="flex flex-col gap-3">
                  {question.options.map((option, i) => (
                    <Label
                      key={i}
                      htmlFor={`opt-${i}`}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition-colors ${
                        answers[question.id] === i
                          ? "border-primary bg-primary/5"
                          : "border-border hover:bg-secondary/50"
                      }`}
                    >
                      <RadioGroupItem value={i.toString()} id={`opt-${i}`} />
                      <span className="text-sm">{option}</span>
                    </Label>
                  ))}
                </div>
              </RadioGroup>
            )}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentQ((p) => Math.max(0, p - 1))}
            disabled={currentQ === 0}
          >
            <ChevronLeft className="mr-1 h-4 w-4" />
            Previous
          </Button>

          {currentQ < exam.questions.length - 1 ? (
            <Button onClick={() => setCurrentQ((p) => p + 1)}>
              Next
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          ) : (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button disabled={submitting}>
                  {submitting ? "Submitting..." : "Submit Exam"}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                    Submit Exam?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    You have answered {answeredCount} out of {exam.questions.length}{" "}
                    questions. Unanswered questions will be marked as incorrect. This
                    action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Review Answers</AlertDialogCancel>
                  <AlertDialogAction onClick={handleSubmit}>
                    Submit Now
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>
    </main>
  )
}
