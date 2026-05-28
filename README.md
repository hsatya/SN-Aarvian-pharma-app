# SN-Aarvian Medical Representative (MR) App

## Project Overview

The **SN-Aarvian MR App** is a mobile application specifically designed for pharmaceutical Medical Representatives (MRs). The core objective of this application is to provide a functional and structured tool for MRs to log doctor visits, track product promotions, and maintain a historical record of interactions.

The platform is designed to be scalable for future reporting and analytics features. It consists of a React Native (Expo) mobile frontend and a Node.js (Express) backend linked to a Supabase PostgreSQL database.

## Tech Stack

### Frontend (Mobile App)
- **Framework**: React Native
- **Toolkit**: Expo (`v54`)
- **Language**: JavaScript

### Backend (API)
- **Runtime**: Node.js
- **Framework**: Express (`v5.2.1`)
- **Database/BaaS**: Supabase (PostgreSQL, Auth)
- **Database Driver**: `@supabase/supabase-js`

## Project Structure

The project is structured as a monorepo containing both the frontend and backend applications, along with database schemas.

```
SN-Aarvian-pharma-app/
│
├── frontend/             # Expo React Native App (Mobile UI)
│   ├── App.js            # App entry point
│   ├── package.json      # Frontend dependencies
│   └── ...
│
├── backend/              # Node.js Express Server
│   ├── server.js         # Backend server entry point
│   ├── package.json      # Backend dependencies
│   └── ...
│
└── schema.sql            # Supabase PostgreSQL database schema definitions
```

## Database Schema

The backend relies on a Supabase PostgreSQL database. The core tables documented in `schema.sql` are:

- **`profiles`**: Stores Medical Representative details (First Name, Last Name, Employee ID, Region), linked to Supabase Auth users.
- **`doctors`**: Stores doctor details (Name, Specialization, Hospital/Clinic, City, Phone).
- **`products`**: Stores details of pharmaceutical products/samples.
- **`visits`**: Logs interactions between MRs and Doctors (Date, Notes, Location, Status).
- **`visit_products`**: A pivot table recording the samples/promotional products distributed during a specific visit.

## Setup Instructions

### Prerequisites
- Node.js installed locally.
- Expo CLI (`npm install -g expo-cli`).
- A Supabase Project configured with the provided `schema.sql`.

### 1. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables: Create a `.env` file in the `backend/` directory with your Supabase credentials:
   ```env
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

### 2. Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Expo development server:
   ```bash
   npm start
   ```
4. Use the Expo Go app on your physical mobile device or an emulator (Android Studio / Xcode) to run the application.

## Future Roadmap
- Implementation of Analytics and Reporting Dashboards.
- Offline access and synchronization features.
