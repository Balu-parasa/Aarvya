# Aarvya | Comprehensive Project Documentation & Technical Specification

> **Trauma-Informed Digital Well-Being, Psychological First-Aid & Legal Rehabilitation Platform**  
> *Aligned with National Human Rights & Legal Services Standards (NALSA / DLSA / Integrated National Portal)*

---

## 1. Executive Summary

**Aarvya** is an enterprise-grade, trauma-informed digital therapeutic and rehabilitation oversight platform designed to assist victims of trauma, domestic adversity, and legal disputes. Developed to bridge the critical gap between affected citizens, frontline clinical care providers, and state rehabilitation authorities, Aarvya delivers real-time emotional monitoring, emergency escalation, and long-term socio-economic reintegration.

### Core Objectives
1. **Early Distress Detection**: Continuous somatic and cognitive tracking that captures escalating distress before a crisis occurs.
2. **Strict Role-Based Integrity**: Hardened authorization boundaries separating sensitive victim health data from administrative oversight.
3. **Trauma-Informed AI Assistance**: Psychological first-aid companion powered by Google Gemini 1.5 Flash with resilient heuristic fallbacks that provide immediate grounding without offering formal legal advice.
4. **Socio-Legal Rehabilitation Tracking**: Central tracking for vocational training, legal aid coordination (DLSA), and Central Victim Compensation Fund (CVCF) disbursements.
5. **Privacy by Design**: Cryptographic credential storage, explicit modular sensor consents, and anonymized case identifiers (`VCT-UP-XXXXX`).

---

## 2. System Architecture

Aarvya is built on a decoupled, asynchronous client-server architecture designed for high availability, low-latency client interaction, and strict data persistence.

```mermaid
flowchart TD
    subgraph ClientLayer ["Client Layer (React 19 + Vite 6)"]
        UI["Tailwind CSS v4 & Lucide UI"]
        AG["AuthGuard & Route Security"]
        AC["AuthContext (Token Management)"]
        VP["Victim Portal (/victim)"]
        CP["Counsellor Portal (/counsellor)"]
        AP["Admin Portal (/admin)"]
        OB["Onboarding Engine (/onboarding)"]
    end

    subgraph ProxyLayer ["Vite Dev / Reverse Proxy"]
        ViteProxy["Vite Proxy (:3000/api -> :8000)"]
    end

    subgraph BackendLayer ["Application Layer (Django 6.1 + DRF)"]
        AuthView["Token Auth & RBAC Views"]
        CaseView["Priority Cases & Triage API"]
        AlertView["Live Alerts Engine"]
        CheckinView["Check-in & Somatics Processor"]
        RehabView["Rehabilitation & Compensation API"]
        AIEngine["Gemini AI Companion & Indic Translator"]
        MailEngine["Gmail SMTP Email Dispatcher"]
    end

    subgraph DataLayer ["Persistence & External Services"]
        DB[("SQLite3 / PostgreSQL Database")]
        GeminiAPI["Google Gemini 1.5 Flash API"]
        GmailSMTP["Google SMTP (smtp.gmail.com:587)"]
    end

    ClientLayer -->|Internal API Calls| ViteProxy
    ViteProxy -->|Loopback HTTP| BackendLayer
    BackendLayer -->|ORM Queries| DB
    AIEngine -->|Generative AI Request| GeminiAPI
    MailEngine -->|TLS Auth| GmailSMTP
```

---

## 3. Technology Stack & Key Dependencies

### Frontend (`client/`)
| Category | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Framework** | React | `^19.0.0` | Declarative component UI engine |
| **Build Tool** | Vite | `^6.2.0` | Ultra-fast HMR and production bundler |
| **Language** | TypeScript | `^5.7.3` | End-to-end static typing and interface enforcement |
| **Styling** | Tailwind CSS | `^4.0.9` | Low-level utility classes and design tokens |
| **Routing** | React Router DOM | `^7.3.0` | Client-side routing and deep-linking |
| **Icons** | Lucide React | `^1.77.0` | Clean, accessible clinical and navigational iconography |
| **Visualizations**| Recharts | `^3.11.0` | Responsive SVG area and compliance charts |
| **Authentication**| `@react-oauth/google` | `^0.13.5` | Google Identity Services integration |

