# The Wild Oasis

<p align="center">
  <img src="./app/public/logo.png" alt="The Wild Oasis logo" width="180">
</p>

<p align="center">
  A modern cabin booking website for a luxury retreat in the Italian Dolomites.
</p>

## Overview

**The Wild Oasis** is a full-stack Next.js reservation website inspired by a real-world hotel booking experience. Guests can explore cabins, check availability, sign in with Google, manage their profile, and create, update, or delete reservations.

The project uses server-side rendering, React Server Components, server actions, Supabase, and Auth.js (NextAuth) to provide a fast and secure booking experience.

## Features

- Browse available luxury cabins
- Filter cabins by guest capacity
- View detailed cabin information and nightly prices
- Select stay dates with availability-aware date controls
- Sign in and sign out with Google
- Create reservations and view a booking confirmation
- Manage guest nationality and national ID
- View, edit, and delete existing reservations
- Responsive layout with loading, error, and not-found states
- Server-side authentication and protected account routes

## Tech Stack

- **Framework:** Next.js 14
- **UI:** React 18, Tailwind CSS
- **Authentication:** Auth.js / NextAuth
- **Database:** Supabase
- **Date utilities:** date-fns
- **Date picker:** React Day Picker
- **Icons:** Heroicons
- **Fonts:** Josefin Sans
- **Language:** JavaScript

## Application Routes

| Route | Description |
| --- | --- |
| `/` | Welcome page |
| `/about` | Resort story and family history |
| `/cabins` | Cabin listing and capacity filtering |
| `/cabins/[cabinId]` | Cabin details and reservation form |
| `/login` | Google sign-in page |
| `/account` | Authenticated account overview |
| `/account/profile` | Guest profile management |
| `/account/reservations` | Reservation list |
| `/account/reservations/edit/[bookingId]` | Reservation editor |

## Getting Started

### Prerequisites

- Node.js 18 or later
- npm
- A Supabase project
- A Google OAuth application

### 1. Clone the repository

```bash
git clone <repository-url>
cd the-wild-oasis-website
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Supabase

Create a Supabase project and provision the following tables:

- `cabins`
- `guests`
- `bookings`
- `settings`

The application expects cabin records to expose fields such as `id`, `name`, `maxCapacity`, `regularPrice`, `discount`, and `image`. Booking records require fields including `startDate`, `endDate`, `numNights`, `numGuests`, `totalPrice`, `guestId`, `cabinId`, and `created_at`.

Set the appropriate Row Level Security policies for your Supabase schema before using the application outside local development.

### 4. Configure Google OAuth

In Google Cloud Console, create OAuth 2.0 credentials and add the local callback URL:

```text
http://localhost:3000/api/auth/callback/google
```

For production, replace the origin with the deployed application URL.

### 5. Create environment variables

Create a `.env.local` file in the project root:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_anon_key

NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_random_secret

AUTH_GOOGLE_ID=your_google_oauth_client_id
AUTH_GOOGLE_SECRET=your_google_oauth_client_secret
```

Generate a secure Auth.js secret when needed:

```bash
openssl rand -base64 32
```

Never commit `.env.local` or any credentials to source control.

### 6. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Start the production server |
| `npm run prod` | Build and start in production mode |
| `npm run lint` | Run Next.js lint checks |

## Project Structure

```text
app/
├── _components/       # Reusable UI and reservation components
├── _lib/              # Authentication, Supabase, data, and server actions
├── _styles/           # Tailwind/global style configuration
├── api/auth/          # Auth.js API route
├── account/           # Protected guest account pages
├── cabins/            # Cabin listing and detail pages
├── about/             # About page
├── login/             # Sign-in page
├── layout.js          # Root layout
└── page.js            # Welcome page
```

## Deployment

The application can be deployed on platforms that support Next.js, including Vercel.

Before deploying:

1. Configure all required environment variables.
2. Set `NEXTAUTH_URL` to the public production URL.
3. Add the production callback URL to the Google OAuth application.
4. Add the production Supabase URL and key.
5. Review database policies and storage permissions.

For a production build:

```bash
npm run build
npm run start
```

## Security Notes

- Account pages are protected by the Next.js middleware.
- Supabase credentials and OAuth secrets must remain server-side and out of version control.
- Production deployments should use environment-specific secrets and restrictive database policies.
- The public Supabase anon key can be used by the browser only when the corresponding table policies are deliberately configured.

## Contributing

Contributions are welcome:

1. Fork the repository.
2. Create a feature branch.
3. Make focused, tested changes.
4. Open a pull request with a clear description.

## License

No license has been specified for this project.
