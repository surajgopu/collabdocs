# CollabDocs

CollabDocs is a lightweight collaborative document editor inspired by
Google Docs. It allows users to create, edit, format, save, import,
and share documents through a simple and responsive web interface.

The application was developed as part of the AJAIA AI-Native Full
Stack Developer assessment.

## Live Demo

- Live Application: https://collabdocs-48qk.onrender.com
- GitHub Repository: https://github.com/surajgopu/collabdocs

## Features

### Authentication
- User registration and login
- Secure password hashing
- Password validation
- Session-based authentication
- CSRF protection
- Logout functionality

### Document Management
- Create new documents
- Rename existing documents
- Edit and manually save documents
- Reopen previously saved documents
- Delete owned documents
- Search documents by title
- View owned and shared documents separately
- Unsaved changes indicator

### Rich Text Editor
- Bold
- Italic
- Underline
- Headings
- Bullet lists
- Numbered lists

### Document Sharing
- Share documents with registered users
- Owner-only sharing permissions
- Shared users can edit and save documents
- Unauthorized users cannot access private documents
- Only document owners can delete their documents
- Revision-based conflict detection prevents stale updates
  from silently overwriting newer saved content

### File Import
- Import UTF-8 encoded TXT files
- Maximum supported file size: 100 KB
- File type and content validation
- Imported text becomes an editable document

### Data Persistence
- SQLite for local development
- Docker volumes for local container persistence
- Neon PostgreSQL for production
- Documents, users and sharing permissions persist
  across Render redeployments

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React.js |
| Rich Text Editor | TipTap |
| Styling | CSS |
| Build Tool | Vite |
| Backend | Python, Django |
| REST API | Django REST Framework |
| Local Database | SQLite |
| Production Database | Neon PostgreSQL |
| Database Adapter | Psycopg |
| Authentication | Django Session Authentication |
| Production Server | Gunicorn |
| Static File Serving | WhiteNoise |
| Containerization | Docker |
| Deployment | Render |
| Version Control | Git and GitHub |

## Project Structure

```text
collabdocs/
├── backend/
│   ├── core/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── docs/
│   │   ├── management/
│   │   ├── migrations/
│   │   ├── models.py
│   │   ├── views.py
│   │   └── tests.py
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── main.jsx
│   │   └── style.css
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
├── .dockerignore
├── .gitignore
├── Dockerfile
├── README.md
├── ARCHITECTURE.md
├── AI_WORKFLOW.md
├── SUBMISSION.md
└── WALKTHROUGH_URL.txt
```

## Application Architecture

The React frontend communicates with Django REST API endpoints.

Django handles authentication, document management, access
permissions, validation and database operations.

TipTap provides rich text editing and represents document content
using structured JSON.

The production application is packaged using a multi-stage Docker
build. Django serves the compiled React application through
WhiteNoise, while Gunicorn runs the backend.

```mermaid
flowchart TD
    A[User Browser] --> B[React Frontend]
    B --> C[TipTap Rich Text Editor]
    B --> D[Django REST API]
    D --> E[Authentication and Permissions]
    D --> F[Document Management]
    E --> G[Database]
    F --> G
    G --> H[SQLite - Local]
    G --> I[PostgreSQL - Production]
```

## Local Installation

### Prerequisites

- Python 3.12 recommended
- Node.js 22
- npm
- Git
- Docker Desktop (optional)

### 1. Clone the Repository

```powershell
git clone https://github.com/surajgopu/collabdocs.git
cd collabdocs
```

### 2. Configure the Backend

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 3. Apply Database Migrations

```powershell
python manage.py migrate
```

### 4. Create Demo Accounts

```powershell
python manage.py seed_demo
```

### 5. Start the Backend

```powershell
python manage.py runserver
```

The backend runs at:

http://127.0.0.1:8000

### 6. Configure the Frontend

Open a second terminal from the project root.

```powershell
cd frontend
npm ci
npm run dev
```

Open the URL displayed by Vite, usually:

http://localhost:5173/static/

## Demo Credentials

| Username | Password |
| --- | --- |
| alice | DemoDocs123! |
| bob | DemoDocs123! |

Users can also create their own accounts using the signup page.

These are public demonstration accounts. Do not store private,
confidential or sensitive information in them.

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/session/ | Get current session |
| POST | /api/session/ | Login |
| DELETE | /api/session/ | Logout |
| POST | /api/register/ | Register a new user |
| GET | /api/documents/ | List accessible documents |
| POST | /api/documents/ | Create a document |
| GET | /api/documents/{id}/ | Retrieve a document |
| PATCH | /api/documents/{id}/ | Update a document |
| DELETE | /api/documents/{id}/ | Delete an owned document |
| POST | /api/documents/{id}/share/ | Share a document |
| POST | /api/documents/import/ | Import a TXT file |

