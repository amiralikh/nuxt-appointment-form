import type { Service, HealthProfessional, Appointment, AppointmentFormData, ApiResponse } from '~/types'

export const useAppointmentForm = () => {
  const { apiFetch } = useApi()

  const fetchServices = async () => {
    return await apiFetch<ApiResponse<Service[]>>('/services')
  }

  const fetchHealthProfessionals = async () => {
    return await apiFetch<ApiResponse<HealthProfessional[]>>('/health-professionals')
  }

  const createAppointment = async (formData: AppointmentFormData) => {
    return await apiFetch<ApiResponse<Appointment>>('/appointments', {
      method: 'POST',
      body: formData,
    })
  }

  return {
    fetchServices,
    fetchHealthProfessionals,
    createAppointment,
  }
}