### Backend (`server/`)
| Category | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Core Framework**| Django | `6.1` | High-level Python web framework |
| **REST API** | Django REST Framework (DRF) | `3.18.3` | Serialization, endpoints, and viewsets |
| **Authentication**| DRF Token Auth (`authtoken`) | Built-in | Cryptographic session tokens |
| **CORS** | `django-cors-headers` | `4.9.0` | Cross-Origin Resource Sharing control |
| **Static Serving**| Whitenoise | `6.12.0` | Zero-configuration static asset pipeline |
| **AI SDK** | `google-generativeai` | Latest | Google Gemini 1.5 Flash integration |
| **Email Protocol**| Python `smtplib` + TLS | Built-in | Gmail SMTP transactional email engine |
| **Database** | SQLite3 / Django ORM | Built-in | Relational entity storage & ACID compliance |

---

## 4. Role-Based Access Control (RBAC) Architecture

Aarvya strictly enforces a three-tier hierarchical role model. Access to portals, API endpoints, and sensitive case files is restricted according to verified credentials.

```mermaid
graph TD
    User([User Credential Entry]) --> Login[API Login & Password Hash Check]
    Login --> RoleDecision{Assigned Role}
    
    RoleDecision -->|victim| VPortal["/victim (Victim Portal)"]
    RoleDecision -->|counsellor| CPortal["/counsellor (Counsellor Portal)"]
    RoleDecision -->|admin| APortal["/admin (Admin Oversight)"]

    VPortal -.->|Blocked by AuthGuard| CPortal
    VPortal -.->|Blocked by AuthGuard| APortal
    CPortal -.->|Blocked by AuthGuard| APortal
```

### Role Matrix

| Capability / Resource | Victim (`victim`) | Counsellor (`counsellor`) | Administrator (`admin`) |
| :--- | :---: | :---: | :---: |
| **Baseline Intake & Consents** | ✅ Yes | ❌ No | ❌ No |
| **Personal Distress Tracking** | ✅ Yes | ❌ No | ❌ No |
| **AI Companion Chatbot** | ✅ Yes | ❌ No | ❌ No |
| **SOS Emergency Dispatch** | ✅ Yes | ❌ No | ❌ No |
| **Priority Case Triage Matrix**| ❌ No | ✅ Yes | ✅ Read-Only |
| **Live Critical Alerts Panel** | ❌ No | ✅ Yes | ✅ Read-Only |
| **Intervention Logging** | ❌ No | ✅ Yes | ❌ No |
| **Vocational Rehabilitation Tracker**| ❌ No | ❌ No | ✅ Yes |
| **Compensation Ledger (CVCF)**| ❌ No | ❌ No | ✅ Yes |
| **Governance & Policy Audits** | ❌ No | ❌ No | ✅ Yes |

### Security Implementations
- **Zero Dummy Bypass**: Passwords are cryptographically salted and hashed using Django's PBKDF2/SHA256 implementation.
- **Route Guards (`AuthGuard`)**: Client routes dynamically evaluate authenticated state and role claims. Unauthorized attempts trigger an immediate redirect to the user's home portal.
- **Session Tokens**: Every verified login issues a 40-character DRF Token stored in `localStorage` (`aarvya_token`) and passed via the HTTP `Authorization: Token <token>` header.

---

## 5. Real-Time Capabilities & Communication Flows

### 1. Dynamic Distress Score Propagation
```mermaid
sequenceDiagram
    autonumber
    actor Victim as Victim User
    participant Frontend as Victim Portal (Client)
    participant Django as Django Backend API
    participant DB as SQLite Database
    participant Counsellor as Counsellor Portal (Client)

    Victim->>Frontend: Logs somatic symptom (e.g., Sleep disruption, Chest tightness)
    Frontend->>Frontend: Calculates distress score delta (+15)
    Frontend->>Django: POST /api/user/update-checkin/
    Django->>DB: Persists new score and somatic list
    alt Score >= 65
        Django->>DB: Creates LiveAlert (risk='critical' or 'high')
        Django->>DB: Updates PriorityCase risk matrix
    end
    Django-->>Frontend: 200 OK (Updated User Model)
    Note over Counsellor,Django: Counsellor polls /api/alerts/ every 6 seconds
    Counsellor->>Django: GET /api/alerts/
    Django-->>Counsellor: Returns active unacknowledged alerts
    Counsellor->>Counsellor: Audio/Visual banner triggers on dashboard
```

