import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useCompanyVehicles } from '../hooks/useCompanyVehicles'
import { CompanyVehicle } from '../types'
import { companyVehicleService } from '../services/companyVehicle'
import '../styles/CompanyVehicles.css'

export const CompanyVehicles: React.FC = () => {
  const { isAdmin } = useAuth()
  const [limit] = useState(10)
  const [offset, setOffset] = useState(0)
  const { vehicles, loading, error, total, refetch } = useCompanyVehicles(limit, offset)
  const [searchQuery, setSearchQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [selectedVehicle, setSelectedVehicle] = useState<CompanyVehicle | null>(null)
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
    purchase_date: '',
    purchase_cost: 0,
    insurance_expiry: '',
    tax_expiry: '',
    insurance_expiry_liability: '',
    insurance_expiry_prb: '',
    notes: '',
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: (name === 'current_mileage' || name === 'purchase_cost') ? parseInt(value) || 0 : value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)
    setFormLoading(true)

    try {
      if (selectedVehicle) {
        // Update
        const result = await companyVehicleService.updateCompanyVehicle(selectedVehicle.id, formData)
        if (!result.success) {
          throw new Error(result.error || 'ไม่สามารถอัปเดตรถ')
        }
      } else {
        // Create
        const result = await companyVehicleService.createCompanyVehicle(formData)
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
        purchase_date: '',
        purchase_cost: 0,
        insurance_expiry: '',
        tax_expiry: '',
        insurance_expiry_liability: '',
        insurance_expiry_prb: '',
        notes: '',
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

  const handleEdit = (vehicle: CompanyVehicle) => {
    setSelectedVehicle(vehicle)
    setFormData({
      plate_no: vehicle.plate_no,
      province: vehicle.province || '',
      brand: vehicle.brand || '',
      model: vehicle.model || '',
      vehicle_type: vehicle.vehicle_type || '',
      status: vehicle.status as any,
      current_mileage: vehicle.current_mileage || 0,
      purchase_date: vehicle.purchase_date || '',
      purchase_cost: vehicle.purchase_cost || 0,
      insurance_expiry: vehicle.insurance_expiry || '',
      tax_expiry: (vehicle as any).tax_expiry || '',
      insurance_expiry_liability: (vehicle as any).insurance_expiry_liability || '',
      insurance_expiry_prb: (vehicle as any).insurance_expiry_prb || '',
      notes: vehicle.notes || '',
    })
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('ยืนยันการลบรถนี้?')) return

    try {
      const result = await companyVehicleService.deleteCompanyVehicle(id)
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
      purchase_date: '',
      purchase_cost: 0,
      insurance_expiry: '',
      tax_expiry: '',
      insurance_expiry_liability: '',
      insurance_expiry_prb: '',
      notes: '',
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

  const filteredVehicles = vehicles.filter((vehicle: CompanyVehicle) =>
    vehicle.plate_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
    vehicle.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    vehicle.model?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const totalPages = Math.ceil(total / limit)
  const currentPage = Math.floor(offset / limit) + 1

  if (!isAdmin) {
    return (
      <div className="company-vehicles-container">
        <div className="unauthorized-message">
          <p>คุณไม่มีสิทธิ์เข้าถึงหน้านี้</p>
        </div>
      </div>
    )
  }

  return (
    <div className="company-vehicles-container">
      <div className="vehicles-header">
        <h1>รถของบริษัท</h1>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'ปิด' : '+ เพิ่มรถใหม่'}
        </button>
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
      {showForm && (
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

            <div className="form-row">
              <div className="form-group">
                <label>วันที่ซื้อ</label>
                <input
                  type="date"
                  name="purchase_date"
                  value={formData.purchase_date}
                  onChange={handleInputChange}
                  disabled={formLoading}
                />
              </div>

              <div className="form-group">
                <label>ราคาซื้อ (บาท)</label>
                <input
                  type="number"
                  name="purchase_cost"
                  value={formData.purchase_cost}
                  onChange={handleInputChange}
                  placeholder="0"
                  min="0"
                  disabled={formLoading}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>หมดอายุภาษี</label>
                <input
                  type="date"
                  name="tax_expiry"
                  value={formData.tax_expiry}
                  onChange={handleInputChange}
                  disabled={formLoading}
                />
              </div>

              <div className="form-group">
                <label>หมดอายุประกันภัย</label>
                <input
                  type="date"
                  name="insurance_expiry_liability"
                  value={formData.insurance_expiry_liability}
                  onChange={handleInputChange}
                  disabled={formLoading}
                />
              </div>

              <div className="form-group">
                <label>หมดอายุประกันพรบ</label>
                <input
                  type="date"
                  name="insurance_expiry_prb"
                  value={formData.insurance_expiry_prb}
                  onChange={handleInputChange}
                  disabled={formLoading}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>หมดอายุประกัน (เก่า)</label>
                <input
                  type="date"
                  name="insurance_expiry"
                  value={formData.insurance_expiry}
                  onChange={handleInputChange}
                  disabled={formLoading}
                />
              </div>
            </div>

            <div className="form-group">
              <label>หมายเหตุ</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                placeholder="หมายเหตุเพิ่มเติมเกี่ยวกับรถ..."
                rows={3}
                disabled={formLoading}
              />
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

        {!loading && filteredVehicles.length === 0 && vehicles.length > 0 && (
          <div className="empty-state">
            <p>ไม่พบผลการค้นหา</p>
          </div>
        )}

        {!loading && vehicles.length === 0 && (
          <div className="empty-state">
            <p>ไม่มีข้อมูลรถ</p>
          </div>
        )}

        {!loading && filteredVehicles.length > 0 && (
          <>
            <div className="vehicles-grid">
              {filteredVehicles.map((vehicle: CompanyVehicle) => (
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

                    {vehicle.purchase_date && (
                      <div className="info-row">
                        <span className="label">วันที่ซื้อ:</span>
                        <span className="value">{new Date(vehicle.purchase_date).toLocaleDateString('th-TH')}</span>
                      </div>
                    )}

                    {vehicle.purchase_cost && (
                      <div className="info-row">
                        <span className="label">ราคาซื้อ:</span>
                        <span className="value">{vehicle.purchase_cost.toLocaleString('th-TH')} บาท</span>
                      </div>
                    )}

                    {vehicle.tax_expiry && (
                      <div className="info-row">
                        <span className="label">หมดอายุภาษี:</span>
                        <span className="value">{new Date(vehicle.tax_expiry).toLocaleDateString('th-TH')}</span>
                      </div>
                    )}

                    {vehicle.insurance_expiry_liability && (
                      <div className="info-row">
                        <span className="label">หมดอายุประกันภัย:</span>
                        <span className="value">{new Date(vehicle.insurance_expiry_liability).toLocaleDateString('th-TH')}</span>
                      </div>
                    )}

                    {vehicle.insurance_expiry_prb && (
                      <div className="info-row">
                        <span className="label">หมดอายุประกันพรบ:</span>
                        <span className="value">{new Date(vehicle.insurance_expiry_prb).toLocaleDateString('th-TH')}</span>
                      </div>
                    )}

                    {vehicle.insurance_expiry && (
                      <div className="info-row">
                        <span className="label">ประกัน (เก่า):</span>
                        <span className="value">{new Date(vehicle.insurance_expiry).toLocaleDateString('th-TH')}</span>
                      </div>
                    )}

                    {vehicle.notes && (
                      <div className="info-row">
                        <span className="label">หมายเหตุ:</span>
                        <span className="value">{vehicle.notes}</span>
                      </div>
                    )}
                  </div>

                  <div className="card-footer">
                    <a href="/maintenance" className="btn-link">
                      ประวัติซ่อม
                    </a>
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
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="pagination">
              <button
                onClick={() => setOffset(Math.max(0, offset - limit))}
                disabled={offset === 0}
                className="btn-pagination"
              >
                ← ก่อนหน้า
              </button>
              <span className="pagination-info">
                หน้า {currentPage} จาก {totalPages || 1}
              </span>
              <button
                onClick={() => setOffset(offset + limit)}
                disabled={offset + limit >= total}
                className="btn-pagination"
              >
                ถัดไป →
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
