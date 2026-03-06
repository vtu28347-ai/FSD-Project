"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { BookOpen, ArrowLeft, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface QuestionForm {
  text: string
  type: "mcq" | "short_answer"
  options: string[]
  correctAnswer: number
  correctAnswerText: string
}

function emptyQuestion(): QuestionForm {
  return { text: "", type: "mcq", options: ["", "", "", ""], correctAnswer: 0, correctAnswerText: "" }
}

export default function CreateExamPage() {
  const router = useRouter()
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [duration, setDuration] = useState("10")
  const [questions, setQuestions] = useState<QuestionForm[]>([emptyQuestion()])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  function updateQuestion(index: number, field: keyof QuestionForm, value: string | number | string[]) {
    setQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, [field]: value } : q))
    )
  }

  function updateOption(qIndex: number, oIndex: number, value: string) {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIndex
          ? { ...q, options: q.options.map((o, j) => (j === oIndex ? value : o)) }
          : q
      )
    )
  }

  function addQuestion() {
    setQuestions((prev) => [...prev, emptyQuestion()])
  }

  function removeQuestion(index: number) {
    if (questions.length <= 1) return
    setQuestions((prev) => prev.filter((_, i) => i !== index))
  }

  async function handleSubmit() {
    setError("")

    // Validation
    if (!title.trim()) {
      setError("Please enter an exam title.")
      return
    }
    if (!description.trim()) {
      setError("Please enter a description.")
      return
    }
    if (!duration || parseInt(duration) < 1) {
      setError("Please enter a valid duration.")
      return
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i]
      if (!q.text.trim()) {
        setError(`Question ${i + 1} is missing its text.`)
        return
      }
      if (q.type === "mcq") {
        for (let j = 0; j < q.options.length; j++) {
          if (!q.options[j].trim()) {
            setError(`Question ${i + 1}, Option ${j + 1} is empty.`)
            return
          }
        }
      } else {
        if (!q.correctAnswerText.trim()) {
          setError(`Question ${i + 1} is missing the correct answer text.`)
          return
        }
      }
    }

    setSaving(true)

    const body = {
      title: title.trim(),
      description: description.trim(),
      duration: parseInt(duration),
      questions: questions.map((q, i) => ({
        id: `q-new-${i}`,
        type: q.type,
        text: q.text.trim(),
        options: q.type === "mcq" ? q.options.map((o) => o.trim()) : [],
        correctAnswer: q.type === "mcq" ? q.correctAnswer : -1,
        correctAnswerText: q.type === "short_answer" ? q.correctAnswerText.trim() : "",
      })),
    }

    try {
      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      if (!res.ok) throw new Error("Failed to save")
      router.push("/admin")
    } catch {
      setError("Failed to save the exam. Please try again.")
      setSaving(false)
    }
  }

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
          <Link href="/admin">
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Back to Admin
          </Link>
        </Button>
      </header>

      <div className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="mb-1 text-2xl font-bold text-foreground">Create New Exam</h1>
        <p className="mb-8 text-muted-foreground">
          Fill in the details below and add your questions.
        </p>

        {error && (
          <div className="mb-6 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {/* Exam Details */}
        <Card className="mb-6 border-border">
          <CardHeader>
            <CardTitle className="text-base">Exam Details</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div>
              <Label htmlFor="title" className="mb-1.5">
                Title
              </Label>
              <Input
                id="title"
                placeholder="e.g. JavaScript Fundamentals"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="desc" className="mb-1.5">
                Description
              </Label>
              <Textarea
                id="desc"
                placeholder="Brief description of the exam"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
              />
            </div>
            <div className="max-w-[200px]">
              <Label htmlFor="duration" className="mb-1.5">
                Duration (minutes)
              </Label>
              <Input
                id="duration"
                type="number"
                min="1"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Questions */}
        <div className="flex flex-col gap-4">
          {questions.map((q, qi) => (
            <Card key={qi} className="border-border">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-base">Question {qi + 1}</CardTitle>
                {questions.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeQuestion(qi)}
                    className="h-8 w-8"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                )}
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:gap-6">
                  <div className="flex-1">
                    <Label className="mb-1.5">Question Text</Label>
                    <Textarea
                      placeholder="Enter your question"
                      value={q.text}
                      onChange={(e) => updateQuestion(qi, "text", e.target.value)}
                      rows={2}
                    />
                  </div>
                  <div className="w-full sm:w-44">
                    <Label className="mb-1.5">Type</Label>
                    <Select
                      value={q.type}
                      onValueChange={(val) =>
                        updateQuestion(qi, "type", val as "mcq" | "short_answer")
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mcq">Multiple Choice</SelectItem>
                        <SelectItem value="short_answer">Short Answer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Separator />

                {q.type === "mcq" ? (
                  <div>
                    <Label className="mb-2">
                      Options (select the correct answer)
                    </Label>
                    <RadioGroup
                      value={q.correctAnswer.toString()}
                      onValueChange={(val) =>
                        updateQuestion(qi, "correctAnswer", parseInt(val))
                      }
                    >
                      <div className="flex flex-col gap-3">
                        {q.options.map((opt, oi) => (
                          <div key={oi} className="flex items-center gap-3">
                            <RadioGroupItem
                              value={oi.toString()}
                              id={`q${qi}-opt${oi}`}
                            />
                            <Input
                              placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                              value={opt}
                              onChange={(e) =>
                                updateOption(qi, oi, e.target.value)
                              }
                              className="flex-1"
                            />
                          </div>
                        ))}
                      </div>
                    </RadioGroup>
                    <p className="mt-2 text-xs text-muted-foreground">
                      The selected radio indicates the correct answer.
                    </p>
                  </div>
                ) : (
                  <div>
                    <Label className="mb-1.5">Correct Answer</Label>
                    <Input
                      placeholder="Type the expected correct answer"
                      value={q.correctAnswerText}
                      onChange={(e) =>
                        updateQuestion(qi, "correctAnswerText", e.target.value)
                      }
                    />
                    <p className="mt-2 text-xs text-muted-foreground">
                      Student answers are compared case-insensitively with trimmed whitespace.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button variant="outline" onClick={addQuestion}>
            <Plus className="mr-1.5 h-4 w-4" />
            Add Question
          </Button>
          <Button onClick={handleSubmit} disabled={saving} size="lg">
            {saving ? "Saving..." : "Save Exam"}
          </Button>
        </div>
      </div>
    </main>
  )
}
