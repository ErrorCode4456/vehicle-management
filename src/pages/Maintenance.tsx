import React, { useState, useEffect } from 'react'
import Swal from 'sweetalert2'
import { useAuth } from '../contexts/AuthContext'
import { maintenanceService } from '../services/maintenance'
import { vehicleService } from '../services/vehicle'
import { storageService } from '../services/storage'
import { MaintenanceLog, Vehicle } from '../types'
import '../styles/Maintenance.css'

export const Maintenance: React.FC = () => {
  const { isAdmin, isTechnician } = useAuth()
  const [logs, setLogs] = useState<MaintenanceLog[]>([])
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [selectedLog, setSelectedLog] = useState<MaintenanceLog | null>(null)
  const [filterVehicle, setFilterVehicle] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [formLoading, setFormLoading] = useState(false)
  const [showDetail, setShowDetail] = useState(false)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    vehicle_id: '',
    plate_no: '',
    brand: '',
    model: '',
    description: '',
    cost: 0,
    mileage: 0,
    status: 'pending' as MaintenanceLog['status'],
    date_in: '',
    date_out: '',
    technician_name: '',
    organization_name: '',
    attachments: [] as File[],
  })

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      setError(null)

      try {
        // Load vehicles
        const vehiclesRes = await vehicleService.getVehicles(100)
        if (vehiclesRes.success) {
          setVehicles(vehiclesRes.data)
        }

        // Load maintenance logs - get all logs
        if (filterVehicle) {
          const logsRes = await maintenanceService.getMaintenanceLogs(filterVehicle, 100)
          if (logsRes.success) {
            setLogs(logsRes.data)
          }
        } else {
          // Load all logs (not just pending)
          const logsRes = await maintenanceService.getAllMaintenanceLogs(100)
          if (logsRes.success) {
            setLogs(logsRes.data)
          } else {
            // Fallback to pending if getAllMaintenanceLogs doesn't exist
            const fallbackRes = await maintenanceService.getPendingMaintenance()
            if (fallbackRes.success) {
              setLogs(fallbackRes.data)
            }
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error loading data')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [filterVehicle])

  // ✅ Listen for admin notifications - both from storage and on page load
  useEffect(() => {
    if (!isAdmin) return

    const checkAndShowNotifications = async () => {
      const notifications = JSON.parse(localStorage.getItem('adminNotifications') || '[]')
      const unreadNotifications = notifications.filter((n: any) => !n.read)
      
      if (unreadNotifications.length > 0) {
        const latestNotif = unreadNotifications[0]
        
        await Swal.fire({
          title: 'รายงานใหม่',
          text: latestNotif.message,
          icon: 'info',
          confirmButtonText: 'ดู',
          confirmButtonColor: '#3b82f6',
        })
        
        // ทำเครื่องหมายว่าอ่านแล้ว
        latestNotif.read = true
        localStorage.setItem('adminNotifications', JSON.stringify(notifications))
      }
    }

    // Check on mount
    checkAndShowNotifications()

    // Listen to storage changes from other tabs
    const handleNotification = (e: StorageEvent) => {
      if (e.key === 'adminNotificationTrigger') {
        checkAndShowNotifications()
      }
    }

    window.addEventListener('storage', handleNotification)
    return () => window.removeEventListener('storage', handleNotification)
  }, [isAdmin])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    
    // Handle file input
    if (name === 'attachments' && e.target instanceof HTMLInputElement && e.target.type === 'file') {
      const files = e.target.files
      setFormData({
        ...formData,
        attachments: files ? Array.from(files) : [],
      })
      return
    }
    
    setFormData({
      ...formData,
      [name]: name === 'cost' || name === 'mileage' ? parseFloat(value) || 0 : value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)
    setFormLoading(true)

    try {
      if (!formData.plate_no.trim()) {
        throw new Error('กรุณากรอกทะเบียน')
      }
      if (!formData.brand.trim()) {
        throw new Error('กรุณากรอกยี่ห้อ')
      }
      if (!formData.model.trim()) {
        throw new Error('กรุณากรอกรุ่น')
      }
      if (!formData.date_in.trim()) {
        throw new Error('กรุณากรอกวันที่รับรถเข้า')
      }

      // Find vehicle_id from plate_no หรือสร้างรถใหม่
      let vehicleId = null
      let vehicle = vehicles.find(v => v.plate_no === formData.plate_no.trim())
      
      // แมป maintenance status เป็น vehicle status
      const mapMaintenanceStatusToVehicleStatus = (maintenanceStatus: string): 'active' | 'maintenance' | 'inactive' => {
        switch (maintenanceStatus) {
          case 'pending':
            return 'inactive'  // waiting/pending
          case 'in_progress':
            return 'maintenance'
          case 'done':
            return 'active'
          default:
            return 'active'
        }
      }
      
      // ถ้าไม่มีรถในระบบ ให้สร้างรถใหม่อัตโนมัติ
      if (!vehicle) {
        try {
          const vehicleStatus = mapMaintenanceStatusToVehicleStatus(formData.status)
          const createVehicleResult = await vehicleService.createVehicle({
            plate_no: formData.plate_no,
            brand: formData.brand,
            model: formData.model,
            vehicle_type: formData.brand || 'unknown',
            province: '',
            status: vehicleStatus,
            current_mileage: formData.mileage || 0,
          })
          if (createVehicleResult.success && createVehicleResult.data) {
            vehicleId = createVehicleResult.data.id
          }
        } catch (err) {
          console.warn('ไม่สามารถสร้างรถอัตโนมัติ:', err)
        }
      } else {
        vehicleId = vehicle.id
      }

      const dataToSubmit = {
        vehicle_id: vehicleId,
        plate_no: formData.plate_no,
        brand: formData.brand,
        model: formData.model,
        description: formData.description,
        cost: formData.cost,
        mileage: formData.mileage,
        status: formData.status,
        ...(formData.date_in ? { date_in: formData.date_in } : {}),
        ...(formData.date_out ? { date_out: formData.date_out } : {}),
        ...(formData.technician_name ? { technician_name: formData.technician_name } : {}),
        ...(formData.organization_name ? { organization_name: formData.organization_name } : {}),
      }

      let maintenanceId = selectedLog?.id || null

      if (selectedLog) {
        // Update
        const result = await maintenanceService.updateMaintenance(selectedLog.id, dataToSubmit)
        if (!result.success) {
          throw new Error(result.error || 'ไม่สามารถอัปเดต')
        }
        maintenanceId = selectedLog.id
        
        // Update vehicle status ด้วย (ต้องใช้ selectedLog.vehicle_id ถ้า vehicleId ยังไม่มี)
        const targetVehicleId = vehicleId || selectedLog.vehicle_id
        if (targetVehicleId) {
          const vehicleStatus = mapMaintenanceStatusToVehicleStatus(formData.status)
          console.log('Updating vehicle:', targetVehicleId, 'with status:', vehicleStatus, 'from maintenance status:', formData.status)
          const updateResult = await vehicleService.updateVehicle(targetVehicleId, {
            plate_no: formData.plate_no,
            brand: formData.brand,
            model: formData.model,
            vehicle_type: formData.brand || 'unknown',
            province: '',
            status: vehicleStatus,
            current_mileage: formData.mileage || 0,
          })
          if (!updateResult.success) {
            console.warn('ไม่สามารถอัปเดต vehicle status:', updateResult.error)
          }
        }
      } else {
        // Create
        const result = await maintenanceService.createMaintenance(dataToSubmit)
        if (!result.success) {
          throw new Error(result.error || 'ไม่สามารถเพิ่มข้อมูล')
        }
        maintenanceId = result.data?.id || null
      }

      // อัปโหลดรูปถ้ามี
      if (maintenanceId && formData.attachments.length > 0) {
        try {
          const uploadedUrls: string[] = []
          for (const file of formData.attachments) {
            const uploadResult = await storageService.uploadAttachment(file, maintenanceId)
            if (uploadResult.url) {
              uploadedUrls.push(uploadResult.url)
            } else if (uploadResult.error) {
              console.warn('ไม่สามารถอัปโหลดรูป:', uploadResult.error)
            }
          }
          
          if (uploadedUrls.length > 0) {
            // บันทึก URLs ลงฐานข้อมูล
            await maintenanceService.updateMaintenance(maintenanceId, {
              attachment_urls: uploadedUrls,
            } as any)
          }
        } catch (err) {
          console.warn('Error uploading attachments:', err)
        }
      }

      setFormData({
        vehicle_id: '',
        plate_no: '',
        brand: '',
        model: '',
        description: '',
        cost: 0,
        mileage: 0,
        status: 'pending' as MaintenanceLog['status'],
        date_in: '',
        date_out: '',
        technician_name: '',
        organization_name: '',
        attachments: [],
      })
      setShowForm(false)
      setSelectedLog(null)

      // Reload vehicles list และ set trigger
      const vehiclesRes = await vehicleService.getVehicles(100)
      if (vehiclesRes.success) {
        setVehicles(vehiclesRes.data)
      }

      // Trigger vehicles page to refetch
      localStorage.setItem('vehiclesRefreshTrigger', Date.now().toString())

      // Reload maintenance logs
      if (filterVehicle) {
        const logsRes = await maintenanceService.getMaintenanceLogs(filterVehicle, 100)
        if (logsRes.success) {
          setLogs(logsRes.data)
        }
      } else {
        const logsRes = await maintenanceService.getAllMaintenanceLogs(100)
        if (logsRes.success) {
          setLogs(logsRes.data)
        } else {
          const fallbackRes = await maintenanceService.getPendingMaintenance()
          if (fallbackRes.success) {
            setLogs(fallbackRes.data)
          }
        }
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Error')
    } finally {
      setFormLoading(false)
    }
  }

  const handleEdit = (log: MaintenanceLog) => {
    const vehicle = log.vehicle_id ? vehicles.find(v => v.id === log.vehicle_id) : null
    setSelectedLog(log)
    setFormData({
      vehicle_id: log.vehicle_id || '',
      plate_no: log.plate_no || vehicle?.plate_no || '',
      brand: log.brand || vehicle?.brand || '',
      model: log.model || vehicle?.model || '',
      description: log.description,
      cost: log.cost,
      mileage: log.mileage || 0,
      status: log.status,
      date_in: (log as any).date_in || '',
      date_out: (log as any).date_out || '',
      technician_name: (log as any).technician_name || '',
      organization_name: (log as any).organization_name || '',
      attachments: [],
    })
    setShowForm(true)
  }

  const handleViewDetail = (log: MaintenanceLog) => {
    setSelectedLog(log)
    setShowDetail(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('ยืนยันการลบ?')) return

    try {
      const result = await maintenanceService.deleteMaintenance(id)
      if (!result.success) {
        alert('ไม่สามารถลบ: ' + result.error)
        return
      }

      // Reload
      if (filterVehicle) {
        const logsRes = await maintenanceService.getMaintenanceLogs(filterVehicle, 100)
        if (logsRes.success) {
          setLogs(logsRes.data)
        }
      }
    } catch (err) {
      alert('Error: ' + (err instanceof Error ? err.message : 'Unknown'))
    }
  }

  const handleSendReport = async (log: MaintenanceLog) => {
    // ตรวจสอบ status ต้องเป็น done เท่านั้น
    if (log.status !== 'done') {
      alert('สามารถส่งรายงานได้เฉพาะเมื่อการซ่อมเสร็จสิ้นเท่านั้น')
      return
    }

    try {
      // เก็บข้อมูลรายงานใน localStorage
      const reportData = {
        maintenance_id: log.id,
        vehicle: getVehicleName(log.vehicle_id, log),
        plate_no: log.plate_no || '',
        brand: log.brand || '',
        model: log.model || '',
        description: log.description,
        status: log.status,
        cost: log.cost,
        mileage: log.mileage || 0,
        date_in: (log as any).date_in || '',
        date_out: (log as any).date_out || '',
        technician_name: (log as any).technician_name || '',
        organization_name: (log as any).organization_name || '',
        attachment_urls: (log as any).attachment_urls || (log as any).attachment_url ? [(log as any).attachment_url] : [],
        created_at: log.created_at,
      }

      // บันทึกใน localStorage
      const reports = JSON.parse(localStorage.getItem('submittedReports') || '[]')
      reports.push(reportData)
      localStorage.setItem('submittedReports', JSON.stringify(reports))

      // ✅ ส่ง notification ให้ admin
      const adminNotifications = JSON.parse(localStorage.getItem('adminNotifications') || '[]')
      adminNotifications.push({
        id: Date.now(),
        type: 'new_report',
        message: `มีรายงานใหม่จาก ${(log as any).technician_name || 'ช่าง'}: ${log.plate_no}`,
        reportData: reportData,
        timestamp: new Date().toISOString(),
        read: false,
      })
      localStorage.setItem('adminNotifications', JSON.stringify(adminNotifications))

      // ตั้ง flag เพื่อให้ Reports page รีเฟรช
      localStorage.setItem('reportsRefreshTrigger', Date.now().toString())
      // ตั้ง flag เพื่อให้ admin's maintenance page รับ notification
      localStorage.setItem('adminNotificationTrigger', Date.now().toString())

      setShowDetail(false)
      alert('ส่งรายงานเสร็จสิ้น')
      
      // เปลี่ยนไปหน้า Reports ของ technician
      window.location.href = '/technician/reports'
    } catch (err) {
      alert('Error: ' + (err instanceof Error ? err.message : 'Unknown'))
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setSelectedLog(null)
    setFormData({
      vehicle_id: '',
      plate_no: '',
      brand: '',
      model: '',
      description: '',
      cost: 0,
      mileage: 0,
      status: 'pending' as MaintenanceLog['status'],
      date_in: '',
      date_out: '',
      technician_name: '',
      organization_name: '',
      attachments: [],
    })
    setFormError(null)
  }

  const getStatusBadge = (status: string) => {
    const badges: Record<string, string> = {
      pending: 'รอดำเนินการ',
      in_progress: 'กำลังดำเนินการ',
      done: 'เสร็จสิ้น',
    }
    return badges[status] || status
  }

  const getVehicleName = (vehicleId: string | null, log?: MaintenanceLog) => {
    if (!vehicleId) {
      // ถ้าไม่มี vehicle_id ให้ใช้ข้อมูลจาก log
      if (log?.plate_no) {
        return `${log.plate_no} ${log.brand ? '(' + log.brand + ' ' + log.model + ')' : ''}`
      }
      return 'ไม่มีข้อมูลรถ'
    }
    const vehicle = vehicles.find((v) => v.id === vehicleId)
    return vehicle ? `${vehicle.plate_no} (${vehicle.brand} ${vehicle.model})` : vehicleId
  }

  // Filter logs by search + status
  const filteredLogs = logs.filter((log) => {
    const matchesStatus = filterStatus ? log.status === filterStatus : true
    const matchesSearch = searchQuery
      ? getVehicleName(log.vehicle_id, log).toLowerCase().includes(searchQuery.toLowerCase()) ||
        (log.plate_no?.toLowerCase() ?? '').includes(searchQuery.toLowerCase()) ||
        (log.description?.toLowerCase() ?? '').includes(searchQuery.toLowerCase())
      : true
    return matchesStatus && matchesSearch
  })

  return (
    <div className="maintenance-container">
      <div className="maintenance-header">
        <h1>ประวัติซ่อม</h1>
        {(isAdmin || isTechnician) && (
          <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'ปิด' : '+ บันทึกการซ่อม'}
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="filters">
        <div className="filter-group">
          <label>รถ</label>
          <select value={filterVehicle} onChange={(e) => setFilterVehicle(e.target.value)}>
            <option value="">ทั้งหมด</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.plate_no} - {v.brand} {v.model}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>สถานะ</label>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">ทั้งหมด</option>
            <option value="pending">รอดำเนินการ</option>
            <option value="in_progress">กำลังดำเนินการ</option>
            <option value="done">เสร็จสิ้น</option>
          </select>
        </div>
      </div>

      {/* Add/Edit Form */}
      {showForm && (isAdmin || isTechnician) && (
        <div className="form-container">
          <h2>{selectedLog ? 'แก้ไขการซ่อม' : 'บันทึกการซ่อมใหม่'}</h2>

          {formError && <div className="error-message">{formError}</div>}

          <form onSubmit={handleSubmit} className="maintenance-form">
            {/* Top row: วันที่รับรถเข้า and ชื่อหน่วยงาน (required fields) */}
            <div className="form-row">
              <div className="form-group">
                <label>วันที่รับรถเข้า <span className="required-asterisk">*</span></label>
                <input
                  type="date"
                  name="date_in"
                  value={formData.date_in}
                  onChange={handleInputChange}
                  required
                  disabled={formLoading}
                />
              </div>

              <div className="form-group">
                <label>ชื่อหน่วยงาน <span className="required-asterisk">*</span></label>
                <input
                  type="text"
                  name="organization_name"
                  value={formData.organization_name}
                  onChange={handleInputChange}
                  placeholder="เช่น โรงซ่อมแห่งที่ 1"
                  disabled={formLoading}
                />
              </div>
            </div>

            {/* Vehicle info row */}
            <div className="form-row">
              <div className="form-group">
                <label>ทะเบียน <span className="required-asterisk">*</span></label>
                <input
                  type="text"
                  name="plate_no"
                  value={formData.plate_no}
                  onChange={handleInputChange}
                  placeholder="เช่น 1กค 1234"
                  required
                  disabled={formLoading}
                />
              </div>

              <div className="form-group">
                <label>ยี่ห้อ <span className="required-asterisk">*</span></label>
                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleInputChange}
                  placeholder="เช่น Toyota"
                  required
                  disabled={formLoading}
                />
              </div>

              <div className="form-group">
                <label>รุ่น <span className="required-asterisk">*</span></label>
                <input
                  type="text"
                  name="model"
                  value={formData.model}
                  onChange={handleInputChange}
                  placeholder="เช่น Camry"
                  required
                  disabled={formLoading}
                />
              </div>
            </div>

            <div className="form-group">
              <label>รายละเอียดการซ่อม</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="อธิบายการซ่อม..."
                rows={4}
                disabled={formLoading}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>ค่าใช้จ่าย (บาท)</label>
                <input
                  type="number"
                  name="cost"
                  value={formData.cost}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  disabled={formLoading}
                />
              </div>

              <div className="form-group">
                <label>ระยะทาง (กม.)</label>
                <input
                  type="number"
                  name="mileage"
                  value={formData.mileage}
                  onChange={handleInputChange}
                  min="0"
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
                  <option value="pending">รอดำเนินการ</option>
                  <option value="in_progress">กำลังดำเนินการ</option>
                  <option value="done">เสร็จสิ้น</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>วันที่ส่งรถออก</label>
                <input
                  type="date"
                  name="date_out"
                  value={formData.date_out}
                  onChange={handleInputChange}
                  disabled={formLoading}
                />
              </div>

              <div className="form-group">
                <label>ช่างซ่อม</label>
                <input
                  type="text"
                  name="technician_name"
                  value={formData.technician_name}
                  onChange={handleInputChange}
                  placeholder="ชื่อช่างซ่อม"
                  disabled={formLoading}
                />
              </div>

              <div className="form-group">
                <label>แนบรูปภาพ</label>
                <input
                  type="file"
                  name="attachments"
                  onChange={handleInputChange}
                  accept="image/*"
                  multiple
                  disabled={formLoading}
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary" disabled={formLoading}>
                {formLoading ? 'กำลังบันทึก...' : selectedLog ? 'บันทึกการแก้ไข' : 'บันทึก'}
              </button>
              <button type="button" className="btn-secondary" onClick={handleCancel} disabled={formLoading}>
                ยกเลิก
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search and Filters */}
      <div className="search-filter-container">
        <div className="search-input-group">
          <input
            type="text"
            className="search-input"
            placeholder="ค้นหาชื่อรถ ทะเบียน หรือรายละเอียด..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <label>สถานะ</label>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">ทั้งหมด</option>
            <option value="pending">รอดำเนินการ</option>
            <option value="in_progress">กำลังดำเนินการ</option>
            <option value="done">เสร็จสิ้น</option>
          </select>
        </div>
      </div>

      {/* Maintenance List */}
      <div className="maintenance-list">
        {loading && <div className="loading">กำลังโหลด...</div>}

        {error && <div className="error-message">{error}</div>}

        {!loading && filteredLogs.length === 0 && (
          <div className="empty-state">
            <p>ไม่มีข้อมูลการซ่อม</p>
          </div>
        )}

        {!loading && filteredLogs.length > 0 && (
          <>
            {/* Desktop Table View */}
            <div className="maintenance-table desktop-view">
              <table>
                <colgroup>
                  <col style={{ width: '15%' }} />
                  <col style={{ width: '12%' }} />
                  <col style={{ width: '8%' }} />
                  <col style={{ width: '11%' }} />
                  <col style={{ width: '10%' }} />
                  <col style={{ width: '9%' }} />
                  {isTechnician && <col style={{ width: '15%' }} />}
                </colgroup>
                <thead>
                  <tr>
                    <th>รถ</th>
                    <th>รายละเอียด</th>
                    <th>สถานะ</th>
                    <th>ค่าใช้จ่าย</th>
                    <th>ระยะทาง</th>
                    <th>วันที่</th>
                    {isTechnician && <th>การดำเนินการ</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="vehicle-name">{getVehicleName(log.vehicle_id, log)}</td>
                      <td className="description">{log.description}</td>
                      <td className="status">{getStatusBadge(log.status)}</td>
                      <td className="cost">{log.cost.toLocaleString('th-TH')} บาท</td>
                      <td className="mileage">{log.mileage ? log.mileage.toLocaleString('th-TH') : '-'} กม.</td>
                      <td className="date">{new Date(log.created_at).toLocaleDateString('th-TH')}</td>
                      {isTechnician && (
                        <td className="actions">
                          <button onClick={() => handleViewDetail(log)} className="btn-link">
                            ดู
                          </button>
                          <button 
                            onClick={() => handleSendReport(log)} 
                            className="btn-link btn-success"
                            disabled={log.status !== 'done'}
                            title={log.status !== 'done' ? 'กดได้เมื่อการซ่อมเสร็จสิ้น' : ''}
                          >
                            ส่งรายงาน
                          </button>
                          <button onClick={() => handleEdit(log)} className="btn-link">
                            แก้ไข
                          </button>
                          {isAdmin && (
                            <button onClick={() => handleDelete(log.id)} className="btn-link btn-danger">
                              ลบ
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="maintenance-cards mobile-view">
              {filteredLogs.map((log) => (
                <div key={log.id} className="maintenance-card">
                  <div className="card-header">
                    <h3>{getVehicleName(log.vehicle_id, log)}</h3>
                    {getStatusBadge(log.status)}
                  </div>
                  <div className="card-body">
                    <div className="info-row">
                      <span className="label">รายละเอียด:</span>
                      <span className="value">{log.description}</span>
                    </div>
                    <div className="info-row">
                      <span className="label">ค่าใช้จ่าย:</span>
                      <span className="value">{log.cost.toLocaleString('th-TH')} บาท</span>
                    </div>
                    <div className="info-row">
                      <span className="label">ระยะทาง:</span>
                      <span className="value">{log.mileage ? log.mileage.toLocaleString('th-TH') : '-'} กม.</span>
                    </div>
                    <div className="info-row">
                      <span className="label">วันที่:</span>
                      <span className="value">{new Date(log.created_at).toLocaleDateString('th-TH')}</span>
                    </div>
                  </div>
                  {isTechnician && (
                    <div className="card-footer">
                      <button onClick={() => handleViewDetail(log)} className="btn-link">
                        ดู
                      </button>
                      <button 
                        onClick={() => handleSendReport(log)} 
                        className="btn-link btn-success"
                        disabled={log.status !== 'done'}
                      >
                        ส่งรายงาน
                      </button>
                      <button onClick={() => handleEdit(log)} className="btn-link">
                        แก้ไข
                      </button>
                      {isAdmin && (
                        <button onClick={() => handleDelete(log.id)} className="btn-link btn-danger">
                          ลบ
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Detail Modal */}
      {showDetail && selectedLog && (
        <div className="modal-overlay" onClick={() => setShowDetail(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>รายละเอียดการซ่อม</h2>
              <button onClick={() => setShowDetail(false)} className="btn-close">×</button>
            </div>

            <div className="modal-body">
              <div className="detail-grid">
                <div className="detail-item">
                  <label>รถที่เลือก</label>
                  <p>{getVehicleName(selectedLog.vehicle_id, selectedLog)}</p>
                </div>

                <div className="detail-item">
                  <label>วันที่บันทึก</label>
                  <p>{new Date(selectedLog.created_at).toLocaleDateString('th-TH', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}</p>
                </div>

                <div className="detail-item full-width">
                  <label>รายละเอียดการซ่อม</label>
                  <p className="detail-description">{selectedLog.description}</p>
                </div>

                <div className="detail-item">
                  <label>สถานะ</label>
                  <p>{getStatusBadge(selectedLog.status)}</p>
                </div>

                <div className="detail-item">
                  <label>ค่าใช้จ่าย</label>
                  <p className="detail-cost">{selectedLog.cost.toLocaleString('th-TH')} บาท</p>
                </div>

                <div className="detail-item">
                  <label>ระยะทาง</label>
                  <p>{selectedLog.mileage ? selectedLog.mileage.toLocaleString('th-TH') : '-'} กม.</p>
                </div>

                {(selectedLog as any).date_in && (
                  <div className="detail-item">
                    <label>วันที่รับรถเข้า</label>
                    <p>{new Date((selectedLog as any).date_in).toLocaleDateString('th-TH')}</p>
                  </div>
                )}

                {(selectedLog as any).date_out && (
                  <div className="detail-item">
                    <label>วันที่ส่งรถออก</label>
                    <p>{new Date((selectedLog as any).date_out).toLocaleDateString('th-TH')}</p>
                  </div>
                )}

                {(selectedLog as any).technician_name && (
                  <div className="detail-item">
                    <label>ช่างซ่อม</label>
                    <p>{(selectedLog as any).technician_name}</p>
                  </div>
                )}

                {(selectedLog as any).organization_name && (
                  <div className="detail-item">
                    <label>ชื่อหน่วยงาน</label>
                    <p>{(selectedLog as any).organization_name}</p>
                  </div>
                )}

                {((selectedLog as any).attachment_urls && (selectedLog as any).attachment_urls.length > 0) && (
                  <div className="detail-item full-width">
                    <label>รูปภาพ</label>
                    <div className="detail-images">
                      {((selectedLog as any).attachment_urls as string[]).map((url, index) => (
                        <img 
                          key={index}
                          src={url} 
                          alt={`Maintenance attachment ${index + 1}`} 
                          className="detail-image clickable"
                          onClick={() => setSelectedImage(url)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {((selectedLog as any).attachment_url && !(selectedLog as any).attachment_urls) && (
                  <div className="detail-item full-width">
                    <label>รูปภาพ</label>
                    <img 
                      src={(selectedLog as any).attachment_url} 
                      alt="Maintenance attachment" 
                      className="detail-image clickable"
                      onClick={() => setSelectedImage((selectedLog as any).attachment_url)}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button onClick={() => setShowDetail(false)} className="btn-secondary">
                ปิด
              </button>
              {isTechnician && (
                <button onClick={() => {
                  setShowDetail(false)
                  handleEdit(selectedLog)
                }} className="btn-primary">
                  แก้ไข
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Image Lightbox */}
      {selectedImage && (
        <div className="lightbox-overlay" onClick={() => setSelectedImage(null)}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setSelectedImage(null)} className="btn-close-lightbox">×</button>
            <img src={selectedImage} alt="Full size" className="lightbox-image" />
          </div>
        </div>
      )}
    </div>
  )
}
