import { NextResponse } from "next/server"
import { getAllResults } from "@/lib/store"

export async function GET() {
  const results = getAllResults()
  return NextResponse.json(results)
}
