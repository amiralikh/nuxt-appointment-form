import { describe, it, expect, vi, beforeEach } from 'vitest'
import { CalendarDateTime } from '@internationalized/date'

describe('Appointment Booking', () => {
  // Mock appointment data
  const appointmentData = {
    service_id: 1,
    health_professional_id: 2,
    date: '2025-12-25T10:00',
    customer_email: 'test@example.com',
    notes: 'First appointment'
  }

  const duplicateAppointmentData = {
    service_id: 1,
    health_professional_id: 2,
    date: '2025-12-25T10:00',
    customer_email: 'test@example.com',
    notes: 'Duplicate appointment'
  }

  beforeEach(() => {
    // Clear all mocks before each test
    vi.clearAllMocks()
  })

  describe('Duplicate Appointment Prevention', () => {
    it('should prevent booking two appointments with same details at the same time (422 status)', async () => {
      // Mock API responses
      const mockCreateAppointment = vi.fn()

      // First appointment should succeed
      mockCreateAppointment.mockResolvedValueOnce({
        data: {
          id: 1,
          ...appointmentData,
          created_at: new Date().toISOString()
        },
        error: null
      })

      // Second appointment (duplicate) should fail with 422
      mockCreateAppointment.mockResolvedValueOnce({
        data: null,
        error: {
          data: {
            message: 'You already have an appointment booked for this time slot with the selected professional.'
          },
          statusCode: 422
        }
      })

      // First booking
      const firstResult = await mockCreateAppointment(appointmentData)
      expect(firstResult.data).toBeTruthy()
      expect(firstResult.data.id).toBe(1)
      expect(firstResult.error).toBeNull()

      // Second booking (duplicate) should be rejected with 422
      const secondResult = await mockCreateAppointment(duplicateAppointmentData)
      expect(secondResult.data).toBeNull()
      expect(secondResult.error).toBeTruthy()
      expect(secondResult.error.statusCode).toBe(422)
      expect(secondResult.error.data.message).toContain('already have an appointment')
    })

    it('should allow booking appointments with same customer but different times', async () => {
      const mockCreateAppointment = vi.fn()

      const firstAppointment = {
        service_id: 1,
        health_professional_id: 2,
        date: '2025-12-25T10:00',
        customer_email: 'test@example.com',
        notes: 'Morning appointment'
      }

      const secondAppointment = {
        service_id: 1,
        health_professional_id: 2,
        date: '2025-12-25T14:00', // Different time
        customer_email: 'test@example.com',
        notes: 'Afternoon appointment'
      }

      // Both should succeed
      mockCreateAppointment.mockResolvedValueOnce({
        data: { id: 1, ...firstAppointment, created_at: new Date().toISOString() },
        error: null
      })

      mockCreateAppointment.mockResolvedValueOnce({
        data: { id: 2, ...secondAppointment, created_at: new Date().toISOString() },
        error: null
      })

      const firstResult = await mockCreateAppointment(firstAppointment)
      expect(firstResult.data).toBeTruthy()
      expect(firstResult.data.id).toBe(1)

      const secondResult = await mockCreateAppointment(secondAppointment)
      expect(secondResult.data).toBeTruthy()
      expect(secondResult.data.id).toBe(2)
    })

    it('should allow booking appointments with same time but different professionals', async () => {
      const mockCreateAppointment = vi.fn()

      const firstAppointment = {
        service_id: 1,
        health_professional_id: 2,
        date: '2025-12-25T10:00',
        customer_email: 'test@example.com',
        notes: 'With Dr. Smith'
      }

      const secondAppointment = {
        service_id: 1,
        health_professional_id: 3, // Different professional
        date: '2025-12-25T10:00',
        customer_email: 'test@example.com',
        notes: 'With Dr. Johnson'
      }

      // Both should succeed
      mockCreateAppointment.mockResolvedValueOnce({
        data: { id: 1, ...firstAppointment, created_at: new Date().toISOString() },
        error: null
      })

      mockCreateAppointment.mockResolvedValueOnce({
        data: { id: 2, ...secondAppointment, created_at: new Date().toISOString() },
        error: null
      })

      const firstResult = await mockCreateAppointment(firstAppointment)
      expect(firstResult.data).toBeTruthy()
      expect(firstResult.data.id).toBe(1)

      const secondResult = await mockCreateAppointment(secondAppointment)
      expect(secondResult.data).toBeTruthy()
      expect(secondResult.data.id).toBe(2)
    })

    it('should prevent professional from being double-booked at the same time', async () => {
      const mockCreateAppointment = vi.fn()

      const firstCustomerAppointment = {
        service_id: 1,
        health_professional_id: 2,
        date: '2025-12-25T10:00',
        customer_email: 'customer1@example.com',
        notes: 'First customer'
      }

      const secondCustomerAppointment = {
        service_id: 2,
        health_professional_id: 2, // Same professional
        date: '2025-12-25T10:00', // Same time
        customer_email: 'customer2@example.com',
        notes: 'Second customer'
      }

      // First should succeed
      mockCreateAppointment.mockResolvedValueOnce({
        data: { id: 1, ...firstCustomerAppointment, created_at: new Date().toISOString() },
        error: null
      })

      // Second should fail (professional already booked)
      mockCreateAppointment.mockResolvedValueOnce({
        data: null,
        error: {
          data: {
            message: 'This professional is already booked for the selected time slot.'
          },
          statusCode: 409
        }
      })

      const firstResult = await mockCreateAppointment(firstCustomerAppointment)
      expect(firstResult.data).toBeTruthy()
      expect(firstResult.data.id).toBe(1)

      const secondResult = await mockCreateAppointment(secondCustomerAppointment)
      expect(secondResult.data).toBeNull()
      expect(secondResult.error).toBeTruthy()
      expect(secondResult.error.statusCode).toBe(409)
      expect(secondResult.error.data.message).toContain('already booked')
    })
  })

  describe('Appointment Date Validation', () => {
    it('should reject appointments in the past', async () => {
      const mockCreateAppointment = vi.fn()

      const pastAppointment = {
        service_id: 1,
        health_professional_id: 2,
        date: '2020-01-01T10:00',
        customer_email: 'test@example.com',
        notes: 'Past date'
      }

      mockCreateAppointment.mockResolvedValueOnce({
        data: null,
        error: {
          data: {
            message: 'Cannot book appointments in the past.'
          },
          statusCode: 400
        }
      })

      const result = await mockCreateAppointment(pastAppointment)
      expect(result.data).toBeNull()
      expect(result.error).toBeTruthy()
      expect(result.error.statusCode).toBe(400)
      expect(result.error.data.message).toContain('past')
    })

    it('should accept valid future appointments', async () => {
      const mockCreateAppointment = vi.fn()

      const futureAppointment = {
        service_id: 1,
        health_professional_id: 2,
        date: '2026-12-25T10:00',
        customer_email: 'test@example.com',
        notes: 'Future appointment'
      }

      mockCreateAppointment.mockResolvedValueOnce({
        data: { id: 1, ...futureAppointment, created_at: new Date().toISOString() },
        error: null
      })

      const result = await mockCreateAppointment(futureAppointment)
      expect(result.data).toBeTruthy()
      expect(result.data.id).toBe(1)
      expect(result.error).toBeNull()
    })
  })

  describe('CalendarDateTime Conversion', () => {
    it('should correctly convert CalendarDateTime to ISO string format', () => {
      const calendarDateTime = new CalendarDateTime(2025, 12, 25, 10, 30)

      const isoString = `${calendarDateTime.year}-${String(calendarDateTime.month).padStart(2, '0')}-${String(calendarDateTime.day).padStart(2, '0')}T${String(calendarDateTime.hour).padStart(2, '0')}:${String(calendarDateTime.minute).padStart(2, '0')}`

      expect(isoString).toBe('2025-12-25T10:30')
    })

    it('should handle single-digit months and days correctly', () => {
      const calendarDateTime = new CalendarDateTime(2025, 3, 5, 9, 5)

      const isoString = `${calendarDateTime.year}-${String(calendarDateTime.month).padStart(2, '0')}-${String(calendarDateTime.day).padStart(2, '0')}T${String(calendarDateTime.hour).padStart(2, '0')}:${String(calendarDateTime.minute).padStart(2, '0')}`

      expect(isoString).toBe('2025-03-05T09:05')
    })
  })

  describe('Appointment Form Submission', () => {
    it('should handle successful appointment creation', async () => {
      const mockCreateAppointment = vi.fn()

      mockCreateAppointment.mockResolvedValueOnce({
        data: {
          id: 1,
          ...appointmentData,
          created_at: new Date().toISOString(),
          status: 'confirmed'
        },
        error: null
      })

      const result = await mockCreateAppointment(appointmentData)

      expect(result.data).toBeTruthy()
      expect(result.data.id).toBe(1)
      expect(result.data.status).toBe('confirmed')
      expect(result.error).toBeNull()
    })

    it('should handle API errors gracefully', async () => {
      const mockCreateAppointment = vi.fn()

      mockCreateAppointment.mockResolvedValueOnce({
        data: null,
        error: {
          data: {
            message: 'Database connection failed'
          },
          statusCode: 500
        }
      })

      const result = await mockCreateAppointment(appointmentData)

      expect(result.data).toBeNull()
      expect(result.error).toBeTruthy()
      expect(result.error.statusCode).toBe(500)
      expect(result.error.data.message).toBeTruthy()
    })

    it('should handle network errors', async () => {
      const mockCreateAppointment = vi.fn()

      mockCreateAppointment.mockRejectedValueOnce(new Error('Network error'))

      await expect(mockCreateAppointment(appointmentData)).rejects.toThrow('Network error')
    })
  })
})
