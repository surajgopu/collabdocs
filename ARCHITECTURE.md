# CollabDocs - System Architecture

## 1. Architecture Overview

CollabDocs is a full-stack collaborative document editing
application inspired by Google Docs.

The application follows a client-server architecture with
separation between the presentation layer, application logic,
and database layer.

The system consists of three primary layers:

- Presentation Layer: React and TipTap
- Application Layer: Django and Django REST Framework
- Data Layer: SQLite or PostgreSQL

The production application is deployed as a single Docker
web service on Render, with Neon PostgreSQL providing
persistent cloud database storage.

## 2. High-Level System Architecture

```mermaid
flowchart TD
    U[User Browser] --> R[React Frontend]
    R --> T[TipTap Rich Text Editor]
    R --> API[Django REST API]

    API --> A[Authentication]
    API --> P[Access Permissions]
    API --> D[Document Management]
    API --> F[File Import and Validation]

    A --> ORM[Django ORM]
    P --> ORM
    D --> ORM
    F --> ORM

    ORM --> DB{Database Configuration}
    DB --> S[SQLite - Local Development]
    DB --> N[Neon PostgreSQL - Production]
```

## 3. Frontend Architecture

The frontend is developed using React, Vite, TipTap and CSS.

### React

React manages the user interface and application state.

Its responsibilities include:

- User registration and login
- Session management
- Document dashboard
- Document creation and renaming
- Document searching
- Owned and shared document filtering
- Document editing
- Document deletion
- Document sharing
- File import
- Loading and error states
- Unsaved changes indicators

### TipTap

TipTap provides the rich text editing functionality.

Supported formatting options include:

- Bold
- Italic
- Underline
- Headings
- Bullet lists
- Numbered lists

Document content is represented as structured JSON rather
than unstructured HTML.

This allows the application to preserve document formatting
when saving and reopening documents.

### Vite

Vite provides the frontend development server and production
build process.

During local development, API requests are forwarded to
the Django backend using the Vite proxy configuration.

During production, the compiled frontend is served by Django
and WhiteNoise.

### CSS

Custom CSS is used to provide:

- Responsive layouts
- Document dashboard
- Sidebar navigation
- Document cards
- Editor toolbar
- Login and registration interfaces
- Dropdown menus
- Visual feedback for application actions

## 4. Backend Architecture

The backend is developed using Python, Django and
Django REST Framework.

### Backend Responsibilities

- User authentication
- User registration
- Password validation
- Session management
- Document CRUD operations
- Document ownership verification
- Document sharing
- Access control
- Rich text content validation
- File import validation
- Revision conflict detection
- Database operations

### Backend Structure

| File | Responsibility |
| --- | --- |
| core/settings.py | Application and environment configuration |
| core/urls.py | URL routing |
| core/wsgi.py | Production WSGI entry point |
| docs/models.py | Database models and relationships |
| docs/views.py | API endpoints and business logic |
| docs/tests.py | Automated backend tests |
| docs/migrations/ | Database schema migrations |
| docs/management/commands/seed_demo.py | Demo account creation |

The application uses Django REST Framework function-based
API views for document operations.

Django ORM provides an abstraction layer between the
application and the underlying database.

## 5. Database Architecture

The application uses Django's built-in User model and
a custom Document model.

### User Model

Django's authentication system manages:

- User identity
- Username
- Hashed password
- Authentication sessions

Passwords are never intentionally stored as plain text
in the database.

### Document Model

The Document model stores the following information:

| Field | Purpose |
| --- | --- |
| id | Unique document identifier |
| owner | User who owns the document |
| title | Document title |
| content | Structured TipTap JSON content |
| shared_with | Users granted document access |
| revision | Current document revision |
| updated_at | Last modification timestamp |

### Entity Relationships

```mermaid
erDiagram
    USER ||--o{ DOCUMENT : owns
    USER }o--o{ DOCUMENT : shared_access

    USER {
        integer id PK
        string username
        string password
    }

    DOCUMENT {
        integer id PK
        integer owner_id FK
        string title
        json content
        integer revision
        datetime updated_at
    }
```

### Relationship Types

One-to-Many:

A user can own multiple documents, while each document
has one owner.

Many-to-Many:

A document can be shared with multiple users, and a user
can receive access to multiple shared documents.

Django manages the intermediate relationship table for
the many-to-many relationship.

