# 🏥 Sanctuary — Connected Care

Sanctuary is a secure, state-of-the-art prescription and care coordination platform designed to bridge patients, doctors, and pharmacies. Featuring a modern, premium **Liquid Glass** color theme and custom dashboard views for each role, Sanctuary integrates clinical reliability with cutting-edge user experience.

---

## ✨ Features

### 👤 Role-Based Portals
*   **Patients**: Browse specialists, book clinical appointments, track current prescriptions, and consult the built-in AI Prescriptions Assistant.
*   **Doctors**: Manage schedules, view patient histories, and write electronic prescriptions using the Interactive Prescription Builder.
*   **Pharmacies**: Maintain live drug inventory, monitor low-stock levels, verify batch details/expiry dates, and process prescriptions.

### 🧪 Advanced UI & Design System
*   **Liquid Glass Aesthetic**: Glassmorphism elements featuring rich frosted glass backdrops (`backdrop-filter`), delicate translucent borders, and soft shadows.
*   **calming Palette**: Curated pastel-clinical gradients ("Hands of Angel" theme) that eliminate harsh white screens while maintaining high contrast and readability.
*   **Fully Responsive Layout**: Optimizations for desktop, tablet, and mobile screens.

---

## 🛠️ Technology Stack

*   **Core Framework**: [Next.js](https://nextjs.org/) (App Router)
*   **Database**: [Prisma ORM](https://www.prisma.io/) with a lightweight, secure SQLite database.
*   **Authentication**: Secure custom middleware using HTTP-only cookies, `bcryptjs` for password hashing, and `jose` for token generation.
*   **AI Engine**: Custom AI helper for explaining prescriptions and drug interactions.
*   **Styling**: Modern, modular Vanilla CSS with global CSS custom properties.

---

## 🚀 Getting Started

### Prerequisites
*   Node.js (v18.x or later)
*   npm or yarn

### Installation

1.  **Clone the Repository**:
    ```bash
    git clone <your-repo-url>
    cd sanctuary
    ```

2.  **Install Dependencies**:
    ```bash
    npm install
    ```

3.  **Configure Environment Variables**:
    Create a `.env` file in the root directory and add the following keys:
    ```env
    DATABASE_URL="file:./dev.db"
    AUTH_SECRET="your-ultra-secure-jwt-auth-secret-here"
    ANTHROPIC_API_KEY="your-anthropic-api-key"
    ```

4.  **Run Database Setup**:
    Initialize the SQLite database, run migrations, and load seed data (doctors, patient accounts, pharmacies, etc.):
    ```bash
    npm run setup
    ```
    *(This script executes `prisma generate`, `prisma db push`, and seeds the database)*

5.  **Start the Development Server**:
    ```bash
    npm run dev
    ```

    Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## 📁 Project Structure

```text
├── app/                  # Next.js App Router Pages & API routes
│   ├── api/              # Auth, Prescriptions, Doctors API endpoints
│   ├── dashboard/        # Patient Dashboard
│   ├── doctor/           # Doctor Panel (Appointments & Prescriptions)
│   ├── pharmacy/         # Pharmacy Panel (Inventory & Operations)
│   ├── globals.css       # Core design system stylesheet (Liquid Glass theme)
│   └── layout.tsx        # Root HTML layout & Auth context wrapper
├── components/           # Reusable Modular React Components
├── lib/                  # Auth Context and Prisma Client Configuration
├── prisma/               # Schema design, migrations, and seed scripts
└── package.json          # Dependency and script configuration
```

---

## 🤝 Seed Credentials
For testing and demo purposes, the database comes pre-seeded with sample users:

| Role | Email | Password |
|---|---|---|
| **Patient** | `sarah@demo.com` | `demo1234` |
| **Doctor** | `elena@demo.com` | `demo1234` |
| **Pharmacy** | `metro@demo.com` | `demo1234` |
