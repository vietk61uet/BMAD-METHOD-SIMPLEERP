# Development Setup Guide

This guide will help you set up the Simple ERP development environment.

## Prerequisites

### Required Software

| Software | Version | Download |
|----------|---------|----------|
| Docker Desktop | Latest | [docker.com](https://www.docker.com/products/docker-desktop) |
| Node.js | 18+ LTS | [nodejs.org](https://nodejs.org/) |
| Java JDK | 17+ LTS | [adoptium.net](https://adoptium.net/) |
| Maven | 3.9+ | [maven.apache.org](https://maven.apache.org/download.cgi) |
| Git | Latest | [git-scm.com](https://git-scm.com/) |

### Optional but Recommended

- **IDE**: IntelliJ IDEA (recommended) or VS Code
- **Database Client**: pgAdmin, DBeaver, or TablePlus
- **API Client**: Postman or Insomnia

## Quick Start (Docker)

The fastest way to get started:

```bash
# Clone the repository
git clone <repository-url>
cd simple-erp

# Copy environment file
cp .env.example .env

# Start all services
docker-compose up -d

# Wait for services to be ready (about 30-60 seconds)
docker-compose logs -f backend
```

**Access the application:**
- Frontend: http://localhost
- Backend API: http://localhost:8080/api
- API Documentation: http://localhost:8080/swagger-ui.html

**Default credentials:**
- Username: `admin`
- Password: `admin123`

## Local Development Setup

### 1. Database Setup

```bash
# Start only PostgreSQL
docker-compose up -d postgres

# Or use local PostgreSQL if installed
# Create database manually:
# CREATE DATABASE simpleerp;
# CREATE USER erpuser WITH PASSWORD 'erpsecret';
# GRANT ALL PRIVILEGES ON DATABASE simpleerp TO erpuser;
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Copy environment file
cp .env.example .env

# Build the project
./mvnw clean install

# Run the application
./mvnw spring-boot:run

# Or run with dev profile
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

**Backend will be available at:** http://localhost:8080

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

**Frontend will be available at:** http://localhost:5173

## Development Workflow

### Daily Development

```bash
# 1. Pull latest changes
git checkout develop
git pull origin develop

# 2. Create feature branch
git checkout -b feature/your-feature

# 3. Make changes and commit
git add .
git commit -m "feat: your feature description"

# 4. Push branch
git push origin feature/your-feature

# 5. Create Pull Request on GitHub
```

### Running Tests

**Backend:**
```bash
cd backend

# Run unit tests
./mvnw test

# Run with coverage
./mvnw clean verify

# Run specific test
./mvnw test -Dtest=EmployeeServiceTest
```

**Frontend:**
```bash
cd frontend

# Run unit tests
npm test

# Run with UI
npm run test:ui

# Run with coverage
npm run test -- --coverage
```

### Code Quality

**Backend:**
```bash
# Check code style
./mvnw checkstyle:check

# Generate site report
./mvnw site
```

**Frontend:**
```bash
# Run linter
npm run lint

# Fix linting issues
npm run lint -- --fix

# Format code
npm run format
```

## Project Structure

```
simple-erp/
├── frontend/              # React + TypeScript + Vite
│   ├── src/
│   │   ├── api/          # API clients
│   │   ├── components/   # React components
│   │   ├── hooks/        # Custom hooks
│   │   ├── pages/        # Page components
│   │   ├── stores/       # Zustand stores
│   │   ├── types/        # TypeScript types
│   │   └── utils/        # Utilities
│   ├── package.json
│   └── vite.config.ts
├── backend/               # Spring Boot + Java
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/simpleerp/
│   │   │   │       ├── config/      # Configuration
│   │   │   │       ├── controller/  # REST controllers
│   │   │   │       ├── dto/         # Data transfer objects
│   │   │   │       ├── entity/      # JPA entities
│   │   │   │       ├── repository/  # Spring Data repos
│   │   │   │       ├── security/    # Security config
│   │   │   │       └── service/     # Business logic
│   │   │   └── resources/
│   │   │       └── db/migration/   # Flyway migrations
│   │   └── test/                     # Tests
│   └── pom.xml
├── docker-compose.yml     # Docker orchestration
├── .env.example          # Environment template
└── docs/                 # Documentation
```

## Environment Variables

### Backend (.env)

```bash
# Database
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/simpleerp
SPRING_DATASOURCE_USERNAME=erpuser
SPRING_DATASOURCE_PASSWORD=erpsecret

# JWT
JWT_SECRET=your-256-bit-secret-key-here-minimum-32-characters-long
JWT_EXPIRATION=86400000

# Server
SERVER_PORT=8080
SPRING_PROFILES_ACTIVE=dev
```

### Frontend (.env)

```bash
# API URL
VITE_API_URL=http://localhost:8080/api
```

## Database Migrations

We use Flyway for database migrations:

```bash
# Migrations are automatically applied on startup
# To create a new migration:

# 1. Create file in backend/src/main/resources/db/migration/
# V{version}__description.sql

# Example: V3__add_new_table.sql
```

## Debugging

### Backend Debugging

**Using IntelliJ IDEA:**
1. Open `SimpleErpApplication.java`
2. Click Debug button or press `Shift+F9`
3. Set breakpoints in code

**Using VS Code:**
1. Install "Extension Pack for Java"
2. Open Debug panel
3. Select "Launch Backend" configuration
4. Press F5

### Frontend Debugging

**Browser DevTools:**
- React DevTools extension
- Network tab for API calls
- Console for errors

**VS Code:**
1. Install "Debugger for Chrome" extension
2. Run `npm run dev`
3. Press F5 to start debugging

## Common Issues

### Port Already in Use

```bash
# Find process using port 8080
lsof -i :8080

# Kill process
kill -9 <PID>

# Or use different port
SERVER_PORT=8081 ./mvnw spring-boot:run
```

### Database Connection Failed

```bash
# Check if PostgreSQL is running
docker-compose ps

# Check logs
docker-compose logs postgres

# Reset database
docker-compose down -v
docker-compose up -d postgres
```

### Node Modules Issues

```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Maven Dependencies

```bash
# Clear Maven cache
./mvnw clean

# Re-download dependencies
./mvnw dependency:purge-local-repository
./mvnw install
```

## API Documentation

Once backend is running, access:
- Swagger UI: http://localhost:8080/swagger-ui.html
- OpenAPI JSON: http://localhost:8080/v3/api-docs

## Useful Commands

### Docker

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Rebuild and start
docker-compose up -d --build

# Reset everything (including data)
docker-compose down -v
```

### Backend

```bash
# Build JAR
./mvnw clean package

# Run JAR
java -jar target/simple-erp-backend-0.1.0.jar

# Run with specific profile
./mvnw spring-boot:run -Dspring-boot.run.profiles=docker
```

### Frontend

```bash
# Development server
npm run dev

# Production build
npm run build

# Preview production build
npm run preview

# Type checking
npx tsc --noEmit
```

## Contributing

1. Read [GIT_WORKFLOW.md](./GIT_WORKFLOW.md)
2. Create feature branch from `develop`
3. Make your changes
4. Run tests and ensure they pass
5. Create Pull Request to `develop`
6. Request review

## Resources

- [Spring Boot Documentation](https://docs.spring.io/spring-boot/docs/current/reference/html/)
- [React Documentation](https://react.dev/)
- [Material-UI Documentation](https://mui.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

## Support

If you encounter issues:

1. Check this guide's troubleshooting section
2. Review logs: `docker-compose logs`
3. Check [docs/](./) for specific topics
4. Create an issue in the repository
