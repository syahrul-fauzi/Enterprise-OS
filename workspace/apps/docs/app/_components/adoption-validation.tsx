'use client'

import { useState } from 'react'

interface AdoptionScenario {
  id: string;
  title: string;
  description: string;
  expectedOutcome: string;
}

const ADOPTION_SCENARIOS: AdoptionScenario[] = [
  {
    id: 'find-architecture',
    title: 'Pengguna menemukan diagram topologi sistem',
    description: 'Pengguna baru dapat menemukan diagram topologi sistem tanpa bantuan',
    expectedOutcome: 'Pengguna berhasil membuka halaman Architecture dalam < 3 detik'
  },
  {
    id: 'understand-capabilities',
    title: 'Pengguna memahami capability ecosystem',
    description: 'Pengguna dapat menjelaskan apa saja kategori capability yang tersedia',
    expectedOutcome: 'Pengguna dapat menyebutkan minimal 3 kategori capability utama'
  },
  {
    id: 'explain-execution',
    title: 'Pengguna menjelaskan execution lifecycle',
    description: 'Pengguna dapat menjelaskan alur Work dari awal sampai selesai',
    expectedOutcome: 'Pengguna dapat menjelaskan urutan fase execution dengan benar'
  },
  {
    id: 'identify-gates',
    title: 'Pengguna mengidentifikasi governance gates',
    description: 'Pengguna dapat menjelaskan peran setiap gate dalam proses governance',
    expectedOutcome: 'Pengguna dapat membedakan antara Proposal Gate, Evidence Gate, dan Approval Gate'
  }
]

export function AdoptionValidation() {
  const [completedScenarios, setCompletedScenarios] = useState<Set<string>>(new Set())

  const toggleScenario = (scenarioId: string) => {
    const newCompleted = new Set(completedScenarios)
    if (newCompleted.has(scenarioId)) {
      newCompleted.delete(scenarioId)
    } else {
      newCompleted.add(scenarioId)
    }
    setCompletedScenarios(newCompleted)
  }

  const completionRate = Math.round((completedScenarios.size / ADOPTION_SCENARIOS.length) * 100)

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white">Adoption Validation</h3>
        <div className="flex items-center gap-2">
          <div className="w-32 h-2 bg-neutral-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${completionRate}%` }}
            />
          </div>
          <span className="text-sm text-neutral-400">{completionRate}%</span>
        </div>
      </div>
      
      <div className="space-y-3">
        {ADOPTION_SCENARIOS.map((scenario) => (
          <div 
            key={scenario.id}
            className={`p-4 rounded-lg border cursor-pointer transition-all ${
              completedScenarios.has(scenario.id) 
                ? 'border-emerald-700 bg-emerald-950/20' 
                : 'border-neutral-800 bg-neutral-900/30 hover:border-neutral-700'
            }`}
            onClick={() => toggleScenario(scenario.id)}
          >
            <div className="flex items-start gap-3">
              <div className={`mt-1 w-5 h-5 rounded-full border flex items-center justify-center ${
                completedScenarios.has(scenario.id) 
                  ? 'border-emerald-500 bg-emerald-500' 
                  : 'border-neutral-600'
              }`}>
                {completedScenarios.has(scenario.id) && (
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-white mb-1">{scenario.title}</h4>
                <p className="text-sm text-neutral-400 mb-2">{scenario.description}</p>
                <p className="text-xs text-neutral-500">Expected: {scenario.expectedOutcome}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}