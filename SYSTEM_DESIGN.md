# System Design: Society Maintenance Tracker

## Overview
The Society Maintenance Tracker is a full-stack Next.js application designed to streamline the reporting, tracking, and resolution of maintenance issues within an apartment complex. It features role-based access control (Admin and Resident), a unified notification system, and an automated overdue detection mechanism.

The architecture leverages Next.js App Router for both backend APIs and frontend UI, Prisma ORM with SQLite for rapid setup and local persistence, and NextAuth.js for secure authentication. 

## 1. Complaint History Model

### Database Schema Design
The complaint lifecycle is modeled using two primary tables: `Complaint` and `ComplaintHistory`.

- **Complaint Table:** Acts as the primary entity holding the current state of a reported issue. It stores the `title`, `description`, `category`, `status` (OPEN, IN_PROGRESS, RESOLVED), `priority`, and `isOverdue` flag.
- **ComplaintHistory Table:** Acts as an append-only ledger for every state change. It maintains a foreign key `complaintId` linking back to the parent complaint. 

### Implementation Details
Whenever an Admin updates a complaint's status or priority via the `PATCH /api/complaints/[id]` route, a transaction-like approach is used. We use Prisma's nested writes to update the `Complaint` table and simultaneously `create` a new record in the `ComplaintHistory` table. 

This guarantees that:
1. The history is immutable and chronologically accurate.
2. We capture the `actorId` and `actorName` (the Admin who made the change).
3. Optional `notes` provided by the Admin are safely preserved.

The Resident dashboard reconstructs the timeline by fetching the `Complaint` and joining the `ComplaintHistory` ordered by `createdAt` ascending.

## 2. Overdue Detection Mechanism

Detecting overdue complaints efficiently is critical for preventing issues from falling through the cracks. Instead of relying on complex background cron jobs (which are difficult to manage in serverless environments or zero-setup local deployments), the system uses a **Lazy-Evaluation pattern** combined with environment configuration.

### Implementation Details
1. **Configurable Threshold:** The system reads `OVERDUE_DAYS_THRESHOLD` from the environment variables (defaulting to 2 days).
2. **On-the-fly Evaluation:** Whenever the `GET /api/complaints` route is hit (which populates the Admin Dashboard and Complaints list), the server runs a `checkOverdue(complaints)` utility function.
3. **Calculation:** The function iterates through all non-resolved complaints. It calculates the difference in days between the current server time and the complaint's `createdAt` timestamp using `date-fns`.
4. **State Synchronization:** If the difference exceeds the threshold and `isOverdue` is currently false, the server asynchronously updates the database flag to `true`. 

This approach ensures the Admin dashboard always displays accurate data when loaded, highlighting overdue items in red and sorting them to the top of the list automatically, without requiring external chronographic dependencies.

## 3. Photo Handling

Handling image uploads securely and efficiently is a core requirement for context-rich complaints.

### Implementation Details
- **Frontend Submission:** The New Complaint form (`app/resident/complaints/new`) uses the standard HTML5 `FormData` API to bundle text fields and the binary `File` object.
- **Backend Processing:** The `POST /api/complaints` route intercepts the multipart form data.
- **Storage:** For this zero-setup portable architecture, images are stored directly in the local file system within the Next.js `public/uploads` directory. 
- **Security & Naming:** The uploaded file is read into a buffer. We generate a unique UUIDv4 string for the filename, append the original extension, and write the file. This prevents file overwrite collisions and directory traversal attacks.
- **Database Link:** Only the relative path (e.g., `/uploads/uuid.jpg`) is saved in the database under `photoUrl`.

*Note: For a production cloud deployment (like Vercel), this local storage mechanism would be swapped with an S3-compatible blob storage provider (e.g., AWS S3, Cloudinary, or Vercel Blob) since serverless environments have ephemeral file systems.*

## 4. Notification Flow

The notification system ensures residents are kept in the loop regarding their complaints and global society updates. It utilizes `nodemailer` for email delivery.

### Implementation Details
We implemented a dynamic `lib/email.ts` utility that acts as a singleton transporter.
- **Fallback to Ethereal:** If SMTP credentials are not provided in the environment variables, the system gracefully falls back to creating a temporary Ethereal test account. This is a massive boon for local development, as it prints a preview URL in the console, mimicking real email delivery without any setup.
- **Trigger Points:**
  1. **Status Updates:** When an Admin updates a complaint status via the `PATCH` route, the backend checks if the `status` string has changed. If so, it dispatches an email to the resident containing the new status and any Admin notes.
  2. **Important Notices:** When an Admin creates a new Notice with the `isImportant` flag checked via `POST /api/notices`, the system fetches all users with the `RESIDENT` role and dispatches a broadcast email containing the notice details.

This decoupled utility ensures that the core application logic isn't bogged down by email routing complexities, making it easy to swap Ethereal for Resend or SendGrid in production by simply changing environment variables.
