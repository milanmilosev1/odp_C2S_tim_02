# Pulsegrid

Pulsegrid is a full-stack esports tournament platform where users can browse games, create or join teams, register for tournaments, follow matches, and manage their profile. The app includes separate user and admin experiences, with admin tools for managing tournaments, games, teams, matches, users, audit logs, and database health.

URL: https://odp-c2-s-tim-02.vercel.app

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, TypeScript, TailwindCSS, React Router |
| Backend | Node.js, Express 5, TypeScript |
| Database | MySQL 8 with master + two replica nodes |
| Auth | JWT, bcryptjs |
| API Client | Axios |
| DevOps | Docker, Docker Compose |

## Project Structure

```txt
.
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── api_services/    # Axios API service wrappers
│   │   ├── components/      # Shared UI, auth, layout, landing/admin components
│   │   ├── contexts/        # Auth context
│   │   ├── hooks/           # Custom React hooks
│   │   ├── pages/           # Landing, auth, user, admin, not found pages
│   │   ├── types/           # Frontend TypeScript types
│   │   └── models/          # DTOs and client-side models
│   └── package.json
│
├── server/                  # Express API
│   ├── src/
│   │   ├── Database/        # DB connection, repositories, DB load balancing
│   │   ├── Domain/          # Models, DTOs, enums, interfaces
│   │   ├── Middlewares/     # Auth and authorization middleware
│   │   ├── Services/        # Business logic services
│   │   ├── WebAPI/          # Controllers and validators
│   │   ├── app.ts           # Express app setup
│   │   ├── index.ts         # API server entry point
│   │   └── loadBalancer.ts  # Optional API load balancer entry point
│   └── package.json
│
├── docker/                  # MySQL master/replica setup
├── db-schema.sql            # Database schema
├── docker-compose.yml       # MySQL containers
└── README.md
```

## Features

- User registration and login
- JWT-based authentication
- Role-based access control for users and admins
- Public landing pages for tournaments, teams, and games
- User dashboard
- User profile management
- Team creation and team membership
- Team invitations
- Tournament registration
- Tournament watchlist
- Match management
- Admin dashboard
- Admin CRUD pages for users, games, teams, tournaments, and matches
- Audit log viewing
- Database health monitoring
- MySQL master/replica database setup with read load balancing

## Requirements

Make sure you have installed:

- Node.js
- npm
- Docker
- Docker Compose

## Environment Variables

### Server

Create a `.env` file inside `server/`.

Example:

```env
PORT=4000
CLIENT_URL=http://localhost:5173

JWT_SECRET=replace_this_with_a_strong_secret
SALT_ROUNDS=10

DB_NAME=odp2_db

DB_MASTER_HOST=localhost
DB_MASTER_PORT=3306
DB_MASTER_USER=root
DB_MASTER_PASSWORD=root1234
DB_MASTER_NAME=odp2_db

DB_SLAVE1_HOST=localhost
DB_SLAVE1_PORT=3307
DB_SLAVE1_USER=root
DB_SLAVE1_PASSWORD=root1234
DB_SLAVE1_NAME=odp2_db
DB_SLAVE1_WEIGHT=1

DB_SLAVE2_HOST=localhost
DB_SLAVE2_PORT=3308
DB_SLAVE2_USER=root
DB_SLAVE2_PASSWORD=root1234
DB_SLAVE2_NAME=odp2_db
DB_SLAVE2_WEIGHT=1

LB_STRATEGY=round_robin
```

Supported DB load balancing strategy defaults to `round_robin`.

### Client

Create a `.env` file inside `client/`.

Example:

```env
VITE_API_URL=http://localhost:4000/api/v1
```

If you run the optional API load balancer instead of a single API server, point this value to the load balancer URL.

## Running Locally

### 1. Start the database containers

From the project root:

```bash
docker-compose up -d
```

This starts:

| Container | Port | Purpose |
|---|---:|---|
| `project_master` | `3306` | MySQL master |
| `project_slave1` | `3307` | MySQL replica |
| `project_slave2` | `3308` | MySQL replica |

### 2. Set up replication and schema

From the project root:

```bash
docker cp docker/setup-replication.sh project_master:/setup.sh
docker exec project_master sh /setup.sh
```

This script creates the `odp2_db` database, applies the schema, imports it into the replicas, and starts replication.

### 3. Install and run the backend

```bash
cd server
npm install
npm run dev
```

The API should run at:

```txt
http://localhost:4000/api/v1
```

### 4. Install and run the frontend

In a second terminal:

```bash
cd client
npm install
npm run dev
```

The client should run at:

```txt
http://localhost:5173
```

## Optional: API Load Balancer

The server also includes an API load balancer entry point:

```bash
cd server
npm run dev:lb
```

By default, it listens on:

```txt
http://localhost:4000
```

Be careful not to run the regular API server and the API load balancer on the same port. If needed, change `PORT` or `LB_PORT` in the server `.env`.

## Available Scripts

### Client

```bash
npm run dev       # Start Vite development server
npm run build     # Type-check and build frontend
npm run lint      # Run ESLint
npm run preview   # Preview production build
```

### Server

```bash
npm run dev        # Start API with nodemon + ts-node
npm run dev:api    # Same as dev
npm run dev:lb     # Start API load balancer
npm run build      # Compile TypeScript
npm run start      # Run compiled API
npm run start:lb   # Run compiled load balancer
npm run typecheck  # Type-check without emitting files
```

## API Overview

Main API groups:

| Route Prefix | Purpose |
|---|---|
| `/api/v1/auth` | Authentication |
| `/api/v1/users` | User management |
| `/api/v1/games` | Game management |
| `/api/v1/teams` | Team management, members, invitations |
| `/api/v1/tournaments` | Tournament management, registrations, watchlist |
| `/api/v1/matches` | Match management and match players |
| `/api/v1/health` | Database node health |
| `/api/v1/audits` | Audit logs |

## Database Schema

The database is centered around users, games, teams, tournaments, and matches.

### Main Tables

| Table | Description |
|---|---|
| `users` | Registered users, authentication data, roles, profile data |
| `games` | Supported games with genre, logo, and max team size |
| `teams` | Teams linked to games |
| `teamMembers` | Many-to-many relationship between users and teams |
| `teamInvitations` | Invitations between users for joining teams |
| `tournaments` | Tournament metadata, dates, format, status, prize pool |
| `tournamentRegistrations` | Teams registered for tournaments |
| `matches` | Matches within tournaments |
| `matchPlayers` | Players participating in matches |
| `userWatchlist` | User-saved tournaments |
| `auditLogs` | Admin/activity audit history |

## Authentication and Roles

The app uses JWT authentication. After login/register, the client stores the token and sends it with protected API requests.

Supported roles:

| Role | Access |
|---|---|
| `user` | User dashboard, tournaments, games, teams, profile |
| `admin` | Admin dashboard, users, games, teams, tournaments, matches, health, audits |

## Notes

- The Docker database name is `odp2_db`.
- The backend code has fallback defaults, but local development should use explicit `.env` values to avoid database name mismatches.
- Writes go to the master database.
- Reads are routed through the database load balancing layer.
- The database health service periodically checks master and replica status.
- The schema is currently maintained through `db-schema.sql` and `docker/setup-replication.sh`; there is no migration tool configured yet.

## Build

To build both apps:

```bash
cd server
npm install
npm run build

cd ../client
npm install
npm run build
```
