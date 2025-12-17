<script setup lang="ts">
import { z } from 'zod'
import { CalendarDateTime } from '@internationalized/date'
import type { FormSubmitEvent } from '#ui/types'
import type { Service, HealthProfessional, AppointmentFormData } from '~/types'

const { fetchServices, fetchHealthProfessionals, createAppointment } = useAppointmentForm()

const schema = z.object({
  service_id: z.number().positive().optional().refine(val => val !== undefined, {
    message: 'Please select a service'
  }),
  health_professional_id: z.number().positive().optional().refine(val => val !== undefined, {
    message: 'Please select a health professional'
  }),
  date: z.custom<CalendarDateTime>((val) => val instanceof CalendarDateTime, {
    message: 'Please select a date and time'
  }),
  customer_email: z.string().email('Please enter a valid email address'),
  notes: z.string().optional()
}).refine(data => data.service_id !== undefined, {
  message: 'Please select a service',
  path: ['service_id']
}).refine(data => data.health_professional_id !== undefined, {
  message: 'Please select a health professional',
  path: ['health_professional_id']
})

type Schema = z.output<typeof schema>

const formData = ref({
  service_id: undefined as number | undefined,
  health_professional_id: undefined as number | undefined,
  date: undefined as CalendarDateTime | undefined,
  customer_email: '',
  notes: ''
})

const isSubmitting = ref(false)
const showSuccess = ref(false)
const errorMessage = ref('')

const { data: servicesResponse, pending: servicesLoading } = await fetchServices()
const { data: professionalsResponse, pending: professionalsLoading } = await fetchHealthProfessionals()

const mockServices: Service[] = [
  {
    id: 1,
    name: 'General Checkup',
    description: 'Comprehensive health examination',
    duration_minutes: 30,
    price: '50.00',
    formatted_price: '$50.00'
  },
  {
    id: 2,
    name: 'Dental Cleaning',
    description: 'Professional teeth cleaning and oral examination',
    duration_minutes: 45,
    price: '75.00',
    formatted_price: '$75.00'
  },
  {
    id: 3,
    name: 'Physical Therapy',
    description: 'Rehabilitation and physical therapy session',
    duration_minutes: 60,
    price: '100.00',
    formatted_price: '$100.00'
  }
]

const mockProfessionals: HealthProfessional[] = [
  {
    id: 1,
    name: 'Dr. John Smith',
    specialization: 'General Practitioner',
    email: 'john.smith@example.com'
  },
  {
    id: 2,
    name: 'Dr. Sarah Johnson',
    specialization: 'Dentist',
    email: 'sarah.johnson@example.com'
  },
  {
    id: 3,
    name: 'Dr. Michael Chen',
    specialization: 'Physical Therapist',
    email: 'michael.chen@example.com'
  }
]

const services = computed(() => {
  const apiData = servicesResponse.value?.data || (Array.isArray(servicesResponse.value) ? servicesResponse.value : null)
  return apiData || mockServices
})

const professionals = computed(() => {
  const apiData = professionalsResponse.value?.data || (Array.isArray(professionalsResponse.value) ? professionalsResponse.value : null)
  return apiData || mockProfessionals
})

const serviceOptions = computed(() => {
  const options = services.value.map((service: Service) => ({
    value: service.id,
    label: `${service.name} (${service.duration_minutes}min - ${service.formatted_price || '$' + service.price})`
  }))
  return options
})

const professionalOptions = computed(() => {
  const options = professionals.value.map((prof: HealthProfessional) => ({
    value: prof.id,
    label: `${prof.name} - ${prof.specialization}`
  }))
  return options
})

const minDate = computed(() => {
  const jsDate = new Date()
  jsDate.setHours(jsDate.getHours() + 1)

  return new CalendarDateTime(
    jsDate.getFullYear(),
    jsDate.getMonth() + 1,
    jsDate.getDate(),
    jsDate.getHours(),
    jsDate.getMinutes()
  )
})

