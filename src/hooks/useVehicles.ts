import { useState, useEffect } from 'react'
import { Vehicle, ApiListResponse } from '../types'
import { vehicleService } from '../services/vehicle'

interface UseVehiclesReturn {
  vehicles: Vehicle[]
  loading: boolean
  error: string | null
  total: number
  refetch: () => Promise<void>
}

export const useVehicles = (limit = 50, offset = 0): UseVehiclesReturn => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [total, setTotal] = useState(0)
  const [lastRefreshTrigger, setLastRefreshTrigger] = useState<string | null>(null)

  const fetchVehicles = async () => {
    setLoading(true)
    setError(null)
    try {
      const response: ApiListResponse<Vehicle> = await vehicleService.getVehicles(limit, offset)
      if (response.success) {
        setVehicles(response.data)
        setTotal(response.total)
      } else {
        setError(response.error)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error loading vehicles')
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
      if (e.key === 'vehiclesRefreshTrigger' && e.newValue !== lastRefreshTrigger) {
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
