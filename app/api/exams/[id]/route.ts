import { NextResponse } from "next/server"
import { getExam, deleteExam } from "@/lib/store"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const exam = getExam(id)
  if (!exam) {
    return NextResponse.json({ error: "Exam not found" }, { status: 404 })
  }
  return NextResponse.json(exam)
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const deleted = deleteExam(id)
  if (!deleted) {
    return NextResponse.json({ error: "Exam not found" }, { status: 404 })
  }
  return NextResponse.json({ success: true })
}
