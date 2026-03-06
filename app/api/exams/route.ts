import { NextResponse } from "next/server"
import { getAllExams, createExam } from "@/lib/store"

export async function GET() {
  const exams = getAllExams()
  // Return exams without full question details for listing
  const summary = exams.map(({ questions, ...rest }) => ({
    ...rest,
    questionCount: questions.length,
  }))
  return NextResponse.json(summary)
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { title, description, duration, questions } = body

    if (!title || !description || !duration || !questions?.length) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const exam = createExam({ title, description, duration, questions })
    return NextResponse.json(exam, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }
}
