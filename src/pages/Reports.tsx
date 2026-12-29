import React, { useEffect, useState } from 'react'
import Swal from 'sweetalert2'
import * as XLSX from 'xlsx'
import { reportsService, SubmittedReport } from '../services/reports'
import '../styles/Reports.css'

// @ts-ignore
import html2pdf from 'html2pdf.js'

export const Reports: React.FC = () => {
  const [submittedReports, setSubmittedReports] = useState<SubmittedReport[]>([])
  const [selectedReport, setSelectedReport] = useState<SubmittedReport | null>(null)
  const [selectedReports, setSelectedReports] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadReports = async () => {
      try {
        const result = await reportsService.getAllReports()
        if (result.success) {
          setSubmittedReports(result.data || [])
        }
      } catch (err) {
        console.error('Error loading reports:', err)
      } finally {
        setLoading(false)
      }
    }

    loadReports()

    // Listen to localStorage changes
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'reportsRefreshTrigger') {
        loadReports()
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  const handleSelectReport = (id: string) => {
    const newSelected = new Set(selectedReports)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedReports(newSelected)
  }

  const handleSelectAll = () => {
    if (selectedReports.size === submittedReports.length) {
      setSelectedReports(new Set())
    } else {
      setSelectedReports(new Set(submittedReports.map((r) => r.id || '')))
    }
  }

  const handleDeleteReport = async (reportId: string) => {
    const result = await Swal.fire({
      title: 'ลบรายงาน',
      text: 'ยืนยันการลบรายงานนี้?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'ลบ',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#ef4444',
    })

    if (!result.isConfirmed) return

    try {
      const deleteResult = await reportsService.deleteReport(reportId)
      if (!deleteResult.success) {
        throw new Error(deleteResult.error || 'ไม่สามารถลบรายงาน')
      }

      // Reload reports
      const loadResult = await reportsService.getAllReports()
      if (loadResult.success) {
        setSubmittedReports(loadResult.data || [])
      }
      setSelectedReport(null)

      await Swal.fire({
        title: 'สำเร็จ',
        text: 'ลบรายงานเสร็จแล้ว',
        icon: 'success',
        confirmButtonText: 'ตกลง',
        confirmButtonColor: '#10b981',
      })
    } catch (err) {
      await Swal.fire({
        title: 'ผิดพลาด',
        text: err instanceof Error ? err.message : 'ไม่สามารถลบรายงาน',
        icon: 'error',
        confirmButtonText: 'ตกลง',
        confirmButtonColor: '#ef4444',
      })
    }
  }

  const handleDeleteSelected = async () => {
    if (selectedReports.size === 0) {
      await Swal.fire({
        title: 'ไม่มีรายงาน',
        text: 'กรุณาเลือกรายงานที่ต้องการลบ',
        icon: 'warning',
        confirmButtonText: 'ตกลง',
      })
      return
    }

    const result = await Swal.fire({
      title: 'ลบรายงาน',
      text: `ยืนยันการลบ ${selectedReports.size} รายงาน?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'ลบ',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#ef4444',
    })

    if (!result.isConfirmed) return

    try {
      const deleteResult = await reportsService.deleteMultipleReports(Array.from(selectedReports))
      if (!deleteResult.success) {
        throw new Error(deleteResult.error || 'ไม่สามารถลบรายงาน')
      }

      // Reload reports
      const loadResult = await reportsService.getAllReports()
      if (loadResult.success) {
        setSubmittedReports(loadResult.data || [])
      }
      setSelectedReports(new Set())

      await Swal.fire({
        title: 'สำเร็จ',
        text: 'ลบรายงานเสร็จแล้ว',
        icon: 'success',
        confirmButtonText: 'ตกลง',
        confirmButtonColor: '#10b981',
      })
    } catch (err) {
      await Swal.fire({
        title: 'ผิดพลาด',
        text: err instanceof Error ? err.message : 'ไม่สามารถลบรายงาน',
        icon: 'error',
        confirmButtonText: 'ตกลง',
        confirmButtonColor: '#ef4444',
      })
    }
  }

  const exportToExcel = () => {
    if (selectedReports.size === 0) {
      alert('กรุณาเลือกรายงานที่ต้องการ export')
      return
    }

    const selectedData = submittedReports.filter(r => selectedReports.has(r.id || ''))

    const wsData = [
      ['ชื่อรถ', 'ทะเบียนรถ', 'หน่วยงาน', 'วันที่เข้า', 'วันที่ออก', 'ช่างซ่อม', 'รายละเอียด', 'ค่าใช้จ่าย', 'ระยะทาง'],
      ...selectedData.map(report => [
        `${report.brand} ${report.model}`,
        report.plate_no,
        report.organization_name || '-',
        report.date_in ? new Date(report.date_in).toLocaleDateString('th-TH') : '-',
        report.date_out ? new Date(report.date_out).toLocaleDateString('th-TH') : '-',
        report.technician_name || '-',
        report.description,
        report.cost.toLocaleString('th-TH'),
        report.mileage.toLocaleString('th-TH'),
      ])
    ]

    const ws = XLSX.utils.aoa_to_sheet(wsData)
    ws['!cols'] = [
      { wch: 20 },
      { wch: 15 },
      { wch: 20 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 },
      { wch: 30 },
      { wch: 12 },
      { wch: 12 },
    ]

    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'รายงาน')
    XLSX.writeFile(wb, `รายงานการซ่อม_${new Date().toLocaleDateString('th-TH')}.xlsx`)
  }

  const exportToPDF = () => {
    if (selectedReports.size === 0) {
      alert('กรุณาเลือกรายงานที่ต้องการ export')
      return
    }

    const selectedData = submittedReports.filter(r => selectedReports.has(r.id || ''))

    const element = document.createElement('div')
    element.innerHTML = `
      <div style="padding: 20px; font-family: Arial, sans-serif;">
        <h1 style="text-align: center; margin-bottom: 10px;">รายงานการซ่อมรถ</h1>
        <div style="text-align: right; margin-bottom: 20px; font-size: 12px;">
          วันที่สร้าง: ${new Date().toLocaleDateString('th-TH')}
        </div>
        
        <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
          <thead>
            <tr>
              <th style="background: #3B82F6; color: white; padding: 10px; text-align: left; border: 1px solid #3B82F6;">ชื่อรถ</th>
              <th style="background: #3B82F6; color: white; padding: 10px; text-align: left; border: 1px solid #3B82F6;">ทะเบียน</th>
              <th style="background: #3B82F6; color: white; padding: 10px; text-align: left; border: 1px solid #3B82F6;">หน่วยงาน</th>
              <th style="background: #3B82F6; color: white; padding: 10px; text-align: left; border: 1px solid #3B82F6;">วันเข้า</th>
              <th style="background: #3B82F6; color: white; padding: 10px; text-align: left; border: 1px solid #3B82F6;">วันออก</th>
              <th style="background: #3B82F6; color: white; padding: 10px; text-align: left; border: 1px solid #3B82F6;">ค่าใช้จ่าย</th>
            </tr>
          </thead>
          <tbody>
            ${selectedData.map(report => `
              <tr>
                <td style="padding: 10px; border: 1px solid #ddd;">${report.brand} ${report.model}</td>
                <td style="padding: 10px; border: 1px solid #ddd;">${report.plate_no}</td>
                <td style="padding: 10px; border: 1px solid #ddd;">${report.organization_name || '-'}</td>
                <td style="padding: 10px; border: 1px solid #ddd;">${report.date_in ? new Date(report.date_in).toLocaleDateString('th-TH') : '-'}</td>
                <td style="padding: 10px; border: 1px solid #ddd;">${report.date_out ? new Date(report.date_out).toLocaleDateString('th-TH') : '-'}</td>
                <td style="padding: 10px; border: 1px solid #ddd;">${report.cost.toLocaleString('th-TH')} บาท</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `

    const opt = {
      margin: 10,
      filename: `รายงานการซ่อม_${new Date().toLocaleDateString('th-TH')}.pdf`,
      image: { type: 'png' as const, quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { orientation: 'landscape' as const, unit: 'mm', format: 'a4' },
    }

    html2pdf().set(opt).from(element).save()
  }

  if (loading) {
    return (
      <div className="reports-container">
        <div className="loading">กำลังโหลด...</div>
      </div>
    )
  }

  return (
    <div className="reports-container">
      <h1>รายงานการซ่อม</h1>

      {/* Export Controls */}
      {submittedReports.length > 0 && (
        <div className="export-controls">
          <div className="selection-info">
            <input
              type="checkbox"
              id="select-all"
              checked={selectedReports.size === submittedReports.length && submittedReports.length > 0}
              onChange={handleSelectAll}
            />
            <label htmlFor="select-all">
              เลือกทั้งหมด ({selectedReports.size}/{submittedReports.length})
            </label>
          </div>

          <div className="export-buttons">
            <button
              className="btn-export btn-excel"
              onClick={exportToExcel}
              disabled={selectedReports.size === 0}
            >
              Export Excel
            </button>
            <button
              className="btn-export btn-pdf"
              onClick={exportToPDF}
              disabled={selectedReports.size === 0}
            >
              Export PDF
            </button>
            <button
              className="btn-export btn-delete"
              onClick={handleDeleteSelected}
              disabled={selectedReports.size === 0}
            >
              ลบ
            </button>
          </div>
        </div>
      )}

      {/* Reports Table */}
      <div className="reports-table-container">
        {submittedReports.length === 0 ? (
          <div className="empty-state">
            <p>ไม่มีรายงานที่ส่มมา</p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="reports-table desktop-view">
              <table>
                <colgroup>
                  <col className="col-checkbox" />
                  <col className="col-vehicle" />
                  <col className="col-plate" />
                  <col className="col-org" />
                  <col className="col-date-in" />
                  <col className="col-date-out" />
                  <col className="col-actions" />
                </colgroup>
                <thead>
                  <tr>
                    <th className="checkbox-col">
                      <input
                        type="checkbox"
                        checked={selectedReports.size === submittedReports.length && submittedReports.length > 0}
                        onChange={handleSelectAll}
                      />
                    </th>
                    <th>ชื่อรถ</th>
                    <th>ทะเบียนรถ</th>
                    <th>หน่วยงาน</th>
                    <th>วันที่เข้า</th>
                    <th>วันที่ออก</th>
                    <th>การดำเนินการ</th>
                  </tr>
                </thead>
                <tbody>
                  {submittedReports.map((report) => (
                    <tr key={report.id} className={selectedReports.has(report.id || '') ? 'selected' : ''}>
                      <td className="checkbox-col">
                        <input
                          type="checkbox"
                          checked={selectedReports.has(report.id || '')}
                          onChange={() => handleSelectReport(report.id || '')}
                        />
                      </td>
                      <td className="vehicle-name">
                        {report.brand} {report.model}
                      </td>
                      <td className="plate-no">{report.plate_no}</td>
                      <td className="organization">{report.organization_name || '-'}</td>
                      <td className="date-in">
                        {report.date_in ? new Date(report.date_in).toLocaleDateString('th-TH') : '-'}
                      </td>
                      <td className="date-out">
                        {report.date_out ? new Date(report.date_out).toLocaleDateString('th-TH') : '-'}
                      </td>
                      <td className="actions">
                        <button
                          className="btn-link btn-view"
                          onClick={() => setSelectedReport(report)}
                        >
                          ดูรายละเอียด
                        </button>
                        <button
                          className="btn-link btn-delete"
                          onClick={() => handleDeleteReport(report.id || '')}
                        >
                          ลบ
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="reports-cards mobile-view">
              {submittedReports.map((report) => (
                <div key={report.id} className="report-card">
                  <div className="card-header">
                    <div>
                      <h3>{report.brand} {report.model}</h3>
                      <p className="plate-no">ทะเบียน: {report.plate_no}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={selectedReports.has(report.id || '')}
                      onChange={() => handleSelectReport(report.id || '')}
                      className="card-checkbox"
                    />
                  </div>
                  <div className="card-body">
                    <div className="info-row">
                      <span className="label">หน่วยงาน:</span>
                      <span className="value">{report.organization_name || '-'}</span>
                    </div>
                    <div className="info-row">
                      <span className="label">วันที่เข้า:</span>
                      <span className="value">
                        {report.date_in ? new Date(report.date_in).toLocaleDateString('th-TH') : '-'}
                      </span>
                    </div>
                    <div className="info-row">
                      <span className="label">วันที่ออก:</span>
                      <span className="value">
                        {report.date_out ? new Date(report.date_out).toLocaleDateString('th-TH') : '-'}
                      </span>
                    </div>
                  </div>
                  <div className="card-footer">
                    <button
                      className="btn-link btn-view"
                      onClick={() => setSelectedReport(report)}
                    >
                      ดูรายละเอียด
                    </button>
                    <button
                      className="btn-link btn-delete"
                      onClick={() => handleDeleteReport(report.id || '')}
                    >
                      ลบ
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Detail Modal */}
      {selectedReport && (
        <div className="modal-overlay" onClick={() => setSelectedReport(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>รายละเอียดการซ่อม</h2>
              <button onClick={() => setSelectedReport(null)} className="btn-close">×</button>
            </div>

            <div className="modal-body">
              <div className="detail-grid">
                <div className="detail-item">
                  <label>ชื่อรถ</label>
                  <p>{selectedReport.brand} {selectedReport.model}</p>
                </div>

                <div className="detail-item">
                  <label>ทะเบียนรถ</label>
                  <p>{selectedReport.plate_no}</p>
                </div>

                <div className="detail-item">
                  <label>หน่วยงาน</label>
                  <p>{selectedReport.organization_name || '-'}</p>
                </div>

                <div className="detail-item">
                  <label>วันที่เข้า</label>
                  <p>{selectedReport.date_in ? new Date(selectedReport.date_in).toLocaleDateString('th-TH') : '-'}</p>
                </div>

                <div className="detail-item">
                  <label>วันที่ออก</label>
                  <p>{selectedReport.date_out ? new Date(selectedReport.date_out).toLocaleDateString('th-TH') : '-'}</p>
                </div>

                <div className="detail-item">
                  <label>ช่างซ่อม</label>
                  <p>{selectedReport.technician_name || '-'}</p>
                </div>

                <div className="detail-item full-width">
                  <label>รายละเอียดการซ่อม</label>
                  <p className="detail-description">{selectedReport.description || '-'}</p>
                </div>

                <div className="detail-item">
                  <label>ค่าใช้จ่าย</label>
                  <p className="detail-cost">{selectedReport.cost.toLocaleString('th-TH')} บาท</p>
                </div>

                <div className="detail-item">
                  <label>ระยะทาง</label>
                  <p>{selectedReport.mileage.toLocaleString('th-TH')} กม.</p>
                </div>

                {selectedReport.attachment_urls && selectedReport.attachment_urls.length > 0 && (
                  <div className="detail-item full-width">
                    <label>รูปภาพ</label>
                    <div className="detail-images">
                      {selectedReport.attachment_urls.map((url, idx) => (
                        <img
                          key={idx}
                          src={url}
                          alt={`Attachment ${idx + 1}`}
                          className="detail-image"
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button 
                onClick={() => handleDeleteReport(selectedReport.id || '')} 
                className="btn-danger"
              >
                ลบ
              </button>
              <button onClick={() => setSelectedReport(null)} className="btn-secondary">
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
