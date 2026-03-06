import { NextResponse } from "next/server"
import { submitExam } from "@/lib/store"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { studentName, answers } = body

    if (!studentName || !answers) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const result = submitExam(id, studentName, answers)
    if (!result) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 })
    }

    return NextResponse.json(result, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }
}
