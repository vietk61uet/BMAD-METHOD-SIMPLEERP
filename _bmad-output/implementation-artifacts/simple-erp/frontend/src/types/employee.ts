export interface Employee {
  id: string
  employeeId: string
  firstName: string
  lastName: string
  email: string
  phone: string | null
  hireDate: string
  position: string
  departmentId: string | null
  status: string
  address: string | null
  city: string | null
  state: string | null
  zip: string | null
  country: string | null
  emergencyContactName: string | null
  emergencyContactRelationship: string | null
  emergencyContactPhone: string | null
  createdAt: string
}

export interface CreateEmployeeRequest {
  employeeId: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  hireDate: string
  position: string
  departmentId?: string
  address?: string
  city?: string
  state?: string
  zip?: string
  country?: string
  emergencyContactName?: string
  emergencyContactRelationship?: string
  emergencyContactPhone?: string
}

export interface EmployeeResponse {
  success: boolean
  data: Employee
}

export interface EmployeeListResponse {
  success: boolean
  data: Employee[]
  meta: {
    page: number
    size: number
    total: number
  }
}
