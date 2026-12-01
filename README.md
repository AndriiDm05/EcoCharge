# EcoCharge – Smart EV Charging Planner

EcoCharge is a full-stack web application that helps electric vehicle users identify environmentally friendly charging periods based on UK electricity generation forecasts and manage charging station reservations.

The application was developed as a technical recruitment assignment for the Intern Software Engineer position at Codibly / Spyrosoft.

## Live Demo

- **Frontend:** [https://ecocharge-vert.vercel.app](https://ecocharge-vert.vercel.app)
- **Backend API:** [https://ecocharge-api.onrender.com/api](https://ecocharge-api.onrender.com/api)
- **Health Check:** [https://ecocharge-api.onrender.com/health](https://ecocharge-api.onrender.com/health)

> The backend is hosted on Render's free tier. The first request after a period of inactivity may take longer due to a cold start.

## Features

### Energy Dashboard

- Electricity generation forecasts for today, tomorrow and the day after tomorrow.
- Interactive charts displaying the electricity generation mix.
- Calculation of the average clean energy percentage.
- Identification of the cleanest day among days with complete forecast data.
- Handling of incomplete and unavailable forecast data.

### Smart Charging

- Charging duration selection from 1 to 6 hours.
- Identification of the continuous charging window with the highest average clean energy percentage.
- Analysis of forecasts for tomorrow and the day after tomorrow.
- Support for charging windows that span midnight.
- Direct navigation from the recommended charging window to the reservation form.

### Charging Station Reservations

- Three predefined charging stations.
- Persistent reservations stored in PostgreSQL.
- Creation, listing and cancellation of user reservations.
- Prevention of overlapping reservations for the same charging station.
- Validation of charging duration and reservation start time.
- Interactive calendar with station filtering and multiple calendar views.
- Protection against concurrent overlapping reservation requests.

### Additional Features

- Responsive user interface.
- English and Polish localization.
- Persistent language preferences.
- Localized error messages.
- Route-based lazy loading and code splitting.

## Technology Stack

| Layer              | Technologies                         |
| ------------------ | ------------------------------------ |
| Frontend           | React, TypeScript, Vite              |
| Backend            | C#, ASP.NET Core 10 Web API          |
| Database           | PostgreSQL, Neon                     |
| ORM                | Entity Framework Core, Npgsql        |
| HTTP Communication | Axios, ASP.NET Core HttpClient       |
| Routing            | React Router                         |
| Data Visualization | Recharts                             |
| Calendar           | FullCalendar                         |
| Localization       | i18next, react-i18next               |
| Icons              | Lucide React                         |
| Backend Testing    | xUnit                                |
| Frontend Testing   | Vitest, React Testing Library, jsdom |
| Code Quality       | ESLint, TypeScript                   |
| Deployment         | Docker, Render, Vercel               |
| Version Control    | Git, GitHub                          |

## Architecture

The application follows a client-server architecture with separate frontend, backend and database layers.

```text
                    React + TypeScript
                         Vercel
                            |
                       HTTPS / REST
                            |
                     ASP.NET Core API
                      Render / Docker
                       /           \
                      /             \
                 EF Core          HttpClient
                    |                 |
                PostgreSQL      Carbon Intensity
                   Neon               API
```

The frontend communicates with the backend through a REST API. The backend contains the business logic, input validation, energy forecast processing and reservation management.

Electricity generation data is retrieved from the public UK Carbon Intensity API, while charging stations and reservations are stored in a cloud-hosted PostgreSQL database.

## Project Structure

```text
EcoCharge/
├── backend/
│   ├── Controllers/
│   ├── Data/
│   ├── DTOs/
│   ├── Models/
│   ├── Services/
│   ├── Migrations/
│   ├── Program.cs
│   ├── Dockerfile
│   └── EcoCharge.Api.csproj
├── frontend/
│   ├── src/
│   │   ├── AppRouter/
│   │   ├── components/
│   │   ├── constants/
│   │   ├── i18n/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── tests/
│   │   ├── types/
│   │   └── utils/
│   ├── package.json
│   ├── vitest.config.ts
│   └── vercel.json
├── tests/
│   └── backend/
│       ├── Helpers/
│       └── Services/
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- .NET 10 SDK
- Node.js (24 or later, compatible with the project's frontend dependencies)
- npm
- PostgreSQL database or Neon account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/AndriiDm05/EcoCharge.git
cd EcoCharge
```

### 2. Configure and Run the Backend

Navigate to the backend directory:

```bash
cd backend
dotnet restore
```

Configure the database connection using .NET User Secrets:

```bash
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "YOUR_CONNECTION_STRING"
```

Example connection string for Neon:

```text
Host=YOUR_HOST;Port=5432;Database=YOUR_DATABASE;Username=YOUR_USER;Password=YOUR_PASSWORD;SSL Mode=Require;Channel Binding=Require
```

Install the Entity Framework Core CLI if it is not already installed:

```bash
dotnet tool install --global dotnet-ef --version "10.*"
```

Apply database migrations:

```bash
dotnet ef database update -- --environment Development
```

The initial migration creates the required database tables and seeds three charging stations.

Run the backend:

```bash
dotnet run
```

The backend should be available at:

```text
http://localhost:5133
```

Health check:

```text
http://localhost:5133/health
```

### 3. Configure and Run the Frontend

Open a separate terminal and navigate to the frontend directory:

```bash
cd frontend
npm ci
```

Create a `.env` file in the frontend directory with the following content:

```env
VITE_API_URL=http://localhost:5133/api
```

Run the development server:

```bash
npm run dev
```

Open the application:

```text
http://localhost:5173
```

## Environment Variables

### Backend

| Variable                               | Description                              |
| -------------------------------------- | ---------------------------------------- |
| `ConnectionStrings__DefaultConnection` | PostgreSQL connection string             |
| `ASPNETCORE_ENVIRONMENT`               | Application environment                  |
| `ASPNETCORE_URLS`                      | Backend listening address                |
| `Cors__AllowedOrigins__0`              | Allowed frontend origin                  |
| `PORT`                                 | Port configured for the hosting platform |

### Frontend

| Variable       | Description          |
| -------------- | -------------------- |
| `VITE_API_URL` | Backend API base URL |

### Integration Tests

| Variable                           | Description                                                |
| ---------------------------------- | ---------------------------------------------------------- |
| `ECOCHARGE_TEST_CONNECTION_STRING` | Connection string for a dedicated PostgreSQL test database |

Database credentials and local environment files must not be committed to version control.

## API Reference

Base URL:

```text
https://ecocharge-api.onrender.com/api
```

### Energy

| Method | Endpoint                      | Description                                                                          |
| ------ | ----------------------------- | ------------------------------------------------------------------------------------ |
| GET    | `/energy/mix`                 | Returns electricity generation forecasts and clean energy percentages for three days |
| GET    | `/energy/best-window?hours=3` | Returns the optimal continuous charging window                                       |

The charging duration must be an integer between 1 and 6 hours.

### Charging Stations

| Method | Endpoint    | Description                         |
| ------ | ----------- | ----------------------------------- |
| GET    | `/chargers` | Returns available charging stations |

### Reservations

| Method | Endpoint                             | Description                                        |
| ------ | ------------------------------------ | -------------------------------------------------- |
| GET    | `/reservations`                      | Returns the current user's reservations            |
| POST   | `/reservations`                      | Creates a reservation                              |
| DELETE | `/reservations/{id}`                 | Cancels a reservation                              |
| GET    | `/reservations/calendar`             | Returns active reservations for the calendar       |
| GET    | `/reservations/calendar?chargerId=1` | Returns active reservations for a selected station |

Personal reservation endpoints require an `X-User-Id` header containing a valid UUID.

Example reservation request:

```http
POST /api/reservations
Content-Type: application/json
X-User-Id: 550e8400-e29b-41d4-a716-446655440000
```

```json
{
  "chargerId": 1,
  "startTime": "2027-01-15T10:00:00Z",
  "hours": 3
}
```

The example start time must be replaced with a future date when testing the endpoint.

### Health Check

```http
GET /health
```

The health endpoint is located outside the `/api` prefix and verifies that the application process is available.

## Business Logic

### Clean Energy Calculation

The following energy sources are classified as clean energy:

- Biomass
- Nuclear
- Hydro
- Wind
- Solar

The clean energy percentage for a forecast interval is calculated by summing the percentage contributions of these energy sources.

Daily energy statistics are calculated using the available 30-minute forecast intervals within the corresponding UK calendar day.

The application distinguishes complete forecasts from partial forecasts and does not present unavailable data as a valid zero-percent forecast.

### Optimal Charging Window

The charging recommendation algorithm evaluates consecutive 30-minute forecast intervals within the two upcoming days.

For a requested duration of `h` hours, the algorithm evaluates windows containing `2 × h` consecutive intervals.

Each candidate window must contain continuous forecast data without gaps. Its score is the average clean energy percentage across all included intervals.

The window with the highest average percentage is selected. If multiple windows have the same score, the earliest window is preferred.

The algorithm supports charging periods that cross midnight.

### Reservation Validation

A reservation is accepted only when:

- The charging station exists.
- The start time is in the future.
- The charging duration is an integer between 1 and 6 hours.
- No active reservation overlaps the requested period for the same station.

Two reservations overlap when:

```text
existing.StartTime < requested.EndTime
AND
existing.EndTime > requested.StartTime
```

Reservations that meet exactly at their boundaries are allowed.

PostgreSQL transaction-level advisory locks are used to serialize reservation creation requests for the same charging station. This prevents competing requests from creating overlapping reservations through the reservation service.

Cancelled reservations remain stored in the database but no longer block charging station availability.

## Testing

The application includes 154 automated tests covering backend business logic, database integration and frontend functionality.

| Test Suite                | Number of Tests |
| ------------------------- | --------------: |
| Backend unit tests        |              32 |
| Backend integration tests |              18 |
| Frontend tests            |             104 |
| **Total**                 |         **154** |

### Backend Unit Tests

Backend unit tests cover:

- Daily electricity generation calculations.
- Clean energy percentage calculations.
- Charging window selection.
- Incomplete and duplicate forecast intervals.
- Charging windows spanning midnight.
- Invalid charging durations.
- Daylight saving time transitions.
- External API response handling.
- HTTP errors and cancellation.

Run backend unit tests from the project root:

```bash
dotnet test tests/backend/EcoCharge.Tests.csproj --filter "FullyQualifiedName!~ReservationServiceTests"
```

External API responses are simulated using a custom HTTP message handler, making unit tests independent of the availability of the external API.

### Backend Integration Tests

Integration tests use a real PostgreSQL database and cover:

- Reservation creation and persistence.
- Invalid reservation requests.
- Overlapping reservations.
- Reservations at different charging stations.
- Reservation cancellation.
- User-specific reservation access.
- Calendar filtering.
- Concurrent reservation requests.

A dedicated PostgreSQL test database is required.

PowerShell configuration:

```powershell
$env:ECOCHARGE_TEST_CONNECTION_STRING = "YOUR_TEST_CONNECTION_STRING"
```

Bash configuration:

```bash
export ECOCHARGE_TEST_CONNECTION_STRING="YOUR_TEST_CONNECTION_STRING"
```

Run all backend tests:

```bash
dotnet test tests/backend/EcoCharge.Tests.csproj
```

> **Warning:** Integration tests delete reservation data during test setup and cleanup. Never use a production or development database containing important data as the test database.

### Frontend Tests

Frontend tests cover:

- Energy mix card rendering.
- Charging duration selection.
- Smart charging recommendations.
- Reservation form validation.
- Reservation list functionality.
- API error handling.
- Date and time formatting.
- Language switching and preference persistence.

Run frontend tests:

```bash
cd frontend
npm ci
npm run test:run
```

Generate a coverage report:

```bash
npm run test:coverage
```

The HTML coverage report is generated in:

```text
frontend/coverage/index.html
```

Run static code analysis and the production build:

```bash
npm run lint
npm run build
```

### Testing Strategy

Unit tests were selected to verify calculation algorithms, validation rules and edge cases independently of external infrastructure.

Integration tests were selected for reservation management because database persistence, PostgreSQL transactions and concurrency behavior cannot be reliably verified using only mocked or in-memory databases.

Frontend tests focus on user-visible behavior, form interactions, localization and error handling rather than implementation details.

Together, these tests reduce the risk of regressions in the application's most important functionality.

## Design Decisions

### Separation of Frontend and Backend

React and ASP.NET Core are maintained as separate applications. This provides a clear separation between the presentation layer and business logic and allows independent deployment.

### PostgreSQL and Entity Framework Core

PostgreSQL provides relational data integrity and transaction support. Entity Framework Core simplifies database access, entity mapping and schema migrations.

### Reservation Concurrency

Transaction-level advisory locks were selected to prevent concurrent reservation requests from bypassing the overlap validation. Different charging stations can be processed independently.

### Anonymous User Identification

A UUID is generated in the browser and persisted in local storage. The identifier is sent to the backend through the `X-User-Id` header.

This allows users to manage their reservations without implementing a full registration and authentication system.

### Time Zone Handling

Reservation timestamps are stored and exchanged using UTC-compatible timestamps. Energy calculations use the Europe/London time zone to align with UK electricity forecasts.

Energy information and reservation summaries display UK time, while the reservation input and calendar use the browser's local time zone.

### Error Handling

The backend validates incoming requests and handles unavailable or invalid external API responses. The frontend displays localized error messages and loading states to provide feedback to the user.

### Performance

Route-based lazy loading and code splitting reduce the amount of JavaScript that must be downloaded when initially opening the application.

Libraries such as Recharts and FullCalendar are loaded as part of the relevant application routes.

### Deployment

The backend is packaged using a multi-stage Docker build and hosted on Render. The frontend is deployed on Vercel, while PostgreSQL is hosted on Neon.

Environment variables are used to separate configuration and credentials from application code.

## Known Limitations and Future Improvements

- Anonymous UUID-based identification is not a secure authentication or authorization mechanism. A production application should implement proper user authentication.
- Clearing browser storage results in the loss of the anonymous user identifier.
- Electricity forecasts depend on the availability and accuracy of the external Carbon Intensity API.
- Charging recommendations optimize energy composition, not electricity prices or station availability.
- Charging station availability is validated when a reservation is created.
- The advisory lock strategy protects reservation creation through the application service. Direct database writes could bypass this protection.
- The health endpoint checks application availability but does not independently verify PostgreSQL or the external API.
- Automated browser-based end-to-end testing could be added.
- Free-tier hosting may introduce cold-start delays.

## External Data Source

The application uses publicly available UK electricity generation data provided by the Carbon Intensity API.

- API documentation: [https://carbonintensity.org.uk](https://carbonintensity.org.uk)
- API base URL: [https://api.carbonintensity.org.uk](https://api.carbonintensity.org.uk)

## Author

**Andrii-Dmytro Kilnytskyi**

GitHub: [AndriiDm05](https://github.com/AndriiDm05)

Developed as a technical recruitment assignment for the Intern Software Engineer position.
