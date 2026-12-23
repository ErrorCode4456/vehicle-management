// Date formatting
export const formatDate = (date: string | Date): string => {
  const d = new Date(date)
  return d.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export const formatDateTime = (date: string | Date): string => {
  const d = new Date(date)
  return d.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Currency formatting
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
  }).format(amount)
}

// Number formatting
export const formatNumber = (num: number, decimals = 2): string => {
  return num.toLocaleString('th-TH', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

// Status label
export const getStatusLabel = (status: string): string => {
  const labels: Record<string, string> = {
    active: '🟢 ใช้งานได้',
    maintenance: '🟡 ซ่อมแซม',
    inactive: '🔴 ไม่ใช้งาน',
    pending: '⏳ รอดำเนินการ',
    in_progress: '🔵 กำลังดำเนินการ',
    completed: '✅ เสร็จสิ้น',
  }
  return labels[status] || status
}

// Status color
export const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    active: '#48bb78', // green
    maintenance: '#ed8936', // orange
    inactive: '#f56565', // red
    pending: '#ecc94b', // yellow
    in_progress: '#4299e1', // blue
    completed: '#48bb78', // green
  }
  return colors[status] || '#a0aec0'
}

// Thai month
export const getThaiMonth = (monthIndex: number): string => {
  const months = [
    'มกราคม',
    'กุมภาพันธ์',
    'มีนาคม',
    'เมษายน',
    'พฤษภาคม',
    'มิถุนายน',
    'กรกฎาคม',
    'สิงหาคม',
    'กันยายน',
    'ตุลาคม',
    'พฤศจิกายน',
    'ธันวาคม',
  ]
  return months[monthIndex] || ''
}

// Thai year (Add 543 to Gregorian)
export const toThaiYear = (year: number): string => {
  return `${year + 543}`
}

// Mileage display
export const formatMileage = (mileage: number): string => {
  return `${formatNumber(mileage, 0)} กม.`
}

// Liters display
export const formatLiters = (liters: number): string => {
  return `${formatNumber(liters, 2)} ลิตร`
}
