export interface Question {
  id: string
  text: string
  type: "mcq" | "short_answer"
  options: string[]           // used for mcq
  correctAnswer: number       // used for mcq (option index)
  correctAnswerText: string   // used for short_answer
}

export interface Exam {
  id: string
  title: string
  description: string
  duration: number // in minutes
  questions: Question[]
  createdAt: string
}

export interface Result {
  id: string
  examId: string
  examTitle: string
  studentName: string
  answers: Record<string, number | string> // questionId -> option index (mcq) or text (short_answer)
  score: number
  totalQuestions: number
  percentage: number
  submittedAt: string
}
