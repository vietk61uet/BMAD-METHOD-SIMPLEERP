# Simple ERP Backend

Spring Boot + Java + PostgreSQL backend for the Simple ERP system.

## Tech Stack

- **Framework**: Spring Boot 3.2
- **Language**: Java 17
- **Security**: Spring Security + JWT
- **Data Access**: Spring Data JPA
- **Database**: PostgreSQL 14+
- **Migration**: Flyway
- **Build Tool**: Maven

## Quick Start

```bash
# Build the project
./mvnw clean install

# Run the application
./mvnw spring-boot:run

# Run with dev profile
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `./mvnw clean install` | Build and test |
| `./mvnw spring-boot:run` | Run application |
| `./mvnw test` | Run tests |
| `./mvnw verify` | Run tests with coverage |

## Project Structure

```
src/main/java/com/simpleerp/
├── config/           # Configuration classes
├── controller/       # REST controllers
├── dto/              # Data transfer objects
│   ├── request/      # Request DTOs
│   └── response/     # Response DTOs
├── entity/           # JPA entities
├── exception/        # Exception handling
├── repository/       # Spring Data repositories
├── security/         # Security configuration
└── service/          # Business logic

src/main/resources/
├── application.yml       # Main config
├── application-dev.yml   # Dev profile
├── application-docker.yml # Docker profile
└── db/migration/       # Flyway migrations
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `SPRING_DATASOURCE_URL` | Database URL | `jdbc:postgresql://localhost:5432/simpleerp` |
| `SPRING_DATASOURCE_USERNAME` | DB username | `erpuser` |
| `SPRING_DATASOURCE_PASSWORD` | DB password | `erpsecret` |
| `JWT_SECRET` | JWT signing key | (required) |
| `JWT_EXPIRATION` | Token expiration (ms) | `86400000` |
| `SERVER_PORT` | Server port | `8080` |

## API Documentation

When running, access:
- Swagger UI: http://localhost:8080/swagger-ui.html
- OpenAPI JSON: http://localhost:8080/v3/api-docs

## Database Migrations

Migrations are in `src/main/resources/db/migration/`:

- `V1__init_schema.sql` - Initial schema
- `V2__seed_data.sql` - Seed data

Migrations run automatically on startup.

## Docker

```bash
# Build image
docker build -t simple-erp-backend .

# Run container
docker run -p 8080:8080 simple-erp-backend
```

## Development Guidelines

1. Use constructor injection
2. Return ResponseEntity from controllers
3. Use DTOs for API contracts
4. Validate inputs with Jakarta Validation
5. Write unit and integration tests
