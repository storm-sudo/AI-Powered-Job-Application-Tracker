import { useState } from 'react'
import { toast } from 'sonner'
import type { AiFitAnalysis } from '@/types'

interface UseAiAnalysisResult {
  analyze: (applicationId: string, resumeText: string, jobDescription: string) => Promise<AiFitAnalysis | null>
  loading: boolean
  error: string | null
}

export function useAiAnalysis(): UseAiAnalysisResult {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function analyze(applicationId: string, resumeText: string, jobDescription: string): Promise<AiFitAnalysis | null> {
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId, resumeText, jobDescription }),
      })

      const data = await res.json()

      if (res.status === 429) {
        toast.error('Rate limit reached. You can analyze 10 applications per day.')
        return null
      }

      if (!res.ok) {
        toast.error(data.error ?? 'AI analysis failed')
        return null
      }

      toast.success('AI analysis complete!')
      return data.data.analysis as AiFitAnalysis
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unknown error'
      setError(msg)
      toast.error('Failed to run AI analysis')
      return null
    } finally {
      setLoading(false)
    }
  }

  return { analyze, loading, error }
}
