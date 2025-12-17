# Nuxt Appointment Booking

[![Nuxt UI](https://img.shields.io/badge/Made%20with-Nuxt%20UI-00DC82?logo=nuxt&labelColor=020420)](https://ui.nuxt.com)

A modern, fully-featured appointment booking application built with Nuxt 4 and Nuxt UI.

## Features

- **Beautiful UI**: Enhanced with Nuxt UI components including cards, badges, alerts, dividers, and avatars
- **Form Validation**: Built-in Zod validation with real-time feedback for robust form handling
- **Dynamic Details**: Service and professional detail cards appear as selections are made
- **Responsive Design**: Fully responsive with gradient backgrounds and modern styling
- **Type Safety**: Full TypeScript support with typed forms and API responses
- **Comprehensive Testing**: Unit tests for validation logic and utility functions (18 tests passing)

## Tech Stack

- **Nuxt 4**: The latest version of the Vue framework
- **Nuxt UI**: Comprehensive UI component library
- **Zod**: Schema validation
- **VeeValidate**: Form validation integration
- **Vitest**: Testing framework
- **TypeScript**: Type-safe development

## Setup

Make sure to install the dependencies:

```bash
npm install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
npm run dev
```

## Available Scripts

```bash
# Development
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run tests
npm run test

# Run tests in watch mode
npm run test:watch

# Linting
npm run lint

# Type checking
npm run typecheck
```

## Project Structure

```
.
├── app/
│   ├── components/         # Reusable UI components
│   │   └── AppointmentForm.vue # Main appointment form component
│   ├── composables/       # Composable functions
│   │   ├── useApi.ts          # API fetch utility
│   │   └── useAppointmentForm.ts # Appointment form logic
│   ├── pages/             # Page components (index.vue)
│   └── app.config.ts      # App configuration
├── assets/
│   └── css/               # Global styles
├── tests/
│   ├── validation.test.ts # Form validation tests
│   └── utils.test.ts      # Utility function tests
├── types/
│   └── index.ts           # TypeScript type definitions
└── nuxt.config.ts         # Nuxt configuration
```

## Form Features

The appointment booking form includes:

1. **Service Selection**
   - Displays service duration and price
   - Shows detailed service description after selection
   - Icon-enhanced UI

2. **Healthcare Professional Selection**
   - Shows professional specialization
   - Displays professional avatar and details
   - Clear selection indicators

3. **Date & Time Picker**
   - Minimum booking time: 1 hour from now
   - Native datetime picker for better UX
   - Validation for past dates

4. **Email Validation**
   - Real-time validation feedback
   - Proper error messages
   - Multiple email format support

5. **Additional Notes**
   - Optional field for special requirements
   - Large textarea for detailed information
   - Help text for guidance

## API Configuration

The application expects the following API endpoints:

- `GET /services` - Fetch available services
- `GET /health-professionals` - Fetch healthcare professionals
- `POST /appointments` - Create a new appointment

Configure the API base URL in `.env` or `nuxt.config.ts`:

```typescript
runtimeConfig: {
  public: {
    apiBaseUrl: process.env.NUXT_PUBLIC_API_BASE_URL || 'http://appointment-manager.test/api' // static base URL for local development
  }
}
```

## Testing

The project includes comprehensive tests covering:

- Form validation (required fields, email format, data types)
- Data transformation (API data to select options)
- Utility functions (date calculations, formatting)

Run tests with:

```bash
npm run test
```

All 18 tests are currently passing.

## Production

Build the application for production:

```bash
npm run build
```

Locally preview production build:

```bash
npm run preview
```