const handleSubmit = async (event: FormSubmitEvent<Schema>) => {
  isSubmitting.value = true
  showSuccess.value = false
  errorMessage.value = ''

  try {
    const dateTime = event.data.date
    const isoString = `${dateTime.year}-${String(dateTime.month).padStart(2, '0')}-${String(dateTime.day).padStart(2, '0')}T${String(dateTime.hour).padStart(2, '0')}:${String(dateTime.minute).padStart(2, '0')}`

    const appointmentData: AppointmentFormData = {
      service_id: event.data.service_id!,
      health_professional_id: event.data.health_professional_id!,
      date: isoString,
      customer_email: event.data.customer_email,
      notes: event.data.notes
    }

    const { data, error } = await createAppointment(appointmentData)

    if (error.value) {
      const errorData = error.value.data as any
      const statusCode = error.value.statusCode || error.value.status

      if (statusCode === 422) {
        errorMessage.value = errorData?.message
          || 'You already have an appointment booked for this time slot with the selected professional. Please choose a different time or professional.'
      } else if (statusCode === 409) {
        errorMessage.value = errorData?.message
          || 'This professional is already booked for the selected time slot. Please choose a different time or professional.'
      } else {
        errorMessage.value = errorData?.message || 'An error occurred while booking the appointment.'
      }
    } else if (data.value) {
      showSuccess.value = true
      formData.value = {
        service_id: undefined,
        health_professional_id: undefined,
        date: undefined,
        customer_email: '',
        notes: ''
      }
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  } catch {
    errorMessage.value = 'An unexpected error occurred. Please try again.'
  } finally {
    isSubmitting.value = false
  }
}

const isLoading = computed(() => servicesLoading.value || professionalsLoading.value)

const selectedService = computed(() => {
  if (!formData.value.service_id) return null
  return services.value.find((s: Service) => s.id === formData.value.service_id)
})

const selectedProfessional = computed(() => {
  if (!formData.value.health_professional_id) return null
  return professionals.value.find((p: HealthProfessional) => p.id === formData.value.health_professional_id)
})
</script>

<template>
  <div class="min-h-screen bg-linear-to-br from-primary-50 via-white to-primary-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-3xl mx-auto">
      <!-- Header -->
      <div class="text-center mb-8">
        <UIcon name="i-lucide-calendar-heart" class="text-6xl text-primary-500 mb-4 mx-auto" />
        <h1 class="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Book Your Appointment
        </h1>
        <p class="text-gray-600 dark:text-gray-400">
          Schedule your visit with our healthcare professionals
        </p>
      </div>

      <UAlert
        v-if="showSuccess"
        color="green"
        variant="soft"
        title="Appointment Booked Successfully!"
        description="A confirmation email has been sent to your inbox. We look forward to seeing you!"
        icon="i-lucide-check-circle-2"
        class="mb-6"
        :close-button="{ icon: 'i-lucide-x', color: 'green', variant: 'ghost' }"
        @close="showSuccess = false"
      />

      <UAlert
        v-if="errorMessage"
        color="red"
        variant="soft"
        title="Booking Failed"
        :description="errorMessage"
        icon="i-lucide-alert-circle"
        class="mb-6"
        :close-button="{ icon: 'i-lucide-x', color: 'red', variant: 'ghost' }"
        @close="errorMessage = ''"
      />

      <UCard class="shadow-xl">
        <div v-if="isLoading" class="flex flex-col items-center justify-center py-16">
          <UIcon name="i-lucide-loader-circle" class="animate-spin text-5xl text-primary-500 mb-4" />
          <p class="text-lg text-gray-600 dark:text-gray-400">Loading available services...</p>
        </div>

        <UForm
          v-else
          :schema="schema"
          :state="formData"
          @submit="handleSubmit"
          class="space-y-6"
        >
          <UFormField
            label="Select Service"
            name="service_id"
            required
            description="Choose the healthcare service you need"
          >
            <USelect
              v-model="formData.service_id"
              :items="serviceOptions"
              placeholder="Choose a service..."
              size="lg"
              :disabled="isSubmitting"
              icon="i-lucide-stethoscope"
              data-lpignore="true"
              data-1p-ignore="true"
            />
          </UFormField>

          <UCard v-if="selectedService" variant="soft" class="bg-primary-50 dark:bg-primary-950/20">
            <div class="flex items-start gap-4">
              <UIcon name="i-lucide-info" class="text-2xl text-primary-500 flex-shrink-0 mt-1" />
              <div class="flex-1">
                <h3 class="font-semibold text-gray-900 dark:text-white mb-1">
                  {{ selectedService.name }}
                </h3>
                <p class="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  {{ selectedService.description }}
                </p>
                <div class="flex items-center gap-4 text-sm">
                  <UBadge color="primary" variant="soft">
                    <UIcon name="i-lucide-clock" class="mr-1" />
                    {{ selectedService.duration_minutes }} minutes
                  </UBadge>
                  <UBadge color="green" variant="soft">
                    <UIcon name="i-lucide-dollar-sign" class="mr-1" />
                    {{ selectedService.formatted_price || '$' + selectedService.price }}
                  </UBadge>
                </div>
              </div>
            </div>
          </UCard>

          <div class="flex items-center gap-4 my-6">
            <div class="flex-1 h-px bg-gray-200 dark:bg-gray-800"></div>
            <span class="text-sm font-medium text-gray-500 dark:text-gray-400">Appointment Details</span>
            <div class="flex-1 h-px bg-gray-200 dark:bg-gray-800"></div>
          </div>

          <UFormField
            label="Healthcare Professional"
            name="health_professional_id"
            required
            description="Select your preferred healthcare provider"
          >
            <USelect
              v-model="formData.health_professional_id"
              :items="professionalOptions"
              placeholder="Choose a professional..."
              size="lg"
              :disabled="isSubmitting"
              icon="i-lucide-user-round"
              data-lpignore="true"
              data-1p-ignore="true"
            />
          </UFormField>

          <UCard v-if="selectedProfessional" variant="soft" class="bg-primary-50 dark:bg-primary-950/20">
            <div class="flex items-center gap-4">
              <UAvatar
                :alt="selectedProfessional.name"
                size="lg"
                icon="i-lucide-user"
              />
              <div>
                <h3 class="font-semibold text-gray-900 dark:text-white">
                  {{ selectedProfessional.name }}
                </h3>
                <p class="text-sm text-gray-600 dark:text-gray-400">
                  {{ selectedProfessional.specialization }}
                </p>
              </div>
            </div>
          </UCard>

          <UFormField
            label="Appointment Date & Time"
            name="date"
            required
            description="Select your preferred date and time"
          >
            <UInputDate
              v-model="formData.date"
              id="appointment-date"
              :min-value="minDate"
              size="lg"
              :disabled="isSubmitting"
              icon="i-lucide-calendar"
              granularity="minute"
            />
          </UFormField>

          <div class="flex items-center gap-4 my-6">
            <div class="flex-1 h-px bg-gray-200 dark:bg-gray-800"></div>
            <span class="text-sm font-medium text-gray-500 dark:text-gray-400">Contact Information</span>
            <div class="flex-1 h-px bg-gray-200 dark:bg-gray-800"></div>
          </div>

          <UFormField
            label="Email Address"
            name="customer_email"
            required
            description="We'll send confirmation details to this email"
          >
            <UInput
              v-model="formData.customer_email"
              type="email"
              name="customer_email"
              autocomplete="email"
              placeholder="your.email@example.com"
              size="lg"
              variant="outline"
              leading-icon="i-lucide-mail"
              :disabled="isSubmitting"
              data-lpignore="true"
              data-1p-ignore="true"
              data-form-type="other"
            />
          </UFormField>

          <UFormField
            label="Additional Notes"
            name="notes"
            description="Any special requirements or information we should know"
          >
            <UTextarea
              v-model="formData.notes"
              name="notes"
              autocomplete="off"
              placeholder="e.g., Allergies, special accommodations, or specific concerns..."
              :rows="4"
              :maxrows="10"
              size="lg"
              variant="outline"
              autoresize
              :disabled="isSubmitting"
              data-lpignore="true"
              data-1p-ignore="true"
              data-form-type="other"
            />
          </UFormField>

          <div class="h-px bg-gray-200 dark:bg-gray-800 my-6"></div>

          <div class="flex gap-3">
            <UButton
              type="submit"
              size="xl"
              block
              :loading="isSubmitting"
              :disabled="isSubmitting"
              icon="i-lucide-calendar-check"
              class="flex-1"
            >
              {{ isSubmitting ? 'Booking Appointment...' : 'Confirm Booking' }}
            </UButton>
          </div>
        </UForm>
      </UCard>

      <div class="mt-8 text-center">
        <p class="text-sm text-gray-500 dark:text-gray-400">
          <UIcon name="i-lucide-shield-check" class="inline-block mr-1" />
          Your information is secure and will only be used for appointment booking
        </p>
      </div>
    </div>
  </div>
</template>
