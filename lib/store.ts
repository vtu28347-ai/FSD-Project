import type { Exam, Result } from "./types"

const exams = new Map<string, Exam>()
const results = new Map<string, Result>()

function seed() {
  if (exams.size > 0) return

  const exam1: Exam = {
    id: "exam-1",
    title: "JavaScript Fundamentals",
    description:
      "Test your knowledge of JavaScript basics including variables, functions, and control flow.",
    duration: 10,
    createdAt: new Date().toISOString(),
    questions: [
      {
        id: "q1-1",
        type: "mcq",
        text: "Which keyword is used to declare a constant in JavaScript?",
        options: ["var", "let", "const", "define"],
        correctAnswer: 2,
        correctAnswerText: "",
      },
      {
        id: "q1-2",
        type: "mcq",
        text: "What does typeof null return in JavaScript?",
        options: ['"null"', '"undefined"', '"object"', '"boolean"'],
        correctAnswer: 2,
        correctAnswerText: "",
      },
      {
        id: "q1-3",
        type: "mcq",
        text: "Which method converts a JSON string to a JavaScript object?",
        options: [
          "JSON.stringify()",
          "JSON.parse()",
          "JSON.toObject()",
          "JSON.convert()",
        ],
        correctAnswer: 1,
        correctAnswerText: "",
      },
      {
        id: "q1-4",
        type: "short_answer",
        text: "What is the output of: console.log(2 + '2')? (Type just the value)",
        options: [],
        correctAnswer: -1,
        correctAnswerText: "22",
      },
      {
        id: "q1-5",
        type: "mcq",
        text: "Which array method creates a new array with the results of calling a function on every element?",
        options: ["forEach()", "filter()", "map()", "reduce()"],
        correctAnswer: 2,
        correctAnswerText: "",
      },
    ],
  }

  const exam2: Exam = {
    id: "exam-2",
    title: "General Knowledge",
    description:
      "A fun quiz covering science, geography, history, and current affairs.",
    duration: 8,
    createdAt: new Date().toISOString(),
    questions: [
      {
        id: "q2-1",
        type: "mcq",
        text: "What is the chemical symbol for gold?",
        options: ["Go", "Gd", "Au", "Ag"],
        correctAnswer: 2,
        correctAnswerText: "",
      },
      {
        id: "q2-2",
        type: "mcq",
        text: "Which planet is known as the Red Planet?",
        options: ["Venus", "Mars", "Jupiter", "Saturn"],
        correctAnswer: 1,
        correctAnswerText: "",
      },
      {
        id: "q2-3",
        type: "mcq",
        text: "What is the largest ocean on Earth?",
        options: [
          "Atlantic Ocean",
          "Indian Ocean",
          "Arctic Ocean",
          "Pacific Ocean",
        ],
        correctAnswer: 3,
        correctAnswerText: "",
      },
      {
        id: "q2-4",
        type: "short_answer",
        text: "Who painted the Mona Lisa? (Type the full name)",
        options: [],
        correctAnswer: -1,
        correctAnswerText: "Leonardo da Vinci",
      },
      {
        id: "q2-5",
        type: "mcq",
        text: "What is the speed of light approximately?",
        options: [
          "300,000 km/s",
          "150,000 km/s",
          "500,000 km/s",
          "1,000,000 km/s",
        ],
        correctAnswer: 0,
        correctAnswerText: "",
      },
    ],
  }

  const exam3: Exam = {
    id: "exam-3",
    title: "Web Development Basics",
    description:
      "Covers HTML, CSS, and foundational web development concepts for beginners.",
    duration: 12,
    createdAt: new Date().toISOString(),
    questions: [
      {
        id: "q3-1",
        type: "mcq",
        text: "What does HTML stand for?",
        options: [
          "Hyper Text Markup Language",
          "High Tech Modern Language",
          "Hyper Transfer Markup Language",
          "Home Tool Markup Language",
        ],
        correctAnswer: 0,
        correctAnswerText: "",
      },
      {
        id: "q3-2",
        type: "mcq",
        text: "Which CSS property is used to change the text color?",
        options: ["font-color", "text-color", "color", "foreground"],
        correctAnswer: 2,
        correctAnswerText: "",
      },
      {
        id: "q3-3",
        type: "short_answer",
        text: "What is the correct HTML element for the largest heading? (e.g. <tag>)",
        options: [],
        correctAnswer: -1,
        correctAnswerText: "<h1>",
      },
      {
        id: "q3-4",
        type: "mcq",
        text: "Which property is used to change the background color in CSS?",
        options: ["bgcolor", "background-color", "color-background", "bg"],
        correctAnswer: 1,
        correctAnswerText: "",
      },
      {
        id: "q3-5",
        type: "mcq",
        text: "What does CSS stand for?",
        options: [
          "Creative Style Sheets",
          "Computer Style Sheets",
          "Cascading Style Sheets",
          "Colorful Style Sheets",
        ],
        correctAnswer: 2,
        correctAnswerText: "",
      },
    ],
  }

  exams.set(exam1.id, exam1)
  exams.set(exam2.id, exam2)
  exams.set(exam3.id, exam3)
}

// Initialize seed data
seed()

export function getAllExams(): Exam[] {
  return Array.from(exams.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

export function getExam(id: string): Exam | undefined {
  return exams.get(id)
}

export function createExam(
  data: Omit<Exam, "id" | "createdAt">
): Exam {
  const id = `exam-${Date.now()}`
  const exam: Exam = { ...data, id, createdAt: new Date().toISOString() }
  exams.set(id, exam)
  return exam
}

export function deleteExam(id: string): boolean {
  return exams.delete(id)
}

export function submitExam(
  examId: string,
  studentName: string,
  answers: Record<string, number | string>
): Result | null {
  const exam = exams.get(examId)
  if (!exam) return null

  let score = 0
  for (const q of exam.questions) {
    if (q.type === "short_answer") {
      const given = String(answers[q.id] ?? "").trim().toLowerCase()
      const correct = q.correctAnswerText.trim().toLowerCase()
      if (given === correct) score++
    } else {
      if (answers[q.id] === q.correctAnswer) score++
    }
  }

  const result: Result = {
    id: `result-${Date.now()}`,
    examId,
    examTitle: exam.title,
    studentName,
    answers,
    score,
    totalQuestions: exam.questions.length,
    percentage: Math.round((score / exam.questions.length) * 100),
    submittedAt: new Date().toISOString(),
  }

  results.set(result.id, result)
  return result
}

export function getAllResults(): Result[] {
  return Array.from(results.values()).sort(
    (a, b) =>
      new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
  )
}

export function getResult(id: string): Result | undefined {
  return results.get(id)
}

export function deleteResult(id: string): boolean {
  return results.delete(id)
}
