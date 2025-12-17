import { describe, it, expect } from 'vitest'
import { z } from 'zod'

// Define the validation schema (same as in component)
const schema = z.object({
  service_id: z.number().positive().optional().refine(val => val !== undefined, {
    message: 'Please select a service'
  }),
  health_professional_id: z.number().positive().optional().refine(val => val !== undefined, {
    message: 'Please select a health professional'
  }),
  date: z.string().min(1, 'Please select a date and time'),
  customer_email: z.string().email('Please enter a valid email address'),
  notes: z.string().optional()
}).refine(data => data.service_id !== undefined, {
  message: 'Please select a service',
  path: ['service_id']
}).refine(data => data.health_professional_id !== undefined, {
  message: 'Please select a health professional',
  path: ['health_professional_id']
})

describe('Appointment Form Validation', () => {
  it('should validate valid form data', () => {
    const validData = {
      service_id: 1,
      health_professional_id: 2,
      date: '2025-12-25T10:00',
      customer_email: 'test@example.com',
      notes: 'Test notes'
    }

    const result = schema.safeParse(validData)
    expect(result.success).toBe(true)
  })

  it('should require service_id', () => {
    const invalidData = {
      health_professional_id: 2,
      date: '2025-12-25T10:00',
      customer_email: 'test@example.com'
    }

    const result = schema.safeParse(invalidData)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.length).toBeGreaterThan(0)
      expect(result.error.issues[0].path).toContain('service_id')
    }
  })

  it('should require health_professional_id', () => {
    const invalidData = {
      service_id: 1,
      date: '2025-12-25T10:00',
      customer_email: 'test@example.com'
    }

    const result = schema.safeParse(invalidData)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.length).toBeGreaterThan(0)
      expect(result.error.issues[0].path).toContain('health_professional_id')
    }
  })

  it('should require date', () => {
    const invalidData = {
      service_id: 1,
      health_professional_id: 2,
      customer_email: 'test@example.com'
    }

    const result = schema.safeParse(invalidData)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.length).toBeGreaterThan(0)
      expect(result.error.issues[0].path).toContain('date')
    }
  })

  it('should validate email format', () => {
    const invalidData = {
      service_id: 1,
      health_professional_id: 2,
      date: '2025-12-25T10:00',
      customer_email: 'invalid-email'
    }

    const result = schema.safeParse(invalidData)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('email')
    }
  })

  it('should accept valid email formats', () => {
    const validEmails = [
      'test@example.com',
      'user.name@example.co.uk',
      'user+tag@example.com',
      'user123@subdomain.example.com'
    ]

    validEmails.forEach(email => {
      const data = {
        service_id: 1,
        health_professional_id: 2,
        date: '2025-12-25T10:00',
        customer_email: email
      }

      const result = schema.safeParse(data)
      expect(result.success).toBe(true)
    })
  })

  it('should reject invalid email formats', () => {
    const invalidEmails = [
      'plaintext',
      '@example.com',
      'user@',
      'user name@example.com',
      'user@example',
      ''
    ]

    invalidEmails.forEach(email => {
      const data = {
        service_id: 1,
        health_professional_id: 2,
        date: '2025-12-25T10:00',
        customer_email: email
      }

      const result = schema.safeParse(data)
      expect(result.success).toBe(false)
    })
  })

  it('should allow empty notes', () => {
    const dataWithoutNotes = {
      service_id: 1,
      health_professional_id: 2,
      date: '2025-12-25T10:00',
      customer_email: 'test@example.com'
    }

    const result = schema.safeParse(dataWithoutNotes)
    expect(result.success).toBe(true)
  })

  it('should accept notes when provided', () => {
    const dataWithNotes = {
      service_id: 1,
      health_professional_id: 2,
      date: '2025-12-25T10:00',
      customer_email: 'test@example.com',
      notes: 'I have allergies to penicillin'
    }

    const result = schema.safeParse(dataWithNotes)
    expect(result.success).toBe(true)
  })

  it('should reject empty date string', () => {
    const invalidData = {
      service_id: 1,
      health_professional_id: 2,
      date: '',
      customer_email: 'test@example.com'
    }

    const result = schema.safeParse(invalidData)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('date')
    }
  })

  it('should reject non-number service_id', () => {
    const invalidData = {
      service_id: 'not-a-number',
      health_professional_id: 2,
      date: '2025-12-25T10:00',
      customer_email: 'test@example.com'
    }

    const result = schema.safeParse(invalidData)
    expect(result.success).toBe(false)
  })

  it('should reject non-number health_professional_id', () => {
    const invalidData = {
      service_id: 1,
      health_professional_id: 'not-a-number',
      date: '2025-12-25T10:00',
      customer_email: 'test@example.com'
    }

    const result = schema.safeParse(invalidData)
    expect(result.success).toBe(false)
  })
})