Document endpoints require authentication and enforce access
permissions on the backend.

## Running with Docker

From the project root, build the Docker image:

```powershell
docker build -t collabdocs:v1 .
```

Create a persistent database volume:

```powershell
docker volume create collabdocs_data
```

Run the container:

```powershell
docker run -d --name collabdocs-container -p 8001:8000 -e DEBUG=1 -e DB_PATH=/app/data/db.sqlite3 -v collabdocs_data:/app/data collabdocs:v1
```

Open:

http://localhost:8001

Check container logs:

```powershell
docker logs collabdocs-container
```

Stop the container:

```powershell
docker stop collabdocs-container
```

The Docker volume preserves the SQLite database independently
of the container.

DEBUG=1 is intended only for local development and testing.

## Environment Variables

| Variable | Purpose |
| --- | --- |
| SECRET_KEY | Django production secret key |
| DEBUG | Enables or disables debug mode |
| DATABASE_URL | PostgreSQL database connection string |
| DB_PATH | Optional SQLite database file location |
| ALLOWED_HOSTS | Additional permitted hostnames |
| CSRF_TRUSTED_ORIGINS | Additional trusted request origins |
| PORT | Production server port |
| RENDER_EXTERNAL_HOSTNAME | Render-provided deployment hostname |

When DATABASE_URL is available, Django uses PostgreSQL.
Otherwise, it uses SQLite.

Production secrets are configured through environment variables
and are not committed to the GitHub repository.

## Production Deployment

CollabDocs is deployed using Render and Neon PostgreSQL.

### Render Configuration

- Runtime: Docker
- Branch: main
- Region: Singapore
- Instance: Free web service
- DEBUG: 0
- SECRET_KEY: Generated production secret
- DATABASE_URL: Neon PostgreSQL connection string

The Docker container automatically applies database migrations,
creates demo accounts and starts the Gunicorn server.

Neon PostgreSQL provides persistent database storage independently
of Render's ephemeral container filesystem.

## Testing

### Automated Tests

Run the following command from the backend directory:

```powershell
python manage.py test
```

Result: 13 out of 13 automated tests passed locally.

Test coverage includes:

- Successful user registration
- Duplicate username validation
- Password confirmation validation
- Required field validation
- Weak password rejection
- Invalid username rejection
- Login after registration
- Document sharing and access permissions
- Document saving and revision conflict detection
- TXT file import
- Owner-only document deletion
- Shared user deletion restrictions
- Unauthorized user deletion restrictions

### Manual Testing

| Testing Phase | Result |
| --- | --- |
| Local application testing | Passed |
| Django system checks | Passed |
| Automated backend tests | 13/13 passed |
| Docker image build | Passed |
| Docker container functional testing | 8/8 passed |
| Local Docker database persistence | Passed |
| Neon PostgreSQL connectivity | Passed |
| Render deployment | Successful |
| Production functional testing | 14/14 passed |
| Cloud persistence testing | 7/7 passed |

Cloud persistence was verified by redeploying the Render web
service and confirming that documents, registered users,
saved content and sharing permissions remained available.

## Recommended Review Flow

1. Open the live application.
2. Login as alice or register a new account.
3. Create and rename a document.
4. Enter text and apply rich text formatting.
5. Save the document.
6. Return to the dashboard and reopen it.
7. Share the document with bob.
8. Logout and login as bob.
9. Open the document under Shared with me.
10. Edit and save the shared document.
11. Import a UTF-8 TXT file.
12. Verify document ownership and deletion permissions.

## Known Limitations

- Collaboration is save-based rather than simultaneous
  real-time co-editing.
- Live cursors and user presence indicators are not implemented.
- Users must manually save document changes.
- File import currently supports UTF-8 TXT files only.
- Imported files are limited to 100 KB.
- Revision conflicts require users to reopen the latest
  saved document before continuing.
- The free Render service may experience cold-start delays
  after periods of inactivity.
- Cloud hosting is subject to the providers' free-tier limits.

## Future Improvements

- Real-time collaborative editing using WebSockets and CRDTs
- Automatic saving
- Document version history
- Viewer and editor permission levels
- PDF and DOCX import and export
- Document comments
- Live user presence indicators

## Additional Documentation

- ARCHITECTURE.md - System architecture and design decisions
- AI_WORKFLOW.md - AI-assisted development workflow
- SUBMISSION.md - Assessment submission details
- WALKTHROUGH_URL.txt - Project demonstration video link

## Author

Gopu Suraj

B.Tech - Computer Science and Engineering

GitHub: https://github.com/surajgopu

Developed as part of the AJAIA AI-Native Full Stack
Developer assessment.