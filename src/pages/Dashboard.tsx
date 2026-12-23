import React, { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { vehicleService } from '../services/vehicle'
import './Dashboard.css'

interface DashboardStats {
  total: number
  active: number
  maintenance: number
}

export const Dashboard: React.FC = () => {
  const { user, isAdmin, isTechnician } = useAuth()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadStats = async () => {
      try {
        const vehicleStats = await vehicleService.getVehicleStats()
        setStats(vehicleStats)
      } catch (err) {
        console.error('Error loading stats:', err)
      } finally {
        setLoading(false)
      }
    }

    loadStats()
  }, [])

  return (
    <div className="dashboard-container">
      <main className="dashboard-main">
        {isAdmin && (
          <>
            <h2>สรุปข้อมูล</h2>
            {loading ? (
              <div className="loading">กำลังโหลด...</div>
            ) : stats ? (
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon" style={{color: '#3B82F6'}}>■</div>
                  <div className="stat-content">
                    <h3>จำนวนรถทั้งหมด</h3>
                    <p className="stat-number">{stats.total}</p>
                  </div>
                </div>

                <div className="stat-card active">
                  <div className="stat-icon" style={{color: '#10B981'}}>✓</div>
                  <div className="stat-content">
                    <h3>รถใช้งานได้</h3>
                    <p className="stat-number">{stats.active}</p>
                  </div>
                </div>

                <div className="stat-card maintenance">
                  <div className="stat-icon" style={{color: '#F59E0B'}}>⚙</div>
                  <div className="stat-content">
                    <h3>รถในการซ่อม</h3>
                    <p className="stat-number">{stats.maintenance}</p>
                  </div>
                </div>
              </div>
            ) : null}
          </>
        )}

        {isTechnician && (
          <div className="tech-welcome">
            <h2>ยินดีต้อนรับคุณ {user?.email}</h2>
            <p>เลือกเมนูด้านบนเพื่อดำเนินการ</p>
            <div className="quick-actions">
              <a href="/maintenance" className="action-button">
                ดูงานซ่อมที่รอดำเนินการ
              </a>
              <a href="/vehicles" className="action-button">
                ดูรายการรถ
              </a>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
