# Verifiable Credential Wallet

A fullstack application for issuing, managing, and verifying verifiable credentials.

## Features

- Issue credentials with custom claims
- View all credentials in your wallet
- Share credentials via JSON or shareable links
- Verify credential authenticity
- Delete credentials
- Modern, responsive UI

## Tech Stack

- **Backend**: NestJS with TypeScript
- **Frontend**: React with TypeScript
- **Cryptography**: JWT (HS256) for signing
- **Storage**: File-based persistence
- **Containerization**: Docker & Docker Compose

## Prerequisites

- Node.js 20+
- Docker & Docker Compose (for containerized deployment)
- npm or yarn

## Local Development

### Backend

```bash
cd backend
npm install
npm run start:dev
```

Backend runs on `http://localhost:3001`

### Frontend

```bash
cd frontend
npm install
npm start
```

Frontend runs on `http://localhost:3000`

## Docker Deployment

### Build and Run

```bash
docker-compose up --build
```

This will:
- Build both backend and frontend
- Start backend on port 3001
- Start frontend on port 3000

### Environment Variables

Create a `.env` file in the root directory:

```
JWT_SECRET=your-secret-key-here
```

## API Endpoints

- `POST /credentials` - Issue a new credential
- `GET /credentials` - List all credentials
- `GET /credentials/:id` - Get credential by ID
- `POST /credentials/verify` - Verify a credential
- `DELETE /credentials/:id` - Delete a credential

## Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── credentials/
│   │   │   ├── dto/
│   │   │   ├── entities/
│   │   │   ├── credentials.controller.ts
│   │   │   ├── credentials.service.ts
│   │   │   └── credentials.module.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── index.tsx
│   ├── Dockerfile
│   └── package.json
└── docker-compose.yml
```

## Error Handling

The application includes comprehensive error handling:
- Input validation
- API error responses
- User-friendly error messages
- Graceful degradation

## Security Notes

- JWT secret should be changed in production
- Credentials are stored locally in file system
- No authentication required (as per requirements)


