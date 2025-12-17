export interface Service {
  id: number
  name: string
  description: string
  duration_minutes: number
  price: string
  formatted_price?: string
  created_at?: string
}

export interface HealthProfessional {
  id: number
  name: string
  specialization: string
  email: string
  phone?: string
  created_at?: string
}

export interface Appointment {
  id: number
  service: Service
  health_professional: HealthProfessional
  customer_email: string
  scheduled_at: string
  status: string
  notes?: string
  created_at: string
}

export interface AppointmentFormData {
  service_id: number | undefined
  health_professional_id: number | undefined
  date: string
  customer_email: string
  notes?: string
}

export interface ApiResponse<T> {
  data: T
}

export interface ValidationError {
  message: string
  errors?: Record<string, string[]>
}
