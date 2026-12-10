# CollabDocs
A small shared document workspace. Supports rich text, manual saving, UTF-8 TXT import (100 KB), owner-only sharing and editable shared documents. No live co-editing.

## Local setup (Windows PowerShell)
Requires Python 3.11–3.13 and Node 22.
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py test
python manage.py runserver
```
In a second terminal from the project root:
```powershell
cd frontend
npm install
npm run dev
```
Open the Vite URL printed in the terminal (usually http://localhost:5173/static/). Sign in as `alice` or `bob`, password `DemoDocs123!`. These are public demo accounts; never enter private information.

## Review flow
Create a document as alice, rename it, format text, save, return to the list and reopen. Grant access to bob. Sign out from the dashboard and sign in as bob; find the document under Shared with me, edit and save. Import a UTF-8 .txt file from the dashboard. Save before navigating away. If a stale revision is rejected, copy unsaved text before reopening.

## Deployment
Dockerfile builds the React app and serves it through Django/WhiteNoise. Deploy as a Docker web service on Render or another compatible host. Set SECRET_KEY to a random secret, DEBUG=0, ALLOWED_HOSTS to the deployment hostname, and DB_PATH to a writable persistent volume path. Render free ephemeral storage does not guarantee survival across restarts/redeployments; a persistent-volume host or managed database adaptation is needed for durable hosting. HTTPS required for production cookie settings. No deployment has been created yet. Reviewers need no paid account to access a public deployment.

## Tests
`python manage.py test` from backend covers access isolation, owner-only sharing, formatted persistence, stale revision rejection and TXT import validation. Browser verification and deployment are pending.
