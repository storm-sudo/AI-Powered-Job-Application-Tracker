import { useState, useEffect, useCallback } from 'react'
import type { ApplicationSummary, ApplicationFilters, PaginationMeta } from '@/types'
import { objectToQueryString } from '@/lib/utils'

interface UseApplicationsResult {
  applications: ApplicationSummary[]
  loading: boolean
  error: string | null
  meta: PaginationMeta | null
  refresh: () => void
}

export function useApplications(
  filters: ApplicationFilters & { page?: number; pageSize?: number; sortField?: string; sortOrder?: string } = {}
): UseApplicationsResult {
  const [applications, setApplications] = useState<ApplicationSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [meta, setMeta] = useState<PaginationMeta | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const filtersKey = JSON.stringify(filters)

  const fetch_ = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const qs = objectToQueryString(filters as Record<string, unknown>)
      const res = await fetch(`/api/applications?${qs}`)
      if (!res.ok) throw new Error('Failed to fetch applications')
      const data = await res.json()
      setApplications(data.data ?? [])
      setMeta(data.meta ?? null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtersKey, refreshKey])

  useEffect(() => { fetch_() }, [fetch_])

  return { applications, loading, error, meta, refresh: () => setRefreshKey(k => k + 1) }
}
