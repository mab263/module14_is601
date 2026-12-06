# 🔢 Module 14 – Added BREAD Operations, JWT Authentication, Front-End Integration, and CI/CD

## 🛠️ Project Overview

This project is a web application built with FastAPI, SQLAlchemy, and PostgreSQL. It implements JWT-based user authentication and a calculation management system using BREAD operations (Browse, Read, Edit, Add, Delete).

The application includes an interactive front-end dashboard, client-side validation, automated testing with Pytest and Playwright, Docker containerization, and a CI/CD pipeline using GitHub Actions.

## 🖥️ Technologies Used

- Python 3.11
- FastAPI
- SQLAlchemy
- PostgreSQL
- Pydantic
- JWT Authentication
- Password Hashing
- HTML, CSS, and JavaScript
- Playwright
- Pytest
- Docker and Docker Compose
- GitHub Actions
- Docker Hub
- Trivy Security Scanner

## ✨ Application Features

### User Authentication
- User registration and login.
- Password hashing and verification.
- JWT generation and verification.
- Protected API endpoints.
- Authenticated user identification.
- Client-side form validation.
- Logout functionality.

### Calculation Management (BREAD)

The application provides five calculation management operations:

1. **Browse:** Retrieve and display the authenticated user's saved calculations.
2. **Read:** View the details of an individual calculation.
3. **Edit:** Update an existing calculation.
4. **Add:** Create and save a new calculation.
5. **Delete:** Remove an existing calculation.

Supported mathematical operations:
- Addition
- Subtraction
- Multiplication
- Division

Calculations are associated with individual users to prevent users from accessing or modifying another user's records.

### Front-End Dashboard

The dashboard provides:
- A calculation entry form.
- A saved calculations table.
- Read, Edit, and Delete actions.
- Calculation details.
- Success and error messages.
- Client-side input validation.
- Division-by-zero prevention.

## 🤖 Running the Application

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd module14_is601
```

### 2. Build and Start the Application

Build and start the Docker containers:

```bash
docker compose up --build -d
```

Check that the containers are running:

```bash
docker compose ps
```

### 3. Access the Application

Open your browser and navigate to:

http://localhost:8000

FastAPI interactive API documentation:

http://localhost:8000/docs

### 4. Stop the Application

```bash
docker compose down
```

## 🗄️ Database Configuration

The application uses PostgreSQL to store user accounts and calculations.

For local development outside Docker, configure the database connection:

```bash
export DATABASE_URL="postgresql://YOUR_USERNAME@127.0.0.1:5432/fastapi_db"
```

Create the application database if it does not already exist:

```bash
createdb fastapi_db
```

For automated integration testing, use a separate test database:

```bash
export TEST_DATABASE_URL="postgresql://YOUR_USERNAME@127.0.0.1:5432/fastapi_test"
```

Create the test database:

```bash
createdb fastapi_test
```

Keep the development and test databases separate.

## 📝 Running Automated Tests

The project uses Pytest for automated testing and Playwright for browser-based end-to-end testing.

Install dependencies:

```bash
pip install -r requirements.txt
```

Install Playwright Chromium:

```bash
playwright install chromium
```

Run the complete test suite:

```bash
pytest -v
```

Run only the end-to-end tests:

```bash
pytest tests/e2e/test_e2e.py -v
```

The automated tests cover:
- API functionality.
- User registration and authentication.
- Calculation BREAD operations.
- User-specific calculation access.
- Input validation.
- Error handling.
- Front-end functionality.
- Playwright browser interactions.

**Latest test results:** 497 tests passed.

## ⚙️ GitHub Actions CI/CD

GitHub Actions automates testing, Docker image building, security scanning, and deployment.

The workflow:

1. Checks out the repository.
2. Sets up Python.
3. Starts a PostgreSQL service.
4. Installs project dependencies.
5. Installs Playwright Chromium.
6. Runs the automated test suite.
7. Builds the Docker image.
8. Checks the installed setuptools version.
9. Scans the Docker image using Trivy.
10. Pushes the image to Docker Hub.

The Docker deployment runs after successful testing and security scanning when changes are pushed to the `main` branch.

## 🐳 Docker Hub Repository

[Docker Hub – mab263/module14_is601](https://hub.docker.com/r/mab263/module14_is601)

Published image tags:
- `latest`
- Git commit SHA

Pull the latest image:

```bash
docker pull mab263/module14_is601:latest
```

## 🗂️ GitHub Repository

[GitHub Repository – module14_is601](https://github.com/mab263/module14_is601)

## 📌 Project Status

- User authentication implemented.
- JWT-protected calculation endpoints implemented.
- All five BREAD operations implemented.
- Front-end dashboard completed.
- Client-side validation implemented.
- Automated tests passing (497 passed).
- GitHub Actions CI/CD pipeline successful.
- Docker image built, scanned, and published to Docker Hub.