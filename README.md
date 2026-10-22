# MERIT-CORE

## About the Project

MERIT-CORE is a web application developed by Group 3 — Databloom Africa. This repository contains the frontend and backend components of the project.

## Project Structure

- `frontend/` — Frontend application.
- `backend/` — Backend server and API.

## Technologies

The project uses the following technologies:

- **Frontend:** React
- **Backend:** Node.js and Express
- **Database:** PostgreSQL

## Getting Started

### Prerequisites

Before running the project, ensure you have installed:

- Node.js and npm
- PostgreSQL or access to the configured PostgreSQL database

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/Group3-DatabloomAfrica/MERIT-CORE.git
   cd MERIT-CORE
   ```

2. Install the backend dependencies:

   ```bash
   cd backend
   npm install
   ```

3. Configure the backend environment variables in a local `.env` file using the project's required settings. **Do not commit secrets or credentials to GitHub.**

4. Start the backend using the configured start script:

   ```bash
   npm start
   ```

5. Open a second terminal, navigate to the frontend directory, install its dependencies, and start it using the scripts defined in `frontend/package.json`.

### Frontend API configuration

The frontend defaults to `http://localhost:5000/api`. To use a different backend URL, create `frontend/.env.local` with:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

This variable is a public API base URL, not a secret. Keep backend credentials, JWT secrets, and mail-provider credentials in the backend `.env` only. Login stores the issued JWT in browser local storage and the shared API helper sends it as a Bearer token for protected requests. Registration requires email verification before login is allowed.

## Team

**Group 3 — Databloom Africa**

This project is maintained collaboratively by the members of Group 3.

## Contributing

1. Create a branch for your changes.
2. Make and test your changes.
3. Commit and push your branch.
4. Open a pull request for review when appropriate.

## License

No license has been specified yet.
