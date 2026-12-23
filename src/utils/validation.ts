// Email validation
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Thai phone number validation
export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^(\+66|0)[0-9]{9}$/
  return phoneRegex.test(phone.replace(/[-\s]/g, ''))
}

// Thai registration plate validation
export const isValidRegistrationPlate = (plate: string): boolean => {
  // Thai format: XX-XXXX or XXX-XXXX or XXXX-XX
  const plateRegex = /^[ก-ฮ]{1,2}-\d{4}|^\d{1,4}-[ก-ฮ]{1,2}$/
  return plateRegex.test(plate)
}

// Year validation
export const isValidYear = (year: number): boolean => {
  const currentYear = new Date().getFullYear()
  return year >= 1990 && year <= currentYear
}

// Mileage validation
export const isValidMileage = (mileage: number): boolean => {
  return mileage >= 0 && mileage <= 999999
}

// Cost/Money validation
export const isValidCost = (cost: number): boolean => {
  return cost >= 0 && cost <= 999999
}

// Date validation
export const isValidDate = (date: string): boolean => {
  const d = new Date(date)
  return d instanceof Date && !isNaN(d.getTime())
}

// Future date validation
export const isFutureDate = (date: string): boolean => {
  return new Date(date) > new Date()
}

// Not past date validation
export const isNotPastDate = (date: string): boolean => {
  return new Date(date).getTime() >= new Date().setHours(0, 0, 0, 0)
}

// Password validation
export const isStrongPassword = (password: string): boolean => {
  // At least 8 chars, 1 uppercase, 1 lowercase, 1 number
  return password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password)
}

// Field validation object
export const validateVehicle = (data: any): Record<string, string> => {
  const errors: Record<string, string> = {}

  if (!data.registration_number?.trim()) {
    errors.registration_number = 'ป้ายทะเบียนจำเป็น'
  }
  if (!data.brand?.trim()) {
    errors.brand = 'ยี่ห้อจำเป็น'
  }
  if (!data.model?.trim()) {
    errors.model = 'รุ่นจำเป็น'
  }
  if (!data.year || !isValidYear(data.year)) {
    errors.year = 'ปีเป็นอย่างไรไม่ถูกต้อง'
  }
  if (data.mileage !== undefined && !isValidMileage(data.mileage)) {
    errors.mileage = 'ระยะทางไม่ถูกต้อง'
  }

  return errors
}

export const validateMaintenance = (data: any): Record<string, string> => {
  const errors: Record<string, string> = {}

  if (!data.maintenance_type?.trim()) {
    errors.maintenance_type = 'ประเภทการซ่อมจำเป็น'
  }
  if (!data.description?.trim()) {
    errors.description = 'รายละเอียดจำเป็น'
  }
  if (data.cost !== undefined && !isValidCost(data.cost)) {
    errors.cost = 'ค่าใช้จ่ายไม่ถูกต้อง'
  }
  if (!data.date_started || !isValidDate(data.date_started)) {
    errors.date_started = 'วันที่เริ่มจำเป็น'
  }

  return errors
}

export const validateFuelLog = (data: any): Record<string, string> => {
  const errors: Record<string, string> = {}

  if (!data.date || !isValidDate(data.date)) {
    errors.date = 'วันที่จำเป็น'
  }
  if (!data.liters || data.liters <= 0) {
    errors.liters = 'จำนวนลิตรต้องมากกว่า 0'
  }
  if (!data.cost || data.cost <= 0) {
    errors.cost = 'ค่าใช้จ่ายต้องมากกว่า 0'
  }
  if (!data.mileage || !isValidMileage(data.mileage)) {
    errors.mileage = 'ระยะทางไม่ถูกต้อง'
  }

  return errors
}
