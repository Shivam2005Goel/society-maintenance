# Premium Society Management System

A comprehensive, highly attractive Next.js application designed for modern apartment societies. Built with a focus on stunning **glassmorphism UI**, seamless **Light/Dark modes**, and robust functionality, this system allows societies to manage everything from maintenance complaints to gate security and community polls efficiently.

## 🚀 Features

### Core Modules
1. **Maintenance Complaints & Tracking**
   - **Residents:** Raise complaints with photo uploads and track their status history.
   - **Admins:** Update statuses (Open, In-Progress, Resolved), set priority, and add notes. Overdue issues are automatically flagged.
2. **Gate Security (Visitor Management)**
   - **Residents:** Pre-approve expected guests, deliveries, and maintenance workers with expected arrival times.
   - **Admins/Security:** View pending visitors, approve walk-ins, and log exact entry and exit times at the gate.
3. **Community Polls & Surveys**
   - **Admins:** Gather resident consensus by creating polls with multiple options.
   - **Residents:** Cast votes and view beautifully animated, live progress bars showing voting percentages.
4. **Amenities Booking**
   - Book clubhouse, gym, and swimming pool slots. Prevents double-booking overlaps dynamically.
5. **Dues & Payments Tracking**
   - **Admins:** Generate maintenance bills with due dates.
   - **Residents:** View pending dues and mark payments (with beautiful confetti animations upon clearing dues).
6. **Notice Board & Email Broadcasting**
   - **Admins:** Post notices. If marked "Important," the system automatically broadcasts an email to all registered residents.

### UI & Aesthetics
- **Premium Glassmorphism:** Features translucent panels (`backdrop-blur-xl`), soft shadows, and clean borders across the entire app.
- **Dynamic Theming:** Seamless Light/Dark mode toggling using `next-themes`. In dark mode, the app uses a deep slate background with subtle, ambient mesh gradients for a highly polished look.
- **Micro-Animations:** Powered by `framer-motion` for smooth page transitions and interactive hover scaling on cards.

## 🛠 Tech Stack
- **Framework:** Next.js 15 (App Router)
- **Styling:** Tailwind CSS v4, Framer Motion, Lucide React
- **Database:** SQLite via Prisma ORM
- **Authentication:** NextAuth.js (Credentials Provider)
- **Emails:** Nodemailer (with Ethereal fallback for zero-config local testing)

## 📦 Local Setup Instructions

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

## 🔑 Testing & Roles
- **Registration Logic:** For easy testing, the **first user** who registers is automatically assigned the `ADMIN` role. All subsequent registrations will be assigned the `RESIDENT` role.
- **Emails:** By default, the app uses Ethereal Email (a mock SMTP service). When an email is sent, check your terminal/console for a preview URL to view the email in your browser.

## 🌐 Deployment
While this project uses a local SQLite database and local file uploads for rapid testing, deploying it to production requires:
1. Swapping SQLite for PostgreSQL (update `provider = "postgresql"` in `schema.prisma`).
2. Integrating a cloud storage provider (like AWS S3) in `app/api/complaints/route.ts` instead of writing to the local `/public/uploads` directory.
3. Adding real SMTP credentials in your environment variables.
