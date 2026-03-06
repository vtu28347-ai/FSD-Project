"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  BookOpen,
  ArrowLeft,
  Plus,
  Trash2,
  Clock,
  FileText,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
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
import type { Result } from "@/lib/types"

interface ExamSummary {
  id: string
  title: string
  description: string
  duration: number
  questionCount: number
  createdAt: string
}

export default function AdminPage() {
  const [exams, setExams] = useState<ExamSummary[]>([])
  const [results, setResults] = useState<Result[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch("/api/exams").then((r) => r.json()),
      fetch("/api/results").then((r) => r.json()),
    ]).then(([examData, resultData]) => {
      setExams(examData)
      setResults(resultData)
      setLoading(false)
    })
  }, [])

  async function handleDelete(examId: string) {
    await fetch(`/api/exams/${examId}`, { method: "DELETE" })
    setExams((prev) => prev.filter((e) => e.id !== examId))
  }

  async function handleDeleteResult(resultId: string) {
    await fetch(`/api/results/${resultId}`, { method: "DELETE" })
    setResults((prev) => prev.filter((r) => r.id !== resultId))
  }

  const totalStudents = new Set(results.map((r) => r.studentName)).size
  const avgScore =
    results.length > 0
      ? Math.round(results.reduce((sum, r) => sum + r.percentage, 0) / results.length)
      : 0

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
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/">
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              Home
            </Link>
          </Button>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
            <p className="mt-1 text-muted-foreground">
              Manage exams and view student results.
            </p>
          </div>
          <Button asChild>
            <Link href="/admin/create">
              <Plus className="mr-1.5 h-4 w-4" />
              Create Exam
            </Link>
          </Button>
        </div>

        {/* Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <Card className="border-border">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{exams.length}</p>
                <p className="text-sm text-muted-foreground">Total Exams</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{totalStudents}</p>
                <p className="text-sm text-muted-foreground">Students</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{avgScore}%</p>
                <p className="text-sm text-muted-foreground">Avg. Score</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground">
            Loading...
          </div>
        ) : (
          <Tabs defaultValue="exams" className="w-full">
            <TabsList>
              <TabsTrigger value="exams">
                Exams ({exams.length})
              </TabsTrigger>
              <TabsTrigger value="results">
                Results ({results.length})
              </TabsTrigger>
            </TabsList>

            {/* Exams Tab */}
            <TabsContent value="exams" className="mt-4">
              {exams.length === 0 ? (
                <Card className="border-border">
                  <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                    <FileText className="mb-3 h-10 w-10" />
                    <p>No exams created yet.</p>
                    <Button asChild className="mt-4">
                      <Link href="/admin/create">Create Your First Exam</Link>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="flex flex-col gap-3">
                  {exams.map((exam) => (
                    <Card key={exam.id} className="border-border">
                      <CardContent className="flex items-center justify-between p-5">
                        <div className="flex flex-col gap-1">
                          <h3 className="font-semibold text-foreground">
                            {exam.title}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {exam.description}
                          </p>
                          <div className="mt-1 flex items-center gap-3">
                            <Badge variant="secondary" className="gap-1">
                              <Clock className="h-3 w-3" />
                              {exam.duration} min
                            </Badge>
                            <Badge variant="secondary" className="gap-1">
                              <FileText className="h-3 w-3" />
                              {exam.questionCount} questions
                            </Badge>
                          </div>
                        </div>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="icon">
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Exam?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete &quot;{exam.title}&quot;. This
                                action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(exam.id)}
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Results Tab */}
            <TabsContent value="results" className="mt-4">
              {results.length === 0 ? (
                <Card className="border-border">
                  <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                    <Users className="mb-3 h-10 w-10" />
                    <p>No submissions yet.</p>
                  </CardContent>
                </Card>
              ) : (
                <Card className="border-border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>Exam</TableHead>
                        <TableHead className="text-center">Score</TableHead>
                        <TableHead className="text-center">Status</TableHead>
                        <TableHead className="text-right">Date</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {results.map((r) => (
                        <TableRow key={r.id}>
                          <TableCell className="font-medium">
                            {r.studentName}
                          </TableCell>
                          <TableCell>{r.examTitle}</TableCell>
                          <TableCell className="text-center">
                            {r.score}/{r.totalQuestions} ({r.percentage}%)
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge
                              variant={r.percentage >= 50 ? "default" : "destructive"}
                              className={
                                r.percentage >= 50
                                  ? "bg-success text-success-foreground hover:bg-success/90"
                                  : ""
                              }
                            >
                              {r.percentage >= 50 ? "Passed" : "Failed"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right text-sm text-muted-foreground">
                            {new Date(r.submittedAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Result?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This will permanently delete the result for {r.studentName} on &quot;{r.examTitle}&quot;. This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteResult(r.id)}>
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        )}
      </div>
    </main>
  )
}
