import React, { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { vehicleService } from '../services/vehicle'
import { maintenanceService } from '../services/maintenance'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import './Dashboard.css'

interface DashboardStats {
  total: number
  active: number
  maintenance: number
}

interface MaintenanceStats {
  pending: number
  inProgress: number
  done: number
}

export const Dashboard: React.FC = () => {
  const { user, isAdmin, isTechnician } = useAuth()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [maintenanceStats, setMaintenanceStats] = useState<MaintenanceStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadStats = async () => {
      try {
        const vehicleStats = await vehicleService.getVehicleStats()
        setStats(vehicleStats)

        // โหลด maintenance stats
        const logsRes = await maintenanceService.getAllMaintenanceLogs(1000)
        if (logsRes.success) {
          const logs = logsRes.data
          setMaintenanceStats({
            pending: logs.filter(l => l.status === 'pending').length,
            inProgress: logs.filter(l => l.status === 'in_progress').length,
            done: logs.filter(l => l.status === 'done').length,
          })
        }
      } catch (err) {
        console.error('Error loading stats:', err)
      } finally {
        setLoading(false)
      }
    }

    loadStats()
  }, [])

  // ข้อมูล Pie Chart (สถานะรถ)
  const vehicleChartData = stats ? [
    { name: 'ใช้งานได้', value: stats.active, color: '#10B981' },
    { name: 'ซ่อมแซม', value: stats.maintenance, color: '#F59E0B' },
    { name: 'รอซ่อม', value: stats.total - stats.active - stats.maintenance, color: '#6B7280' },
  ] : []

  // ข้อมูล Bar Chart (สถานะการซ่อม)
  const maintenanceChartData = maintenanceStats ? [
    { name: 'รอดำเนินการ', value: maintenanceStats.pending, fill: '#EF4444' },
    { name: 'กำลังดำเนินการ', value: maintenanceStats.inProgress, fill: '#F59E0B' },
    { name: 'เสร็จสิ้น', value: maintenanceStats.done, fill: '#10B981' },
  ] : []

  return (
    <div className="dashboard-container">
      <main className="dashboard-main">
        {isAdmin && (
          <>
            <h2>Dashboard</h2>
            {loading ? (
              <div className="loading">กำลังโหลด...</div>
            ) : stats && maintenanceStats ? (
              <div className="charts-grid">
                {/* Pie Chart - สถานะรถ */}
                <div className="chart-card">
                  <h3>สถานะรถทั้งหมด</h3>
                  <div className="chart-container">
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={vehicleChartData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, value }) => `${name}: ${value}`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {vehicleChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="chart-stats">
                    <div className="stat-item">
                      <span className="stat-label">รวมทั้งหมด</span>
                      <span className="stat-value">{stats.total}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">ใช้งานได้</span>
                      <span className="stat-value" style={{ color: '#10B981' }}>{stats.active}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">ซ่อมแซม</span>
                      <span className="stat-value" style={{ color: '#F59E0B' }}>{stats.maintenance}</span>
                    </div>
                  </div>
                </div>

                {/* Bar Chart - สถานะการซ่อม */}
                <div className="chart-card">
                  <h3>สถานะการซ่อม</h3>
                  <div className="chart-container">
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={maintenanceChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value" fill="#8884d8">
                          {maintenanceChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="chart-stats">
                    <div className="stat-item">
                      <span className="stat-label">รอดำเนินการ</span>
                      <span className="stat-value" style={{ color: '#EF4444' }}>{maintenanceStats.pending}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">กำลังดำเนินการ</span>
                      <span className="stat-value" style={{ color: '#F59E0B' }}>{maintenanceStats.inProgress}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">เสร็จสิ้น</span>
                      <span className="stat-value" style={{ color: '#10B981' }}>{maintenanceStats.done}</span>
                    </div>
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
