"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { BookOpen, Clock, FileText, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"

interface ExamSummary {
  id: string
  title: string
  description: string
  duration: number
  questionCount: number
  createdAt: string
}

export default function ExamsPage() {
  const router = useRouter()
  const [exams, setExams] = useState<ExamSummary[]>([])
  const [studentName, setStudentName] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/exams")
      .then((res) => res.json())
      .then((data) => {
        setExams(data)
        setLoading(false)
      })
  }, [])

  function startExam(examId: string) {
    if (!studentName.trim()) return
    // Store student name in sessionStorage for the exam session
    sessionStorage.setItem("studentName", studentName.trim())
    router.push(`/exams/${examId}`)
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
          <Link href="/">
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Home
          </Link>
        </Button>
      </header>

      <div className="mx-auto max-w-4xl px-6 py-10">
        {/* Student Name Input */}
        <div className="mb-8">
          <h1 className="mb-1 text-2xl font-bold text-foreground">Available Exams</h1>
          <p className="mb-4 text-muted-foreground">
            Enter your name below, then choose an exam to begin.
          </p>
          <div className="max-w-sm">
            <Label htmlFor="studentName" className="mb-1.5">
              Your Name
            </Label>
            <Input
              id="studentName"
              placeholder="Enter your full name"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
            />
          </div>
        </div>

        {/* Exam List */}
        {loading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground">
            Loading exams...
          </div>
        ) : exams.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <FileText className="mb-3 h-10 w-10" />
            <p>No exams available yet.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {exams.map((exam) => (
              <Card key={exam.id} className="border-border transition-shadow hover:shadow-md">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">{exam.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <p className="text-sm text-muted-foreground">{exam.description}</p>
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="gap-1">
                      <Clock className="h-3 w-3" />
                      {exam.duration} min
                    </Badge>
                    <Badge variant="secondary" className="gap-1">
                      <FileText className="h-3 w-3" />
                      {exam.questionCount} questions
                    </Badge>
                  </div>
                  <Button
                    onClick={() => startExam(exam.id)}
                    disabled={!studentName.trim()}
                    className="w-full"
                  >
                    Start Exam
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
