# AJAIA - AI-Native Full Stack Developer Assessment

## Candidate Details

Name: Gopu Suraj

Qualification: B.Tech in Computer Science and Engineering

Project Name: CollabDocs

## Project Overview

CollabDocs is a lightweight collaborative document editor
inspired by Google Docs.

The application supports rich text editing, user authentication,
document management, file import, document sharing, access
control and persistent cloud storage.

## Submission Links

Live Application:
https://collabdocs-48qk.onrender.com

GitHub Repository:
https://github.com/surajgopu/collabdocs

Google Drive Folder:
[https://drive.google.com/drive/u/3/folders/1e1fgcFfxsnoI2G2XVpuxTxOjzdvD6R0T?q=sharedwith:public%20parent:1e1fgcFfxsnoI2G2XVpuxTxOjzdvD6R0T]

Walkthrough Video:
[https://www.loom.com/share/92392d88e1494512909688cafa7cd62e]

## Demo Credentials

| Username | Password |
| --- | --- |
| alice | DemoDocs123! |
| bob | DemoDocs123! |

Users can also register new accounts through the signup page.

These accounts are intended for public demonstration only.

## Implemented Features

- User registration, login and logout
- Document creation and renaming
- Rich text editing
- Bold, italic and underline formatting
- Headings and lists
- Manual document saving
- Reopening saved documents
- TXT file import
- Document sharing with registered users
- Owned and shared document categories
- Document search
- Owner-only document deletion
- Backend access control
- Revision-based conflict detection
- Input and password validation
- Persistent cloud database storage
- Responsive user interface

## Technology Stack

Frontend:
React, Vite, TipTap and CSS

Backend:
Python, Django and Django REST Framework

Database:
SQLite for local development
Neon PostgreSQL for production

Deployment:
Docker, Gunicorn, WhiteNoise and Render

Version Control:
Git and GitHub

AI Development Assistant:
ChatGPT

## Testing Results

| Testing Phase | Result |
| --- | --- |
| Django system checks | Passed |
| Automated backend tests | 13/13 passed |
| Local browser testing | Passed |
| Docker functional testing | 8/8 passed |
| Docker database persistence | Passed |
| PostgreSQL connectivity | Passed |
| Render deployment | Successful |
| Production functional testing | 14/14 passed |
| Cloud persistence testing | 7/7 passed |

Automated backend tests were executed locally using SQLite.

Production PostgreSQL persistence was verified by redeploying
the application and confirming that users, documents, saved
content and sharing permissions remained available.

## Included Deliverables

- Complete frontend source code
- Complete backend source code
- Database models and migrations
- Automated backend tests
- Demo account seed command
- Dockerfile
- Dependency configuration files
- README.md
- ARCHITECTURE.md
- AI_WORKFLOW.md
- SUBMISSION.md
- WALKTHROUGH_URL.txt

## Documentation

README.md:
Project overview, features, setup instructions, API endpoints,
deployment configuration and testing results.

ARCHITECTURE.md:
System architecture, database relationships, workflows,
security considerations and technical design decisions.

AI_WORKFLOW.md:
AI-assisted development process, actual debugging issues,
developer responsibilities and verification results.

WALKTHROUGH_URL.txt:
Link to the project demonstration video.

## Known Limitations

- Collaboration is save-based rather than real-time.
- Automatic saving is not implemented.
- Concurrent changes are not automatically merged.
- Document version history is not implemented.
- Sharing revocation is not implemented.
- File import supports UTF-8 TXT files up to 100 KB.
- Free-tier hosting may experience cold-start delays.
- A comprehensive production security audit has not been performed.

## Future Improvements

- Real-time collaborative editing
- Automatic saving
- Document version history
- Granular sharing permissions
- PDF and DOCX support
- Document comments
- Improved conflict recovery

## AI Usage Disclosure

ChatGPT was used to generate the initial project scaffold
and assist with implementation, debugging, testing,
documentation and deployment.

The developer directed the development process, executed
commands, reported errors, requested improvements and
verified application functionality.

Further details are available in AI_WORKFLOW.md.

## Final Status

Application Development: Completed
Automated Testing: Completed
Docker Containerization: Completed
Cloud Deployment: Completed
Production Functional Testing: Completed
Cloud Persistence Verification: Completed
Documentation: Completed
Walkthrough Video: Completed
Google Drive Submission: Pending final upload