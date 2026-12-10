# AI-Assisted Development Workflow

## 1. AI Tool Used

- ChatGPT

ChatGPT was used as an AI development assistant throughout
the planning, implementation, debugging, testing,
documentation and deployment of CollabDocs.

AI generated the initial project scaffold, backend APIs,
frontend editor integration, test cases and documentation.

The developer guided the implementation, executed commands,
reported errors, requested improvements and verified the
application through automated and manual testing.

## 2. Requirement Analysis and Planning

AI assistance was used to break the assessment into
manageable development stages:

- Requirement analysis
- Technology selection
- Backend development
- Frontend development
- Rich text editor integration
- Authentication and authorization
- Document sharing
- File import
- Automated testing
- Docker containerization
- Cloud deployment
- Documentation

The core assessment requirements were prioritized over
complex optional features such as real-time collaboration.

## 3. AI-Assisted Implementation

### Backend

ChatGPT assisted with:

- Django project configuration
- Document database models
- REST API implementation
- Session-based authentication
- User registration
- Password validation
- Document CRUD operations
- Ownership and sharing permissions
- Revision-based conflict detection
- TXT file import
- Automated test cases

### Frontend

ChatGPT assisted with:

- React application structure
- TipTap editor integration
- Login and registration interfaces
- Document dashboard
- Rich text formatting toolbar
- Document search and filtering
- Document sharing interface
- Document deletion confirmation
- Save status indicators
- Responsive CSS styling

The developer requested interface improvements and
verified the resulting behavior in the browser.

### Deployment

AI assistance was used to configure:

- Multi-stage Docker builds
- Docker volumes
- Gunicorn
- WhiteNoise
- Production environment variables
- PostgreSQL integration
- Render deployment
- Neon database connectivity

## 4. Prompting Strategy

The development process followed an iterative,
step-by-step approach.

Instead of accepting all generated code without testing,
each major development stage was executed and verified
before proceeding to the next stage.

Representative prompt objectives included:

- Break the project into manageable implementation steps.
- Improve the dashboard and document editor interface.
- Fix errors using actual terminal output.
- Add registration with proper password validation.
- Implement owner-only document deletion.
- Preserve document data across container restarts.
- Configure persistent PostgreSQL storage for deployment.
- Prepare documentation based on implemented features.

These are summaries of the prompting objectives rather
than verbatim conversation transcripts.

## 5. Actual Problems and Resolutions

### Issue 1: CSRF Authentication Error

Problem:
Requests from the Vite development server were rejected
because the frontend origin was not trusted by Django.

Resolution:
Configured the appropriate trusted development origins
in Django settings.

Verification:
Authentication and document operations worked after
the configuration change.

### Issue 2: Incorrect Unsaved Changes Indicator

Problem:
Documents were successfully saved, but the editor
continued displaying an unsaved changes indicator.

Resolution:
Updated TipTap setEditable calls to suppress unnecessary
editor update events.

Changed:

editor.setEditable(false)
editor.setEditable(true)

To:

editor.setEditable(false, false)
editor.setEditable(true, false)

Verification:
The save status correctly reflected successful saves
during browser testing.

### Issue 3: Weak Password Validation Failure

Problem:
The registration test accepted a weak password instead
of returning a validation error.

Resolution:
Configured Django's standard password validators.

Verification:
The registration tests passed after the correction.

### Issue 4: Incorrect Git Repository Location

Problem:
Git detected an existing repository in the parent
Desktop directory, including unrelated files.

Resolution:
Initialized a separate Git repository inside the
CollabDocs project directory.

Verification:
Confirmed the repository root and staged files before
creating the initial commit.

### Issue 5: Incorrect Ignore File Modification

Problem:
Docker ignore rules were accidentally placed in the
Git ignore file.

Resolution:
Restored the original .gitignore and updated
.dockerignore separately.

Verification:
Reviewed the Git status and committed the corrected
Docker ignore configuration.

### Issue 6: Render Ephemeral Storage

Problem:
SQLite stored inside Render's ephemeral filesystem
would not guarantee persistence across redeployments.

Resolution:
Integrated Neon PostgreSQL using dj-database-url
and Psycopg.

SQLite was retained for local development.

Verification:
Confirmed PostgreSQL connectivity, deployed the
application and successfully verified data persistence
after redeploying the Render web service.

## 6. Human Verification and Developer Responsibilities

The developer performed the following activities:

- Executed installation and migration commands.
- Ran Django system checks and automated tests.
- Tested the frontend through the browser.
- Reported actual errors and unexpected behavior.
- Requested and verified interface improvements.
- Verified document creation, editing and saving.
- Tested document sharing between different accounts.
- Tested registration and document deletion.
- Built and executed Docker containers.
- Verified local Docker volume persistence.
- Created and managed the GitHub repository.
- Configured Render and Neon services.
- Tested the deployed application.
- Verified cloud persistence after redeployment.

AI-generated suggestions were evaluated through actual
execution rather than assumed to be correct.

## 7. Testing and Verification Results

| Verification | Result |
| --- | --- |
| Django system checks | Passed |
| Automated backend tests | 13/13 passed |
| Local browser testing | Passed |
| Docker image build | Passed |
| Docker functional testing | 8/8 passed |
| Docker volume persistence | Passed |
| PostgreSQL connectivity | Passed |
| Render deployment | Successful |
| Production functional testing | 14/14 passed |
| Cloud persistence testing | 7/7 passed |

The automated tests were executed locally using SQLite.

PostgreSQL was verified through connectivity checks,
production deployment and manual functional testing.

## 8. Scope Decisions and Alternatives

The following approaches were deliberately deferred:

- Real-time collaboration using WebSockets
- Automatic merging of concurrent document changes
- Automatic saving
- Document version history
- PDF and DOCX import
- Granular sharing permissions

Manual saving and revision-based conflict detection
were selected to provide a functional and manageable
solution within the assessment scope.

External PostgreSQL storage was selected instead of
relying on Render's ephemeral filesystem.

## 9. Limitations of AI-Assisted Development

AI-generated code is not automatically correct.

During development, generated solutions required
configuration changes, debugging and verification.

AI assistance does not replace:

- Understanding application behavior
- Reviewing implementation decisions
- Executing automated tests
- Checking access permissions
- Verifying deployment behavior
- Protecting production credentials
- Taking responsibility for the submitted application

The application has not undergone a comprehensive
production security audit.

## 10. Final Reflection

AI assistance accelerated the development process by
providing implementation guidance, debugging support,
test cases and deployment instructions.

The iterative workflow helped identify issues that
were not apparent in the initial generated solution.

The most important lesson was that AI-generated code
must be validated through actual execution, testing
and observation.

CollabDocs demonstrates an AI-assisted development
workflow combining generated implementation guidance,
developer-directed decisions, practical debugging
and functional verification.

## 11. Project Links

Live Application:
https://collabdocs-48qk.onrender.com

GitHub Repository:
https://github.com/surajgopu/collabdocs

## Author

Gopu Suraj

AJAIA AI-Native Full Stack Developer Assessment