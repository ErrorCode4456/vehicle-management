import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useVehicles } from '../hooks/useVehicles'
import { Vehicle } from '../types'
import { vehicleService } from '../services/vehicle'
import '../styles/Vehicles.css'

export const Vehicles: React.FC = () => {
  const { isAdmin } = useAuth()
  const [limit] = useState(10)
  const [offset, setOffset] = useState(0)
  const { vehicles, loading, error, total, refetch } = useVehicles(limit, offset)
  const [searchQuery, setSearchQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [formLoading, setFormLoading] = useState(false)

  const [formData, setFormData] = useState({
    plate_no: '',
    province: '',
    brand: '',
    model: '',
    vehicle_type: '',
    status: 'active' as const,
    current_mileage: 0,
  })

  const filteredVehicles = searchQuery
    ? vehicles.filter((v) =>
        v.plate_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (v.brand?.toLowerCase() ?? '').includes(searchQuery.toLowerCase()) ||
        (v.model?.toLowerCase() ?? '').includes(searchQuery.toLowerCase())
      )
    : vehicles

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {

  const filteredVehicles = searchQuery
    ? vehicles.filter((v) =>
        v.plate_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (v.brand?.toLowerCase() ?? '').includes(searchQuery.toLowerCase()) ||
        (v.model?.toLowerCase() ?? '').includes(searchQuery.toLowerCase())
      )
    : vehicles
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: name === 'current_mileage' ? parseInt(value) || 0 : value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)
    setFormLoading(true)

    try {
      if (selectedVehicle) {
        // Update
        const result = await vehicleService.updateVehicle(selectedVehicle.id, formData)
        if (!result.success) {
          throw new Error(result.error || 'ไม่สามารถอัปเดตรถ')
        }
      } else {
        // Create
        const result = await vehicleService.createVehicle(formData)
        if (!result.success) {
          throw new Error(result.error || 'ไม่สามารถเพิ่มรถ')
        }
      }

      setFormData({
        plate_no: '',
        province: '',
        brand: '',
        model: '',
        vehicle_type: '',
        status: 'active',
        current_mileage: 0,
      })
      setShowForm(false)
      setSelectedVehicle(null)
      refetch()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Error')
    } finally {
      setFormLoading(false)
    }
  }

  const handleEdit = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle)
    setFormData({
      plate_no: vehicle.plate_no,
      province: vehicle.province || '',
      brand: vehicle.brand || '',
      model: vehicle.model || '',
      vehicle_type: vehicle.vehicle_type || '',
      status: vehicle.status as any,
      current_mileage: vehicle.current_mileage || 0,
    })
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('ยืนยันการลบรถนี้?')) return

    try {
      const result = await vehicleService.deleteVehicle(id)
      if (!result.success) {
        alert('ไม่สามารถลบรถ: ' + result.error)
        return
      }
      refetch()
    } catch (err) {
      alert('Error: ' + (err instanceof Error ? err.message : 'Unknown'))
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setSelectedVehicle(null)
    setFormData({
      plate_no: '',
      province: '',
      brand: '',
      model: '',
      vehicle_type: '',
      status: 'active',
      current_mileage: 0,
    })
    setFormError(null)
  }

  const getStatusBadge = (status: string) => {
    const badges: Record<string, string> = {
      active: 'ใช้งานได้',
      maintenance: 'ซ่อมแซม',
      inactive: 'รอซ่อม',
    }
    return badges[status] || status
  }

  const totalPages = Math.ceil(total / limit)
  const currentPage = Math.floor(offset / limit) + 1

  return (
    <div className="vehicles-container">
      <div className="vehicles-header">
        <h1>รถลูกค้า</h1>
        {isAdmin && (
          <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'ปิด' : '+ เพิ่มรถใหม่'}
          </button>
        )}
      </div>


          {/* Search Bar */}
          <div className="search-filter-container">
            <div className="search-input-group">
              <input
                type="text"
                className="search-input"
                placeholder="ค้นหาป้ายทะเบียน, ยี่ห้อ, รุ่น..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Add/Edit Form */}
          {showForm && isAdmin && (
            <div className="form-container">
              <h2>{selectedVehicle ? 'แก้ไขรถ' : 'เพิ่มรถใหม่'}</h2>

              {formError && <div className="error-message">{formError}</div>}

              <form onSubmit={handleSubmit} className="vehicle-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>ป้ายทะเบียน *</label>
                    <input
                      type="text"
                      name="plate_no"
                      value={formData.plate_no}
                      onChange={handleInputChange}
                      placeholder="เช่น ก 1234"
                      required
                      disabled={formLoading}
                    />
                  </div>

                  <div className="form-group">
                    <label>จังหวัด</label>
                    <input
                      type="text"
                      name="province"
                      value={formData.province}
                      onChange={handleInputChange}
                      placeholder="เช่น กรุงเทพฯ"
                      disabled={formLoading}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>ยี่ห้อ</label>
                    <input
                      type="text"
                      name="brand"
                      value={formData.brand}
                      onChange={handleInputChange}
                      placeholder="เช่น Toyota"
                      disabled={formLoading}
                    />
                  </div>

                  <div className="form-group">
                    <label>รุ่น</label>
                    <input
                      type="text"
                      name="model"
                      value={formData.model}
                      onChange={handleInputChange}
                      placeholder="เช่น Camry"
                      disabled={formLoading}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>ประเภท</label>
                    <input
                      type="text"
                      name="vehicle_type"
                      value={formData.vehicle_type}
                      onChange={handleInputChange}
                      placeholder="เช่น Sedan, Van, Pickup"
                      disabled={formLoading}
                    />
                  </div>

                  <div className="form-group">
                    <label>สถานะ</label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      disabled={formLoading}
                    >
                      <option value="active">ใช้งานได้</option>
                      <option value="maintenance">ซ่อมแซม</option>
                      <option value="inactive">ไม่ใช้งาน</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>ระยะทาง (กม.)</label>
                    <input
                      type="number"
                      name="current_mileage"
                      value={formData.current_mileage}
                      onChange={handleInputChange}
                      placeholder="0"
                      min="0"
                      disabled={formLoading}
                    />
                  </div>
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn-primary" disabled={formLoading}>
                    {formLoading ? 'กำลังบันทึก...' : selectedVehicle ? 'บันทึกการแก้ไข' : 'เพิ่มรถ'}
                  </button>
                  <button type="button" className="btn-secondary" onClick={handleCancel} disabled={formLoading}>
                    ยกเลิก
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Vehicles List */}
          <div className="vehicles-list">
            {loading && <div className="loading">กำลังโหลด...</div>}

            {error && <div className="error-message">{error}</div>}

            {!loading && filteredVehicles.length === 0 && (
              <div className="empty-state">
                <p>ไม่มีข้อมูลรถ</p>
              </div>
            )}

            {!loading && filteredVehicles.length > 0 && (
              <>
                <div className="vehicles-grid">
                  {filteredVehicles.map((vehicle) => (
                    <div key={vehicle.id} className="vehicle-card">
                      <div className="card-header">
                        <h3>{vehicle.plate_no}</h3>
                        <span className="status-badge">{getStatusBadge(vehicle.status)}</span>
                      </div>

                      <div className="card-body">
                        <div className="info-row">
                          <span className="label">ยี่ห้อ-รุ่น:</span>
                          <span className="value">{vehicle.brand} {vehicle.model}</span>
                        </div>

                        {vehicle.province && (
                          <div className="info-row">
                            <span className="label">จังหวัด:</span>
                            <span className="value">{vehicle.province}</span>
                          </div>
                        )}

                        {vehicle.vehicle_type && (
                          <div className="info-row">
                            <span className="label">ประเภท:</span>
                            <span className="value">{vehicle.vehicle_type}</span>
                          </div>
                        )}

                        <div className="info-row">
                          <span className="label">ระยะทาง:</span>
                          <span className="value">{vehicle.current_mileage.toLocaleString('th-TH')} กม.</span>
                        </div>
                      </div>

                      <div className="card-footer">
                        <a href="/maintenance" className="btn-link">
                          ประวัติซ่อม
                        </a>
                        {isAdmin && (
                          <>
                            <button
                              onClick={() => handleEdit(vehicle)}
                              className="btn-link"
                            >
                              แก้ไข
                            </button>
                            <button
                              onClick={() => handleDelete(vehicle.id)}
                              className="btn-link btn-danger"
                            >
                              ลบ
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="pagination">
                    <button
                      onClick={() => setOffset(Math.max(0, offset - limit))}
                      disabled={offset === 0}
                      className="btn-pagination"
                    >
                      ← ก่อนหน้า
                    </button>

                    <span className="page-info">
                      หน้า {currentPage} / {totalPages}
                    </span>

                    <button
                      onClick={() => setOffset(offset + limit)}
                      disabled={offset + limit >= total}
                      className="btn-pagination"
                    >
                      ถัดไป →
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
    </div>
  )
}
