import { useState, useEffect } from 'react'
import { CompanyVehicle, ApiListResponse } from '../types'
import { companyVehicleService } from '../services/companyVehicle'

interface UseCompanyVehiclesReturn {
  vehicles: CompanyVehicle[]
  loading: boolean
  error: string | null
  total: number
  refetch: () => Promise<void>
}

export const useCompanyVehicles = (limit = 50, offset = 0): UseCompanyVehiclesReturn => {
  const [vehicles, setVehicles] = useState<CompanyVehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [total, setTotal] = useState(0)
  const [lastRefreshTrigger, setLastRefreshTrigger] = useState<string | null>(null)

  const fetchVehicles = async () => {
    setLoading(true)
    setError(null)
    try {
      const response: ApiListResponse<CompanyVehicle> = await companyVehicleService.getCompanyVehicles(limit, offset)
      if (response.success) {
        setVehicles(response.data)
        setTotal(response.total)
      } else {
        setError(response.error)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error loading company vehicles')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchVehicles()
  }, [limit, offset])

  // Listen to localStorage trigger from maintenance page
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'companyVehiclesRefreshTrigger' && e.newValue !== lastRefreshTrigger) {
        setLastRefreshTrigger(e.newValue)
        fetchVehicles()
      }
    }

    window.addEventListener('storage', handleStorageChange)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [lastRefreshTrigger])

  return {
    vehicles,
    loading,
    error,
    total,
    refetch: fetchVehicles,
  }
}