## 6. Database Selection Strategy

The database is selected using environment variables.

```mermaid
flowchart TD
    A[Django Application] --> B{DATABASE_URL exists?}
    B -->|Yes| C[PostgreSQL]
    B -->|No| D[SQLite]
    C --> E[Neon Cloud Database]
    D --> F[Local Database File]
```

### Local Development

SQLite is used because it is lightweight, requires no
separate database server and simplifies local setup.

### Local Docker Environment

SQLite is stored inside a Docker volume.

The volume preserves database information independently
of the Docker container lifecycle.

### Production Environment

Neon PostgreSQL is used for persistent cloud storage.

Django reads the DATABASE_URL environment variable and
configures the PostgreSQL connection using dj-database-url.

Psycopg provides the PostgreSQL database adapter.

This approach allows the same application code to support
both local and production environments.

## 7. Authentication Architecture

The application uses Django session-based authentication.

### Registration Workflow

```mermaid
sequenceDiagram
    participant U as User
    participant R as React
    participant D as Django
    participant DB as Database

    U->>R: Enter registration details
    R->>D: POST /api/register/
    D->>D: Validate username and password
    D->>DB: Create user with hashed password
    DB-->>D: User created
    D-->>R: Registration successful
    R-->>U: Display login interface
```

Registration validates:

- Required fields
- Username format
- Username uniqueness
- Password confirmation
- Minimum password length
- Common passwords
- Numeric-only passwords
- Password similarity to user attributes

### Login Workflow

```mermaid
sequenceDiagram
    participant U as User
    participant R as React
    participant D as Django
    participant DB as Database

    U->>R: Enter username and password
    R->>D: POST /api/session/
    D->>DB: Verify user credentials
    DB-->>D: Authentication result
    D->>D: Create authenticated session
    D-->>R: Session response
    R-->>U: Display document dashboard
```

After successful authentication, subsequent requests use
the authenticated session.

### Security Measures

- Django password hashing
- Password validation
- Session-based authentication
- CSRF protection
- HTTP-only session cookies
- Secure cookies in production
- HTTPS in production
- Environment-based secret management
- Backend authorization checks

The production application uses same-origin frontend and
backend serving, reducing the need for cross-origin
configuration.

## 8. Document Management Workflow

### Document Creation

1. The authenticated user creates a new document.
2. React sends a POST request to the document API.
3. Django assigns ownership to the authenticated user.
4. The document is stored in the database.
5. The API returns the created document.
6. React opens the document editor.

### Document Editing and Saving

```mermaid
sequenceDiagram
    participant U as User
    participant T as TipTap
    participant R as React
    participant D as Django
    participant DB as Database

    U->>T: Edit and format content
    T->>R: Update document state
    R-->>U: Display unsaved changes
    U->>R: Click Save
    R->>D: PATCH document with content and revision
    D->>D: Validate permissions and content
    D->>DB: Conditional revision update
    DB-->>D: Updated document
    D-->>R: Save response
    R-->>U: Display saved status
```

The application uses manual saving to make the persistence
operation explicit.

### Document Reopening

When a user reopens a document, the frontend requests
the latest saved document from the backend.

The stored JSON content is loaded into TipTap, restoring
the saved text and formatting.

### Document Deletion

Only the document owner can delete a document.

The frontend displays a confirmation before deletion.

The backend independently verifies ownership before
performing the delete operation.

## 9. Document Sharing and Authorization

Document sharing is implemented using a many-to-many
relationship between documents and users.

### Sharing Workflow

```mermaid
sequenceDiagram
    participant A as Document Owner
    participant R as React
    participant D as Django
    participant DB as Database

    A->>R: Enter recipient username
    R->>D: POST document sharing request
    D->>D: Verify document ownership
    D->>DB: Find recipient user
    D->>DB: Add recipient to shared users
    DB-->>D: Sharing relationship saved
    D-->>R: Sharing successful
```

### Permission Matrix

| Operation | Owner | Shared User | Unrelated User |
| --- | --- | --- | --- |
| View document | Yes | Yes | No |
| Edit document | Yes | Yes | No |
| Save document | Yes | Yes | No |
| Grant sharing access | Yes | No | No |
| Delete document | Yes | No | No |

Every document lookup is scoped to the authenticated
user's ownership or sharing relationship.

This prevents unrelated users from accessing private
documents simply by changing a document identifier
in an API request.

