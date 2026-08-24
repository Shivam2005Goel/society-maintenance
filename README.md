# Society Maintenance Tracker

A comprehensive Next.js application for apartment societies to manage, track, and resolve maintenance complaints efficiently. Features role-based access for Admins and Residents, automated email notifications, a global notice board, and dynamic overdue detection.

## Tech Stack
- **Framework:** Next.js (App Router)
- **Database:** SQLite via Prisma ORM
- **Authentication:** NextAuth.js (Credentials Provider)
- **Styling:** Tailwind CSS
- **Icons & Charts:** Lucide React, Recharts
- **Emails:** Nodemailer (with Ethereal fallback for local dev)

## Prerequisites
- Node.js (v18+)
- npm

## Local Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   The project comes with a `.env` file pre-configured for local development. If missing, copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   *Note: Ensure `DATABASE_URL` is set to `"file:./dev.db"`.*

3. **Initialize the Database**
   This command will create the SQLite database and generate the Prisma client.
   ```bash
   npx prisma db push
   ```

4. **Run the Development Server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Testing & Roles
- **Registration Logic:** For testing purposes, the **first user** who registers is automatically assigned the `ADMIN` role. All subsequent registrations will be assigned the `RESIDENT` role.
- **Emails:** By default, the app uses Ethereal Email (a mock SMTP service). When an email is sent (e.g., status update or important notice), check your terminal/console for a preview URL to view the email in your browser.

## Deployment
While this project uses a local SQLite database and local file uploads for zero-configuration testing, to deploy it to a production environment (like Vercel or Render):
1. Swap SQLite for a PostgreSQL database (update `provider = "postgresql"` in `schema.prisma`).
2. Swap local file uploads for a cloud storage provider (like AWS S3 or Cloudinary) in `app/api/complaints/route.ts`.
3. Provide real SMTP credentials in your environment variables.

---

## API Documentation

### Authentication (`/api/auth/[...nextauth]`)
Handled natively by NextAuth.js. 
- **POST** `/api/register`: Creates a new user. Expects JSON `{ name, email, password }`.

### Complaints (`/api/complaints`)
- **GET** `/api/complaints`
  - *Residents:* Returns their own complaints.
  - *Admins:* Returns all complaints. Auto-flags overdue issues based on `OVERDUE_DAYS_THRESHOLD`.
  - *Query Params:* `?status=OPEN&category=Plumbing&sort=desc`
- **POST** `/api/complaints`
  - *Residents only:* Creates a new complaint.
  - *Payload:* `multipart/form-data` with `title`, `description`, `category`, and an optional `photo` (File).

### Complaint Details (`/api/complaints/[id]`)
- **GET** `/api/complaints/[id]`
  - Returns specific complaint details and its full status history timeline.
- **PATCH** `/api/complaints/[id]`
  - *Admins only:* Updates a complaint.
  - *Payload:* JSON `{ status, priority, note }`. Triggers an email notification to the resident if the status changes.

### Notices (`/api/notices`)
- **GET** `/api/notices`
  - Returns all notices. Important notices are pinned to the top.
- **POST** `/api/notices`
  - *Admins only:* Creates a notice.
  - *Payload:* JSON `{ title, content, isImportant }`. If `isImportant` is true, broadcasts an email to all residents.