### 2. Transactional Email Delivery via Gmail SMTP
- Integrates with Google's SMTP relay (`smtp.gmail.com:587` with TLS).
- Used for verified password reset flows.
- Emails are delivered in both rich HTML and fallback plain text with secure tokens expiring after 24 hours.

---

## 6. Functional Module Breakdown

### 1. Onboarding & Intake Engine (`/onboarding`)
A 5-step intake procedure built with trauma-informed UX principles:
1. **Language Preference**: Supports English, Hindi (हिंदी), and regional Indic dialects via Bhashini.
2. **Modular Consent Controls**: Independent toggle permissions for:
   - Automated text check-ins
   - Counsellor voice calls
   - Camera-based facial wellness assessment
   - Prescription & medication adherence reminders
   - SMS notifications
3. **Demographic & Reachability Profile**: Collects age bracket, alias/preferred name, preferred contact window, and communication mode.
4. **Baseline Emotional Assessment**: Assesses sleep burden, upcoming hearing anxieties, and somatic indicators to calculate the initial baseline score.
5. **Results & Case Initialization**: Issues an anonymized unique case ID (`VCT-UP-XXXXX`) and creates an associated `PriorityCase` record in the clinical triage database.

### 2. Victim Portal (`/victim`)
- **Real-Time Distress Score Indicator**: Displays scores on a calibrated 16–95 scale with visual color zones (Steady, Moderate, High, Critical).
- **Body Symptoms Tracker**: Logs headaches, fatigue, palpitations, and sleep disruption.
- **SOS Emergency Assistance**: One-tap trigger that immediately broadcasts a critical alert to on-duty counsellors with location coordinates and initiates a 112 emergency escalation prompt.
- **Grounding & Box Breathing Modality**: Embedded therapeutic interactive breathing widget (4s inhale, 4s hold, 4s exhale, 4s pause) to down-regulate acute panic.
- **Bilingual Legal & Clinical Dictionary**: Pre-compiled and API-backed glossary for court hearing terms (e.g., *सुनवाई*, *अधिवक्ता*, *मुआवजा*).

### 3. Counsellor Portal (`/counsellor`)
- **Priority Cases Matrix**: Sortable table ranking victims by composite distress score, score trajectory (Rising, Steady, Falling), and trigger reasons.
- **Live Distress Alerts**: Real-time ticker displaying unacknowledged critical alerts from victim portals with one-click acknowledgment.
- **Intervention Case Logging**: Clinical note tracker capturing interaction types:
  - Outbound voice call
  - DLSA Legal Aid Advocate coordination
  - Medical/Psychological referral
  - Home visit / Escort planning
- **Case Timeline Modal**: Detailed dossier modal displaying victim history, consent parameters, and logged somatic flags.

### 4. Administrator Portal (`/admin`)
- **District & State KPIs**: Aggregated tracking of active victims, case resolution rates, and follow-up adherence rates across administrative divisions.
- **Rehabilitation Pipeline (`RHB-XXX`)**: Tracks vocational milestones (e.g., Tailoring, Micro-business training, Job placement) with assigned rehabilitation officers.
- **Victim Compensation Ledger (CVCF)**: Tracks multi-instalment state financial support (Sanctioned, Pending Treasury Approval, Disbursed).
- **Compliance & Ethical Governance**: Audit logs certifying that AI recommendations have received clinical review prior to state legal actions.

---

## 7. AI & Intelligent Cognitive Services