### Dashboard Categories

All Documents:

Displays documents owned by or shared with the
authenticated user.

My Documents:

Displays documents owned by the authenticated user.

Shared with Me:

Displays documents shared by other users.

## 10. Revision-Based Conflict Detection

CollabDocs uses optimistic concurrency control to prevent
silent overwrites when multiple users edit the same document.

Each document contains a revision number.

### Example

1. Alice opens a document at revision 1.
2. Bob opens the same document at revision 1.
3. Alice edits and saves the document.
4. The database revision becomes 2.
5. Bob attempts to save using revision 1.
6. The backend detects the stale revision.
7. Bob receives an HTTP 409 Conflict response.
8. Bob must reopen the latest document before continuing.

```mermaid
flowchart TD
    A[User submits document update] --> B[Validate access and content]
    B --> C{Stored revision matches submitted revision?}
    C -->|Yes| D[Save document]
    D --> E[Increment revision]
    E --> F[Return successful response]
    C -->|No| G[Return HTTP 409 Conflict]
    G --> H[User reloads latest document]
```

The revision check is performed as part of a conditional
database update rather than relying only on a frontend check.

This protects against stale saves but does not automatically
merge concurrent edits.

## 11. File Import Architecture

The application supports UTF-8 encoded TXT file imports.

### Import Workflow

```mermaid
flowchart TD
    A[User selects TXT file] --> B[Upload to Django API]
    B --> C{Valid file type and size?}
    C -->|No| D[Return validation error]
    C -->|Yes| E[Decode UTF-8 text]
    E --> F{Valid text encoding?}
    F -->|No| D
    F -->|Yes| G[Convert text into document paragraphs]
    G --> H[Create document]
    H --> I[Save in database]
    I --> J[Return imported document]
```

### Validation Rules

- Only TXT files are supported.
- Maximum file size is 100 KB.
- File content must be valid UTF-8 text.
- Imported text is converted into structured paragraphs.
- Uploaded text is not interpreted as executable HTML.
- Imported documents belong to the authenticated user.

The original file does not need to be retained separately
after its text is converted into document content.

## 12. Content Validation

Document content is validated before being saved.

Validation includes:

- Supported document node types
- Supported formatting marks
- Structured JSON content
- Serialized content size limits
- Maximum nesting depth

The validation is intentionally limited to the supported
editor structure and does not implement a complete
ProseMirror schema validator.

## 13. Docker Architecture

The application uses a multi-stage Docker build.

### Stage 1 - Frontend Build

Base image: node:22-alpine

Responsibilities:

1. Copy frontend dependency files.
2. Install dependencies using npm ci.
3. Copy frontend source code.
4. Build the React application using Vite.
5. Generate production static assets.

### Stage 2 - Backend Runtime

Base image: python:3.12-slim

Responsibilities:

1. Install Python dependencies.
2. Copy Django backend source code.
3. Copy compiled frontend assets.
4. Collect static files.
5. Apply database migrations during startup.
6. Create demonstration accounts.
7. Start the Gunicorn server.

```mermaid
flowchart LR
    A[React Source] --> B[Node Build Stage]
    B --> C[Compiled Static Assets]
    C --> D[Python Runtime Stage]
    E[Django Source] --> D
    D --> F[Final Docker Image]
    F --> G[Running Container]
```

### Benefits

- Consistent deployment environment
- Reproducible dependency installation
- Separation of build and runtime environments
- No separate Node.js runtime required in production
- Simplified frontend and backend deployment

## 14. Production Deployment Architecture

The application is deployed using Render and Neon PostgreSQL.

```mermaid
flowchart TD
    A[Developer] --> B[GitHub Repository]
    B --> C[Render Docker Build]
    C --> D[Render Web Service]

    U[User Browser] -->|HTTPS| D

    subgraph Render
        D --> G[Gunicorn]
        G --> DJ[Django Application]
        DJ --> W[WhiteNoise Static Files]
        W --> R[Compiled React Application]
        DJ --> ORM[Django ORM]
    end

    ORM -->|SSL Database Connection| N[Neon PostgreSQL]
```

### Deployment Configuration

| Component | Configuration |
| --- | --- |
| Hosting Provider | Render |
| Runtime | Docker |
| Region | Singapore |
| Web Server | Gunicorn |
| Static Files | WhiteNoise |
| Production Database | Neon PostgreSQL |
| Communication | HTTPS |
| Source Repository | GitHub |

