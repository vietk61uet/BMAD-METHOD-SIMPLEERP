# Simple ERP Frontend

React + TypeScript + Vite + Material-UI frontend for the Simple ERP system.

## Tech Stack

- **Framework**: React 18
- **Language**: TypeScript 5
- **Build Tool**: Vite 5
- **UI Library**: Material-UI v5
- **State Management**: React Query + Zustand
- **Routing**: React Router v6
- **Forms**: React Hook Form + Zod

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm test` | Run tests |
| `npm run test:ui` | Run tests with UI |
| `npm run lint` | Run ESLint |
| `npm run format` | Format code with Prettier |

## Project Structure

```
src/
├── api/              # API clients and axios config
├── components/       # React components
│   ├── common/       # Shared components
│   ├── layout/       # Layout components
│   └── forms/        # Form components
├── hooks/            # Custom React hooks
├── pages/            # Page components
├── stores/           # Zustand stores
├── theme/            # Material-UI theme
├── types/            # TypeScript types
└── utils/            # Utility functions
```

## Environment Variables

Create `.env` file:

```
VITE_API_URL=http://localhost:8080/api
```

## Development Guidelines

1. Use TypeScript for type safety
2. Follow Material-UI design patterns
3. Use React Query for server state
4. Use Zustand for client state
5. Write tests for components and hooks

## Docker

```bash
# Build image
docker build -t simple-erp-frontend .

# Run container
docker run -p 80:80 simple-erp-frontend
```
