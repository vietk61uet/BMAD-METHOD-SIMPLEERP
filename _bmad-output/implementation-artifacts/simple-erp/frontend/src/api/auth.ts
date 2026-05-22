import api from './axios'

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  success: boolean
  data: {
    token: string
    user: {
      id: string
      username: string
      email: string
      firstName: string
      lastName: string
      roles: string[]
    }
  }
}

export const authApi = {
  login: (credentials: LoginRequest) =>
    api.post<LoginResponse>('/auth/login', credentials),

  logout: () => api.post('/auth/logout'),

  getCurrentUser: () => api.get('/auth/me'),
}
