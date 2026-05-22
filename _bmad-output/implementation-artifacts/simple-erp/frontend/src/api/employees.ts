import api from './axios'
import type { CreateEmployeeRequest, EmployeeListResponse, EmployeeResponse } from '../types/employee'

export const employeesApi = {
  create: (data: CreateEmployeeRequest) =>
    api.post<EmployeeResponse>('/employees', data),

  list: (params: { page?: number; size?: number; sortBy?: string; sortDir?: string }) =>
    api.get<EmployeeListResponse>('/employees', { params }),

  getById: (id: string) =>
    api.get<EmployeeResponse>(`/employees/${id}`),
}
