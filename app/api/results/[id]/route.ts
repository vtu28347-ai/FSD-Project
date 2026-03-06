import { NextResponse } from "next/server"
import { getResult, getExam, deleteResult } from "@/lib/store"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const result = getResult(id)
  if (!result) {
    return NextResponse.json({ error: "Result not found" }, { status: 404 })
  }

  // Include exam questions for review
  const exam = getExam(result.examId)

  return NextResponse.json({ result, exam: exam ?? null })
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const deleted = deleteResult(id)
  if (!deleted) {
    return NextResponse.json({ error: "Result not found" }, { status: 404 })
  }
  return NextResponse.json({ success: true })
}
