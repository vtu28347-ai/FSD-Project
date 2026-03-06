"use client"

import { useEffect, useState, use } from "react"
import Link from "next/link"
import {
  BookOpen,
  CheckCircle2,
  XCircle,
  Trophy,
  ArrowLeft,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { Result, Exam } from "@/lib/types"

export default function ResultPage({
  params,
}: {
  params: Promise<{ id: string; resultId: string }>
}) {
  const { resultId } = use(params)
  const [result, setResult] = useState<Result | null>(null)
  const [exam, setExam] = useState<Exam | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/results/${resultId}`)
      .then((res) => res.json())
      .then((data) => {
        setResult(data.result)
        setExam(data.exam)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [resultId])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted-foreground">
        Loading result...
      </div>
    )
  }

  if (!result) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-muted-foreground">
        <p>Result not found.</p>
        <Button asChild>
          <Link href="/exams">Back to Exams</Link>
        </Button>
      </div>
    )
  }

  const passed = result.percentage >= 50

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <BookOpen className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold text-foreground">ExamFlow</span>
        </Link>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/exams">
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Take Another Exam
          </Link>
        </Button>
      </header>

      <div className="mx-auto max-w-2xl px-6 py-10">
        {/* Score Card */}
        <Card className="mb-8 border-border">
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <div
              className={`flex h-20 w-20 items-center justify-center rounded-full ${
                passed ? "bg-success/10" : "bg-destructive/10"
              }`}
            >
              <Trophy
                className={`h-10 w-10 ${
                  passed ? "text-success" : "text-destructive"
                }`}
              />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {result.examTitle}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Student: {result.studentName}
              </p>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-5xl font-bold text-foreground">
                {result.percentage}%
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Badge
                variant={passed ? "default" : "destructive"}
                className={`text-sm ${passed ? "bg-success text-success-foreground hover:bg-success/90" : ""}`}
              >
                {passed ? "PASSED" : "FAILED"}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {result.score} / {result.totalQuestions} correct
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Submitted on{" "}
              {new Date(result.submittedAt).toLocaleString()}
            </p>
          </CardContent>
        </Card>

        {/* Question Review */}
        {exam && (
          <div>
            <h2 className="mb-4 text-lg font-semibold text-foreground">
              Question Review
            </h2>
            <div className="flex flex-col gap-4">
              {exam.questions.map((q, i) => {
                const selected = result.answers[q.id]

                const isCorrect =
                  q.type === "short_answer"
                    ? String(selected ?? "").trim().toLowerCase() ===
                      q.correctAnswerText.trim().toLowerCase()
                    : selected === q.correctAnswer

                return (
                  <Card
                    key={q.id}
                    className={`border ${
                      isCorrect ? "border-success/30" : "border-destructive/30"
                    }`}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-sm font-medium leading-relaxed">
                            {i + 1}. {q.text}
                          </CardTitle>
                          <Badge variant="outline" className="shrink-0 text-[10px]">
                            {q.type === "short_answer" ? "Short Answer" : "MCQ"}
                          </Badge>
                        </div>
                        {isCorrect ? (
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                        ) : (
                          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Separator className="mb-3" />

                      {q.type === "short_answer" ? (
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-2 rounded-md bg-secondary/50 px-3 py-2 text-sm">
                            <span className="text-muted-foreground">Your answer:</span>
                            <span className={isCorrect ? "font-medium text-success" : "font-medium text-destructive"}>
                              {selected !== undefined ? String(selected) : "Not answered"}
                            </span>
                          </div>
                          {!isCorrect && (
                            <div className="flex items-center gap-2 rounded-md bg-success/5 px-3 py-2 text-sm">
                              <span className="text-muted-foreground">Correct answer:</span>
                              <span className="font-medium text-success">{q.correctAnswerText}</span>
                              <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex flex-col gap-1.5">
                          {q.options.map((opt, oi) => {
                            const isSelected = selected === oi
                            const isAnswer = q.correctAnswer === oi
                            let style = "text-muted-foreground"
                            if (isAnswer)
                              style = "text-success font-medium"
                            if (isSelected && !isCorrect)
                              style = "text-destructive line-through"

                            return (
                              <div
                                key={oi}
                                className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm ${
                                  isAnswer ? "bg-success/5" : isSelected && !isCorrect ? "bg-destructive/5" : ""
                                }`}
                              >
                                <span className={style}>
                                  {String.fromCharCode(65 + oi)}. {opt}
                                </span>
                                {isAnswer && (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                                )}
                              </div>
                            )
                          })}
                        </div>
                      )}

                      {selected === undefined && q.type !== "short_answer" && (
                        <p className="mt-2 text-xs text-muted-foreground italic">
                          Not answered
                        </p>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