### Production Environment Variables

- SECRET_KEY
- DEBUG=0
- DATABASE_URL

Render provides the deployment hostname and server port.

Sensitive configuration is managed through environment
variables instead of being hardcoded into source files.

### Deployment Links

Live Application:
https://collabdocs-48qk.onrender.com

Source Repository:
https://github.com/surajgopu/collabdocs

## 15. Data Persistence

### Local Persistence

SQLite stores document and user information in a local
database file.

When running through Docker, the database is stored
inside a named Docker volume.

The database remains available when the container is
removed and recreated using the same volume.

### Cloud Persistence

Render's free web service uses an ephemeral filesystem.

To avoid losing application data during redeployment,
the production database is hosted externally using
Neon PostgreSQL.

Cloud persistence was verified by redeploying the Render
web service and confirming that:

- Previously registered users could log in.
- Existing documents remained available.
- Saved document content was preserved.
- Document sharing permissions were preserved.
- Shared users retained document access.

## 16. Testing Strategy

The application was tested at multiple levels.

| Testing Level | Result |
| --- | --- |
| Django system checks | Passed |
| Automated backend tests | 13/13 passed |
| Local functional testing | Passed |
| Docker build and execution | Passed |
| Docker functional testing | 8/8 passed |
| Docker volume persistence | Passed |
| PostgreSQL connectivity | Passed |
| Production functional testing | 14/14 passed |
| Cloud persistence testing | 7/7 passed |

Automated tests cover registration, document access,
sharing, saving, revision conflicts, file import and
deletion permissions.

Manual production testing verifies the deployed frontend,
authentication, document operations and persistence.

The automated test suite was executed locally using
SQLite. PostgreSQL was verified through connectivity
checks, deployment migrations and manual production tests.

## 17. Key Design Decisions and Trade-offs

### React and TipTap

TipTap was selected instead of building a rich text
editor from scratch.

This reduced development complexity and provided
structured document content and formatting support.

### Django REST Framework

Django REST Framework was selected for API development
because it integrates with Django authentication,
permissions and database operations.

### Session Authentication

Session authentication was selected instead of JWT
authentication because the frontend and backend are
served from the same origin in production.

This simplifies authentication and avoids managing
access and refresh tokens on the frontend.

### Manual Saving

Manual saving was prioritized to make document persistence
explicit and simplify the editing workflow.

Automatic saving can be introduced in future versions.

### Optimistic Concurrency Control

Revision-based conflict detection was selected instead
of implementing complex real-time synchronization.

It provides protection against stale saves while keeping
the architecture suitable for the assessment scope.

### Single Web Service

The frontend and backend are deployed together rather
than as separate services.

This reduces deployment complexity and simplifies
same-origin authentication and CSRF configuration.

### SQLite and PostgreSQL

SQLite simplifies local development, while PostgreSQL
provides durable cloud database storage.

Environment-based database selection allows both
environments to use the same application code.

## 18. Known Limitations

- Collaboration is save-based, not simultaneous
  real-time co-editing.
- Users must manually save changes.
- Concurrent edits are not automatically merged.
- Sharing revocation is not implemented.
- Separate viewer and editor permission levels
  are not implemented.
- Document version history is not implemented.
- Comments and live user presence are not implemented.
- File import is limited to UTF-8 TXT files.
- Maximum imported file size is 100 KB.
- Public demonstration accounts are not suitable
  for storing confidential information.
- Free-tier hosting may introduce cold-start delays
  and resource limitations.

## 19. Future Improvements

With additional development time, the following
improvements could be implemented:

- Real-time collaboration using WebSockets and CRDTs
- Automatic saving
- Document version history
- Sharing revocation
- Viewer and editor permission levels
- Improved conflict recovery
- Document comments
- Live user presence indicators
- PDF and DOCX import and export
- Automated frontend and browser regression tests
- PostgreSQL-based automated integration tests
- Authentication rate limiting
- Additional production security hardening

## 20. Conclusion

CollabDocs provides a functional collaborative document
workspace with rich text editing, authentication,
document sharing, access control, file import and
persistent storage.

The architecture prioritizes simplicity, maintainability,
data integrity and completion of the core assessment
requirements.

The application has been developed, tested, containerized
and deployed successfully using React, Django, Docker,
Render and Neon PostgreSQL.