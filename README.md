# UniLearn (Academic Resource & Learning Discovery Platform)

> **An Intelligent Academic Research and Learning Resource Discovery Platform for University Students**

UniLearn connects university course structures and Senate-approved course outlines directly with the wider body of educational knowledge across the internet. Unlike conventional learning management systems (LMS) that only host institutionally provided lecture slides, UniLearn **discovers, reviews, and organizes** existing online educational materials (videos, academic research papers, lecture monographs, interactive guides) according to university-specific courses and topics.

Initially designed and configured for Nigerian university curricula (University of Lagos, University of Ibadan, Obafemi Awolowo University, FUTA, Covenant University, and Ahmadu Bello University).

---

## 🏛️ Key Capabilities & Project Objectives

1. **Course-Outline-Based Resource Organisation**:
   - Academic materials are structured by University &rarr; Department &rarr; Course &rarr; Senate Outline &rarr; Learning Modules &rarr; Individual Topics.
   - Accommodates institutional course code differences (e.g., CSC 301 at UNILAG vs. CSC 315 at UI).
2. **Intelligent Resource Discovery Engine**:
   - Automatically prepares academic search queries combining course codes, titles, and topic outlines.
   - Queries open academic APIs (Crossref, OpenAlex, arXiv) and high-quality educational repositories (MIT OpenCourseWare, Abdul Bari, Stanford Online, Harvard CS50, GeeksforGeeks).
   - Computes automated syllabus relevance scores (70% to 99.5%).
3. **Administrative Moderation & Review Queue**:
   - All discovered external materials and lecturer submissions enter a centralized review queue (`pending` status).
   - Administrators inspect, verify, and approve suitable resources before publication to students.
4. **Lecturer Contribution Module ("From Lecturer" Badge)**:
   - University lecturers submit monographs, slides, and curated videos.
   - Verified lecturer materials receive the prominent **"From Lecturer"** badge with faculty credentials.
5. **Non-Sequential Student Learning Freedom**:
   - Students freely browse and study any topic or module without forced gating.
   - Bookmark resources with personal study notes.
   - Universal search across courses, topics, and institutions.
6. **Self-Check Assessment Foundation**:
   - Interactive knowledge-check assessments per topic to test exam readiness.

---

## 💻 Technology Stack

| Layer | Technologies | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide Icons | Responsive, clean academic user interface |
| **Application Type** | Progressive Web App (PWA) | Mobile & desktop browser installability |
| **State Management** | React Context API (`AuthContext`, `NotificationContext`) | Centralized state management |
| **HTTP Client** | Axios | REST API communication with JWT interceptors |
| **Backend API** | Node.js, Express.js | Core application business logic and REST endpoints |
| **Database** | PostgreSQL 18 with `pg` connection pool | Relational data persistence & indexing |
| **Authentication** | JWT (JSON Web Tokens) & bcryptjs | Token-based secure authentication & role control |
| **Media Storage** | Cloudinary (with fallback local storage) | Uploaded lecture monographs and slide documents |
| **Discovery APIs** | Crossref, OpenAlex, YouTube Engine | Multi-source academic literature & video discovery |

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: v18+ (tested on v24)
- **PostgreSQL**: 14+ (tested on PostgreSQL 18)

---

### 1. Database Setup & Seeding

The PostgreSQL database `unilearn` is pre-configured in `Backend/.env`.

To migrate the schema and populate it with Nigerian university curricula, run from the `Backend` directory:

```bash
cd Backend
npm run db:setup
```

*(This command executes `schema.sql` migrations and seeds Universities, Departments, Users, Courses, Modules, Topics, Resources, Submissions, Bookmarks, and Assessments).*

---

### 2. Start the Backend API

From the `Backend` directory:

```bash
npm run dev
# or: npm start
```

- API Server: `http://localhost:5000`
- Health Check: `http://localhost:5000/api/health`

---

### 3. Start the Frontend Application

From the `Frontend` directory in another terminal:

```bash
cd Frontend
npm run dev
```

- Web Portal: `http://localhost:5173`

---

## 🔑 Demo Login Accounts

Pre-configured accounts for testing each system actor:

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Student** | `femi.alabi@student.unilag.edu.ng` | `password123` | 300L Computer Science, UNILAG |
| **Lecturer** | `dr.adeyemi@unilag.edu.ng` | `password123` | Senior Lecturer, Algorithms, UNILAG |
| **Administrator** | `admin@unilearn.edu.ng` | `password123` | Central Academic Resource Administrator |

*(The Login page also provides **1-Click Demo Buttons** to autofill these credentials immediately).*

---

## 📁 Project Directory Structure

```
unilearn/
├── Backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js              # PostgreSQL connection pool (pg)
│   │   │   └── cloudinary.js      # Cloudinary storage integration
│   │   ├── database/
│   │   │   ├── schema.sql         # Database schema (universities, courses, outlines, resources, etc.)
│   │   │   ├── migrate.js         # Migration executor
│   │   │   ├── seed.js            # Nigerian university curricula seeder
│   │   │   └── setup.js           # Combined setup script
│   │   ├── middleware/
│   │   │   ├── auth.js            # JWT verification & role authorization (student, lecturer, admin)
│   │   │   ├── upload.js          # Multer file upload & Cloudinary pipeline
│   │   │   └── errorHandler.js    # Centralized error handler
│   │   ├── services/
│   │   │   ├── discoveryService.js# Intelligent Resource Discovery Engine
│   │   │   └── notificationService.js
│   │   ├── controllers/           # API controllers
│   │   └── routes/                # API route definitions
│   ├── server.js                  # Express API server entry point
│   ├── .env                       # Environment configuration
│   └── package.json
│
├── Frontend/
│   ├── src/
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── NotificationContext.jsx
│   │   ├── services/
│   │   │   └── api.js             # Axios client with bearer interceptor
│   │   ├── components/
│   │   │   ├── layout/            # Navbar, Footer, Layout
│   │   │   ├── resource/          # ResourceCard, ResourceViewerModal
│   │   │   └── topic/             # SelfCheckQuiz
│   │   ├── pages/
│   │   │   ├── Home.jsx           # Landing page with search & featured courses
│   │   │   ├── Login.jsx          # Sign-in with 1-click demo accounts
│   │   │   ├── Register.jsx       # Student & Lecturer registration with university selector
│   │   │   ├── StudentDashboard.jsx# Student enrolled courses, bookmarks & notifications
│   │   │   ├── CourseCatalog.jsx  # Universal course catalog with multi-factor filters
│   │   │   ├── CourseDetail.jsx   # Syllabus outline & learning modules accordion
│   │   │   ├── TopicDetail.jsx    # Learning resources by category & "From Lecturer" materials
│   │   │   ├── Bookmarks.jsx      # Saved study bookmarks
│   │   │   ├── LecturerDashboard.jsx# Faculty submission studio & review status tracker
│   │   │   ├── AdminDashboard.jsx # Central review queue & system counters
│   │   │   ├── AdminDiscovery.jsx # Intelligent Web Discovery Studio
│   │   │   ├── AdminCourses.jsx   # Course & outline management
│   │   │   ├── AdminUniversities.jsx# University & department management
│   │   │   ├── Notifications.jsx  # Real-time alert feed
│   │   │   └── Profile.jsx        # Academic profile manager
│   │   ├── App.jsx                # Router & role-based route guards
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js             # Vite + PWA configuration
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```
