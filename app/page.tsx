import Link from "next/link"
import { BookOpen, ShieldCheck, Clock, BarChart3 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

const features = [
  {
    icon: BookOpen,
    title: "Dynamic Exams",
    description: "Create and manage MCQ exams with a flexible question builder.",
  },
  {
    icon: Clock,
    title: "Timed Tests",
    description: "Built-in countdown timer with auto-submission on expiry.",
  },
  {
    icon: BarChart3,
    title: "Instant Results",
    description: "Auto-graded exams with detailed question-by-question review.",
  },
  {
    icon: ShieldCheck,
    title: "Admin Panel",
    description: "Full dashboard to manage exams and view all student results.",
  },
]

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <BookOpen className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold text-foreground">ExamFlow</span>
        </Link>
        <nav className="flex items-center gap-3">
          <Button variant="ghost" asChild>
            <Link href="/exams">Take Exam</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/admin">Admin</Link>
          </Button>
        </nav>
      </header>

      {/* Hero */}
      <section className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-20 text-center">
        <div className="flex max-w-2xl flex-col items-center gap-4">
          <span className="rounded-full border border-border bg-card px-4 py-1.5 text-sm font-medium text-muted-foreground">
            Online Examination System
          </span>
          <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Create, Take, and Grade Exams Seamlessly
          </h1>
          <p className="max-w-lg text-pretty text-lg text-muted-foreground">
            A streamlined platform for managing online examinations with instant auto-grading and detailed result processing.
          </p>
          <div className="flex gap-3 pt-2">
            <Button size="lg" asChild>
              <Link href="/exams">Start an Exam</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/admin">Admin Panel</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-border bg-card px-6 py-16">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-10 text-center text-2xl font-semibold text-foreground">
            How It Works
          </h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {features.map((feature) => (
              <Card key={feature.title} className="border-border">
                <CardContent className="flex gap-4 p-6">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <feature.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{feature.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card px-6 py-6 text-center text-sm text-muted-foreground">
        ExamFlow -- Online Examination and Result Processing System
      </footer>
    </main>
  )
}