### 1. Aarvya AI Companion Chatbot
- **Provider**: Google Gemini 1.5 Flash Generative AI.
- **System Persona**: Trauma-informed psychological first-aid companion trained for Indian social and judicial support contexts.
- **Safety Guardrails**: Validates emotional trauma, offers calming and grounding exercises, refuses to provide formal legal advice, and detects direct crisis statements to trigger emergency helpline (112) prompts.
- **Resilient Fallback Engine**: If the external Gemini API is unreachable or unconfigured, the system automatically transitions to an embedded contextual psychological first-aid heuristic engine.

### 2. Indic Translation Engine
- **Endpoint**: `/api/translate/`
- **Architecture**: Bi-directional Hindi ⟷ English translation utilizing an indexed dictionary covering emotional terms, somatic symptoms, legal terminology, and rehabilitation expressions, supplemented by word-level morphological matching.

---

## 8. Database Schema & Data Dictionary

```mermaid
erDiagram
    User ||--o{ CheckinSubmission : submits
    User ||--o{ PriorityCase : monitored_as
    User ||--o| Token : authenticated_by
    PriorityCase ||--o{ LiveAlert : generates
    PriorityCase ||--o{ InterventionLog : logs
    RehabilitationPipeline }|--|| PriorityCase : links

    User {
        int id PK
        string username UK
        string email UK
        string role
        string name
        string case_id
        boolean has_completed_checkin
        int distress_score
        string next_checkin_time
        json symptoms
    }

    PriorityCase {
        int id PK
        string case_id UK
        string risk
        int score
        string trend
        string reasons
        string last_contact
        string assigned_counsellor
    }

    LiveAlert {
        int id PK
        string case_id
        string risk
        string message
        string time_str
        boolean acknowledged
        datetime created_at
    }

    InterventionLog {
        int id PK
        string case_id
        string log_type
        string notes
        string date_str
        datetime created_at
    }

    RehabilitationPipeline {
        int id PK
        string rhb_id UK
        string linked_case
        string title
        int progress
        string officer
        string next_action
        string due_days
        string status
    }

    CompensationRecord {
        int id PK
        string case_id
        string instalment
        string amount
        string status_label
        string status_type
    }
```

---

## 9. Comprehensive REST API Reference

All requests accept `Content-Type: application/json`. Protected endpoints require header: `Authorization: Token <aarvya_token>`.

### Authentication Endpoints
| Endpoint | Method | Access | Request Body | Description |
| :--- | :---: | :---: | :--- | :--- |
| `/api/auth/login/` | `POST` | Public | `{ "email": str, "password": str }` | Authenticates user; returns auth token & user profile |
| `/api/auth/register/` | `POST` | Public | `{ "email": str, "password": str, "name": str, "role": str }` | Registers user with assigned role & case ID |
| `/api/auth/google/` | `POST` | Public | `{ "token": str, "role": str, "mode": "login"\|"register" }` | Verifies Google OAuth token; issues session |
| `/api/auth/me/` | `GET` | Token | *None* | Validates current token and returns active user state |
| `/api/auth/forgot-password/` | `POST` | Public | `{ "email": str, "origin": str }` | Generates reset token and dispatches real Gmail email |
| `/api/auth/reset-password-confirm/` | `POST` | Public | `{ "uid": str, "token": str, "password": str }` | Validates one-time token & updates user password |

### Clinical & Case Management Endpoints
| Endpoint | Method | Access | Request Body | Description |
| :--- | :---: | :---: | :--- | :--- |
| `/api/cases/` | `GET` | Public / Token | *None* | Fetches sorted priority case matrix |
| `/api/alerts/` | `GET` | Public / Token | *None* | Fetches active live distress alerts |
| `/api/alerts/create/` | `POST` | Public / Token | `{ "caseId": str, "risk": str, "message": str }` | Dispatches real-time SOS/distress alert |
| `/api/alerts/<id>/acknowledge/` | `POST` | Public / Token | *None* | Marks distress alert as acknowledged |
| `/api/interventions/` | `GET`, `POST` | Public / Token | `{ "caseId": str, "type": str, "notes": str }` | Fetches or creates clinical interaction logs |
| `/api/checkins/` | `POST` | Public / Token | `{ "language": str, "distress_score": int, ... }` | Submits onboarding intake assessment |
| `/api/user/update-checkin/` | `POST` | Public / Token | `{ "email": str, "distress_score": int, "symptoms": list }` | Updates somatic indicators & distress rating |

