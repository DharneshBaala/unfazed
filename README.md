# Unfazed

**Unfazed** is a mental-wellbeing platform built to bring clients, therapists, and administrators together in one application.

This repository contains the complete project, with the frontend and backend maintained in separate folders.

## Project Structure

```text
UNFAZED1/
├── unfazed-backend/
├── unfazed-frontend/
└── README.md
```

- **unfazed-backend/** - Backend API, database integration, authentication, and server-side application features.
- **unfazed-frontend/** - React frontend and user interface.
- **README.md** - Main documentation for the complete Unfazed project.

## Application Overview

Unfazed is organized around three user roles:

- **Clients** - Use the client-facing portal and platform features.
- **Therapists** - Access therapist-facing tools and manage their work through the platform.
- **Administrators** - Use administrative tools to manage the platform.

## Main Features

- User Authentication
- Client Portal
- Therapist Portal
- Admin Dashboard
- Therapist Management and Assignment
- Appointment Scheduling
- Real-Time Messaging
- Notes Management
- Payments and Invoices
- Packages and Subscriptions
- Notifications
- Analytics

## Technology Stack

### Frontend

- React
- Vite
- React Router
- Axios
- Socket.IO Client
- Tailwind CSS
- Recharts
- React Hook Form
- Lucide React

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- Socket.IO
- JSON Web Tokens (JWT)
- bcryptjs
- Razorpay
- Nodemailer
- Multer
- AWS SDK
- PDFKit
- node-cron

## Prerequisites

Before running the project, install:

- Node.js
- npm
- Git
- MongoDB (local installation or MongoDB Atlas)

Some features may also require credentials for external services such as payment processing, email, and file storage.

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/DharneshBaala/unfazed.git
cd unfazed
```

### 2. Backend Setup

Navigate to the backend folder:

```bash
cd unfazed-backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the `unfazed-backend` folder.

Configure the required environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
FRONTEND_URL=http://localhost:5173
```

Add any additional credentials required by the integrations enabled in your environment, using the variable names expected by the backend source code.

Start the backend development server:

```bash
npm run dev
```

Backend default URL:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

### 3. Frontend Setup

Open a second terminal from the project root.

Navigate to the frontend folder:

```bash
cd unfazed-frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend development server:

```bash
npm run dev
```

Vite will display the frontend URL in your terminal. The default development port is usually:

```text
http://localhost:5173
```

Make sure the frontend API configuration points to your running backend address.

## Available Commands

### Backend Commands

Run these commands inside `unfazed-backend`.

| Command | Description |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start development server |
| `npm start` | Start production server |
| `npm run seed:therapists` | Run therapist seeding script |
| `npm run create:admin` | Run admin creation script |

### Frontend Commands

Run these commands inside `unfazed-frontend`.

| Command | Description |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview production build |

## Running the Complete Application

Run the backend and frontend in two separate terminals.

**Terminal 1 - Backend**

```bash
cd unfazed-backend
npm run dev
```

**Terminal 2 - Frontend**

```bash
cd unfazed-frontend
npm run dev
```

Start the backend first, then start the frontend.

## Security

- Never commit `.env` files.
- Do not expose API keys, database credentials, access tokens, or passwords.
- Keep environment files and local configuration out of Git.
- Never place private credentials in frontend code.
- Use test credentials and sample data during development.
- Do not publish real client or therapist information.
- Configure production URLs, database access, CORS, and external service credentials securely before deployment.

## GitHub Repository

[Unfazed - GitHub Repository](https://github.com/DharneshBaala/unfazed)

---

**Built with React, Node.js, Express, MongoDB, and Socket.IO.**