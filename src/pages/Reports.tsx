import React, { useEffect, useState } from 'react'
import jsPDF from 'jspdf'
import * as XLSX from 'xlsx'
import '../styles/Reports.css'

interface SubmittedReport {
  maintenance_id: string
  vehicle: string
  plate_no: string
  brand: string
  model: string
  description: string
  status: string
  cost: number
  mileage: number
  date_in: string
  date_out: string
  technician_name: string
  organization_name: string
  attachment_urls: string[]
  created_at: string
}

export const Reports: React.FC = () => {
  const [submittedReports, setSubmittedReports] = useState<SubmittedReport[]>([])
  const [selectedReport, setSelectedReport] = useState<SubmittedReport | null>(null)
  const [selectedReports, setSelectedReports] = useState<Set<number>>(new Set())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadReports = () => {
      try {
        // ดึงรายงานที่ส่งมา
        const reports = JSON.parse(localStorage.getItem('submittedReports') || '[]')
        setSubmittedReports(reports)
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
        const reports = JSON.parse(localStorage.getItem('submittedReports') || '[]')
        setSubmittedReports(reports)
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  const handleSelectReport = (index: number) => {
    const newSelected = new Set(selectedReports)
    if (newSelected.has(index)) {
      newSelected.delete(index)
    } else {
      newSelected.add(index)
    }
    setSelectedReports(newSelected)
  }

  const handleSelectAll = () => {
    if (selectedReports.size === submittedReports.length) {
      setSelectedReports(new Set())
    } else {
      setSelectedReports(new Set(submittedReports.map((_, i) => i)))
    }
  }

  const exportToExcel = () => {
    if (selectedReports.size === 0) {
      alert('กรุณาเลือกรายงานที่ต้องการ export')
      return
    }

    const selectedData = Array.from(selectedReports).map(idx => submittedReports[idx])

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

    const selectedData = Array.from(selectedReports).map(idx => submittedReports[idx])

    const pdf = new jsPDF('p', 'mm', 'a4')
    const pageHeight = pdf.internal.pageSize.getHeight()
    const pageWidth = pdf.internal.pageSize.getWidth()
    let yPosition = 10

    // Title
    pdf.setFontSize(16)
    pdf.text('รายงานการซ่อมรถ', pageWidth / 2, yPosition, { align: 'center' })
    yPosition += 10

    // Date
    pdf.setFontSize(10)
    pdf.text(`วันที่สร้าง: ${new Date().toLocaleDateString('th-TH')}`, 10, yPosition)
    yPosition += 8

    // Table data
    pdf.setFontSize(9)
    const headers = ['ชื่อรถ', 'ทะเบียน', 'หน่วยงาน', 'วันเข้า', 'วันออก', 'ค่าใช้จ่าย']
    const rows = selectedData.map(report => [
      `${report.brand} ${report.model}`,
      report.plate_no,
      report.organization_name || '-',
      report.date_in ? new Date(report.date_in).toLocaleDateString('th-TH') : '-',
      report.date_out ? new Date(report.date_out).toLocaleDateString('th-TH') : '-',
      `${report.cost.toLocaleString('th-TH')} บาท`,
    ])

    // Simple table
    const colWidth = (pageWidth - 20) / headers.length
    let xPosition = 10

    // Headers
    pdf.setFillColor(59, 130, 246)
    pdf.setTextColor(255, 255, 255)
    headers.forEach((header, idx) => {
      pdf.rect(xPosition + idx * colWidth, yPosition, colWidth, 7, 'F')
      pdf.text(header, xPosition + idx * colWidth + colWidth / 2, yPosition + 5, { align: 'center' })
    })

    yPosition += 10
    pdf.setTextColor(0, 0, 0)

    // Rows
    rows.forEach((row) => {
      if (yPosition > pageHeight - 15) {
        pdf.addPage()
        yPosition = 10
      }

      row.forEach((cell, colIdx) => {
        pdf.text(String(cell), xPosition + colIdx * colWidth + 1, yPosition, { maxWidth: colWidth - 2 })
      })
      yPosition += 8
    })

    pdf.save(`รายงานการซ่อม_${new Date().toLocaleDateString('th-TH')}.pdf`)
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
          <div className="reports-table">
            <table>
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
                {submittedReports.map((report, index) => (
                  <tr key={index} className={selectedReports.has(index) ? 'selected' : ''}>
                    <td className="checkbox-col">
                      <input
                        type="checkbox"
                        checked={selectedReports.has(index)}
                        onChange={() => handleSelectReport(index)}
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
