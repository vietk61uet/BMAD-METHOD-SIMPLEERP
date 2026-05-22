# Simple ERP

A lightweight, web-based ERP system for small and medium businesses to manage employees and products.

## Project Structure

```
simple-erp/
├── frontend/          # React + TypeScript + Vite + Material-UI
├── backend/           # Spring Boot + Java + PostgreSQL
├── docker/            # Docker configurations
├── docs/              # Documentation
└── README.md          # This file
```

## Quick Start

See [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md) for detailed setup instructions.

### Prerequisites

- Docker & Docker Compose
- Node.js 18+ (for local frontend development)
- Java 17+ (for local backend development)
- Maven 3.9+ (for local backend development)

### Run with Docker

```bash
docker-compose up -d
```

Access the application:
- Frontend: http://localhost
- Backend API: http://localhost:8080/api
- API Documentation: http://localhost:8080/swagger-ui.html

## Documentation

- [Development Guide](./docs/DEVELOPMENT.md) - Setup and development workflow
- [Architecture](./docs/ARCHITECTURE.md) - System architecture overview
- [API Documentation](./docs/API.md) - API endpoints and usage
- [Database Schema](./docs/DATABASE.md) - Database design

## License

MIT
