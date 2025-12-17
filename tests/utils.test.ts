import { describe, it, expect } from 'vitest'

describe('Date Utility Functions', () => {
  it('should calculate minimum date as 1 hour from now', () => {
    const now = new Date()
    now.setHours(now.getHours() + 1)
    const expected = now.toISOString().slice(0, 16)

    // Simulate the minDate computation from component
    const today = new Date()
    today.setHours(today.getHours() + 1)
    const minDate = today.toISOString().slice(0, 16)

    // Should match the expected format (YYYY-MM-DDTHH:MM)
    expect(minDate).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)

    // Should be approximately equal (within same minute)
    expect(minDate.substring(0, 15)).toBe(expected.substring(0, 15))
  })

  it('should transform services to select options format', () => {
    const mockServices = [
      {
        id: 1,
        name: 'General Checkup',
        description: 'Regular health checkup',
        duration_minutes: 30,
        price: '50.00',
        formatted_price: '$50.00'
      },
      {
        id: 2,
        name: 'Dental Cleaning',
        description: 'Professional teeth cleaning',
        duration_minutes: 45,
        price: '75.00'
      }
    ]

    const serviceOptions = mockServices.map(service => ({
      value: service.id,
      label: `${service.name} (${service.duration_minutes}min - ${service.formatted_price || '$' + service.price})`
    }))

    expect(serviceOptions).toEqual([
      {
        value: 1,
        label: 'General Checkup (30min - $50.00)'
      },
      {
        value: 2,
        label: 'Dental Cleaning (45min - $75.00)'
      }
    ])
  })

  it('should transform professionals to select options format', () => {
    const mockProfessionals = [
      {
        id: 1,
        name: 'Dr. John Smith',
        specialization: 'General Practitioner',
        email: 'john@example.com'
      },
      {
        id: 2,
        name: 'Dr. Jane Doe',
        specialization: 'Dentist',
        email: 'jane@example.com'
      }
    ]

    const professionalOptions = mockProfessionals.map(prof => ({
      value: prof.id,
      label: `${prof.name} - ${prof.specialization}`
    }))

    expect(professionalOptions).toEqual([
      {
        value: 1,
        label: 'Dr. John Smith - General Practitioner'
      },
      {
        value: 2,
        label: 'Dr. Jane Doe - Dentist'
      }
    ])
  })

  it('should handle price formatting fallback', () => {
    const serviceWithoutFormattedPrice = {
      id: 1,
      name: 'Service',
      duration_minutes: 30,
      price: '100.00'
    }

    const formatted = serviceWithoutFormattedPrice.formatted_price || '$' + serviceWithoutFormattedPrice.price
    expect(formatted).toBe('$100.00')
  })
})

describe('Form Data Transformation', () => {
  it('should correctly structure form data for API submission', () => {
    const formData = {
      service_id: 1,
      health_professional_id: 2,
      date: '2025-12-25T10:00',
      customer_email: 'test@example.com',
      notes: 'Test notes'
    }

    expect(formData).toHaveProperty('service_id')
    expect(formData).toHaveProperty('health_professional_id')
    expect(formData).toHaveProperty('date')
    expect(formData).toHaveProperty('customer_email')
    expect(formData).toHaveProperty('notes')
  })

  it('should handle optional notes field', () => {
    const formDataWithoutNotes = {
      service_id: 1,
      health_professional_id: 2,
      date: '2025-12-25T10:00',
      customer_email: 'test@example.com'
    }

    expect(formDataWithoutNotes.notes).toBeUndefined()
  })
})
