// Triage algorithm for symptom evaluation
interface SymptomScore {
  symptom: string
  severity: "low" | "medium" | "high"
  score: number
}

interface TriageResult {
  urgencyLevel: "low" | "medium" | "high" | "critical"
  score: number
  recommendation: string
  estimatedWaitTime: string
}

const SYMPTOM_SCORES: Record<string, SymptomScore> = {
  chest_pain: { symptom: "Dolor de pecho", severity: "high", score: 90 },
  difficulty_breathing: { symptom: "Dificultad para respirar", severity: "high", score: 85 },
  severe_headache: { symptom: "Dolor de cabeza severo", severity: "high", score: 80 },
  confusion: { symptom: "Confusión mental", severity: "high", score: 75 },
  severe_bleeding: { symptom: "Sangrado severo", severity: "high", score: 95 },
  fever_high: { symptom: "Fiebre alta (>39°C)", severity: "medium", score: 60 },
  persistent_vomiting: { symptom: "Vómitos persistentes", severity: "medium", score: 55 },
  severe_abdominal_pain: { symptom: "Dolor abdominal severo", severity: "medium", score: 65 },
  dizziness: { symptom: "Mareos", severity: "medium", score: 45 },
  mild_fever: { symptom: "Fiebre leve (37-38.5°C)", severity: "low", score: 25 },
  cough: { symptom: "Tos", severity: "low", score: 15 },
  sore_throat: { symptom: "Dolor de garganta", severity: "low", score: 10 },
  runny_nose: { symptom: "Nariz congestionada", severity: "low", score: 5 },
  fatigue: { symptom: "Cansancio", severity: "low", score: 10 },
}

export function calculateTriageScore(symptoms: string[]): TriageResult {
  let totalScore = 0
  let maxScore = 0
  let criticalFound = false

  const selectedSymptoms = symptoms.map((s) => SYMPTOM_SCORES[s]).filter(Boolean)

  for (const symptom of selectedSymptoms) {
    totalScore += symptom.score
    maxScore += 100

    if (symptom.severity === "high" && symptom.score >= 85) {
      criticalFound = true
    }
  }

  // Calculate percentage
  const percentage = selectedSymptoms.length > 0 ? (totalScore / (selectedSymptoms.length * 100)) * 100 : 0

  let urgencyLevel: "low" | "medium" | "high" | "critical"
  let recommendation: string
  let estimatedWaitTime: string

  if (criticalFound || percentage >= 80) {
    urgencyLevel = "critical"
    recommendation = "ATENCIÓN INMEDIATA REQUERIDA. Contacta con emergencias o dirígete al hospital más cercano."
    estimatedWaitTime = "Inmediato"
  } else if (percentage >= 60) {
    urgencyLevel = "high"
    recommendation = "Requiere atención urgente. Se recomienda consulta dentro de 2-4 horas."
    estimatedWaitTime = "1-2 horas"
  } else if (percentage >= 35) {
    urgencyLevel = "medium"
    recommendation = "Consulta recomendada. Puede agendarse para hoy o mañana."
    estimatedWaitTime = "4-8 horas"
  } else {
    urgencyLevel = "low"
    recommendation = "Síntomas leves. Puede agendar una cita en los próximos días."
    estimatedWaitTime = "1-3 días"
  }

  return {
    urgencyLevel,
    score: Math.round(percentage),
    recommendation,
    estimatedWaitTime,
  }
}

export const AVAILABLE_SYMPTOMS = [
  { id: "chest_pain", label: "Dolor de pecho" },
  { id: "difficulty_breathing", label: "Dificultad para respirar" },
  { id: "severe_headache", label: "Dolor de cabeza severo" },
  { id: "confusion", label: "Confusión mental" },
  { id: "severe_bleeding", label: "Sangrado severo" },
  { id: "fever_high", label: "Fiebre alta (>39°C)" },
  { id: "persistent_vomiting", label: "Vómitos persistentes" },
  { id: "severe_abdominal_pain", label: "Dolor abdominal severo" },
  { id: "dizziness", label: "Mareos" },
  { id: "mild_fever", label: "Fiebre leve (37-38.5°C)" },
  { id: "cough", label: "Tos" },
  { id: "sore_throat", label: "Dolor de garganta" },
  { id: "runny_nose", label: "Nariz congestionada" },
  { id: "fatigue", label: "Cansancio" },
]