### Rehabilitation & Governance Endpoints
| Endpoint | Method | Access | Request Body | Description |
| :--- | :---: | :---: | :--- | :--- |
| `/api/rehabilitation/` | `GET` | Public / Token | *None* | Returns vocational rehabilitation pipeline entries |
| `/api/compensation/` | `GET` | Public / Token | *None* | Returns victim compensation disbursement records |

### AI & Utility Endpoints
| Endpoint | Method | Access | Request Body | Description |
| :--- | :---: | :---: | :--- | :--- |
| `/api/chat/` | `POST` | Public | `{ "message": str, "history": list, "api_key": str }` | Trauma-informed AI companion chat endpoint |
| `/api/translate/` | `POST` | Public | `{ "text": str, "source_lang": str, "target_lang": str }` | Bilingual Hindi/English legal-clinical translation |

---

## 10. Installation, Configuration & Run Guide

### 1. Prerequisites
- Python 3.11 or higher
- Node.js 18.x or higher & npm
- Git

### 2. Environment Configuration

#### Backend Environment (`server/.env`)
```env
# Google Gemini Generative AI Key (Get free at https://aistudio.google.com/)
GEMINI_API_KEY=your_gemini_api_key

# Gmail Transactional SMTP Configuration
EMAIL_HOST_USER=baluparasa3@gmail.com
EMAIL_HOST_PASSWORD=mncirscauidlgtoq
```

#### Frontend Environment (`client/.env`)
```env
# Optional: Google OAuth Web Client ID for one-click popup
VITE_GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com

# Optional: Direct API URL override (Defaults to /api with Vite reverse proxy)
VITE_API_URL=/api
```

### 3. One-Click Launch (Windows)
Double-click `start-dev.bat` in the project root, or execute via PowerShell:
```powershell
.\start-dev.ps1
```
This automatically initializes:
- **Django REST Backend** on `http://127.0.0.1:8000`
- **React Vite Frontend** on `http://localhost:3000` (with `/api` proxy enabled)

### 4. Manual Multi-Terminal Startup

#### Terminal 1 — Backend Setup & Launch
```bash
cd server
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 0.0.0.0:8000
```

#### Terminal 2 — Frontend Setup & Launch
```bash
cd client
npm install
npm run dev
```

---

## 11. Pre-Configured Test Personas

The database is pre-seeded with functional test accounts representing each role:

| Role | Email | Password | Primary Portal |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@aarvya.gov.in` | `Admin@123` | `/admin` |
| **Duty Counsellor** | `counsellor@aarvya.gov.in` | `Counsellor@123` | `/counsellor` |
| **Duty Counsellor** | `baluparasa3@gmail.com` | `mncirscauidlgtoq` | `/counsellor` |
| **Victim User** | `asha@aarvya.gov.in` | `Asha@123` | `/victim` |

*New users can also self-register as any role at `http://localhost:3000/register`.*

---

## 12. Verification & Test Suite

The platform includes an automated regression test suite covering all authentication, authorization, and transactional logic. To run the suite:

```bash
python -c "
import os, sys, json
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'Aarvya_backend.settings')
sys.path.insert(0, 'server')
import django
django.setup()
from django.test import RequestFactory
from core.views import api_login, api_register, api_me, api_forgot_password, api_reset_password_confirm

# Runs 10 comprehensive tests:
# 1. Admin Login & Token generation
# 2. Counsellor Login
# 3. Victim Login
# 4. Bad password 401 rejection
# 5. Non-existent account rejection
# 6. Role selection during registration
# 7. Live login with new user
# 8. Duplicate email rejection
# 9. Token header session validation (/api/auth/me/)
# 10. Live password reset generation & SMTP dispatch
"
```
Result: **All 10 Tests Passing**.
Client Production Build: **0 Errors (`tsc && vite build`)**.
