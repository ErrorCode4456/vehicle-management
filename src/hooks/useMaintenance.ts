import { useState, useEffect } from 'react'
import { MaintenanceLog, ApiListResponse } from '../types'
import { maintenanceService } from '../services/maintenance'

interface UseMaintenanceReturn {
  logs: MaintenanceLog[]
  loading: boolean
  error: string | null
  total: number
  refetch: () => Promise<void>
}

export const useMaintenance = (vehicleId: string, limit = 50, offset = 0): UseMaintenanceReturn => {
  const [logs, setLogs] = useState<MaintenanceLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [total, setTotal] = useState(0)

  const fetchLogs = async () => {
    setLoading(true)
    setError(null)
    try {
      const response: ApiListResponse<MaintenanceLog> = await maintenanceService.getMaintenanceLogs(
        vehicleId,
        limit,
        offset
      )
      if (response.success) {
        setLogs(response.data)
        setTotal(response.total)
      } else {
        setError(response.error)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error loading maintenance logs')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (vehicleId) {
      fetchLogs()
    }
  }, [vehicleId, limit, offset])

  return {
    logs,
    loading,
    error,
    total,
    refetch: fetchLogs,
  }
}

export const usePendingMaintenance = (): UseMaintenanceReturn => {
  const [logs, setLogs] = useState<MaintenanceLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchLogs = async () => {
    setLoading(true)
    setError(null)
    try {
      const response: ApiListResponse<MaintenanceLog> = await maintenanceService.getPendingMaintenance()
      if (response.success) {
        setLogs(response.data)
      } else {
        setError(response.error)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error loading pending maintenance')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
  }, [])

  return {
    logs,
    loading,
    error,
    total: logs.length,
    refetch: fetchLogs,
  }
}
