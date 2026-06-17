# Student Management System

A production-ready, full-stack Student Management System with CRUD operations, photo upload, search, pagination, validation, and activity logging.

## Tech Stack

| Layer     | Technology                                |
| --------- | ----------------------------------------- |
| Frontend  | React.js (Vite), React Router DOM, Axios  |
| Backend   | Node.js, Express.js                       |
| Database  | PostgreSQL (`pg`)                         |
| Uploads   | Multer                                     |

## Features

- Full CRUD for students
- Auto-generated, unique, backend-only **admission numbers** (`ADM20260001`)
- Student photo upload (Multer, served statically)
- Search by **name**, **course**, or **admission number** (PostgreSQL `ILIKE`)
- Pagination (`?page=1&limit=10`)
- Frontend **and** backend validation (required fields, email, mobile)
- Activity logging (`STUDENT_CREATED`, `STUDENT_UPDATED`, `STUDENT_DELETED`)
- Responsive UI
- Clean architecture: routes → controllers → services → DB
- Parameterized SQL (no injection), async/await, try/catch everywhere

## Project Structure

```
Formszz/
├── README.md
├── docs/
│   └── API.md                 # API documentation
├── backend/
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── server.js          # entry point
│       ├── app.js             # express app
│       ├── config/
│       │   ├── db.js          # pg pool
│       │   └── schema.sql     # database schema
│       ├── controllers/
│       │   └── studentController.js
│       ├── services/
│       │   ├── studentService.js
│       │   └── activityLogService.js
│       ├── routes/
│       │   └── studentRoutes.js
│       ├── middleware/
│       │   ├── upload.js      # multer
│       │   ├── validate.js
│       │   └── errorHandler.js
│       ├── utils/
│       │   ├── admissionNumber.js
│       │   └── validators.js
│       └── uploads/           # uploaded photos (served statically)
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    ├── .env.example
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── styles.css
        ├── api/
        │   ├── axios.js
        │   └── students.js
        ├── pages/
        │   ├── StudentList.jsx
        │   ├── AddStudent.jsx
        │   └── EditStudent.jsx
        ├── components/
        │   ├── StudentForm.jsx
        │   ├── StudentTable.jsx
        │   ├── SearchBar.jsx
        │   └── Pagination.jsx
        └── utils/
            └── validation.js
```

## Prerequisites

- Node.js >= 18
- PostgreSQL >= 13

## Setup

### 1. Database

Create the database and load the schema:

```bash
createdb student_management
psql -d student_management -f backend/src/config/schema.sql
```

### 2. Backend

```bash
cd backend
cp .env.example .env          # then edit values
npm install
npm run dev                    # http://localhost:5000
```

`.env`:

```
PORT=5000
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/student_management
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env          # then edit if needed
npm install
npm run dev                    # http://localhost:5173
```

`.env`:

```
VITE_API_URL=http://localhost:5000
```

## API

See [docs/API.md](docs/API.md) for the full API documentation.

| Method | Endpoint             | Description                       |
| ------ | -------------------- | --------------------------------- |
| GET    | `/api/students`      | List (search + pagination)        |
| GET    | `/api/students/:id`  | Get one                           |
| POST   | `/api/students`      | Create (multipart, photo upload)  |
| PUT    | `/api/students/:id`  | Update (multipart, photo upload)  |
| DELETE | `/api/students/:id`  | Delete                            |

## Screenshots

> Add screenshots here after deploying or running locally.

| View | Screenshot |
| ---- | ---------- |
| Student List | *(replace with actual screenshot)* |
| Add Student | *(replace with actual screenshot)* |
| Edit Student | *(replace with actual screenshot)* |
| Delete Confirmation | *(replace with actual screenshot)* |
| Mobile View | *(replace with actual screenshot)* |

---

## Deployment

A one-click **Render** blueprint (`render.yaml`) deploys the Postgres database,
the API, and the static frontend together. See **[docs/DEPLOY.md](docs/DEPLOY.md)**
for step-by-step instructions.

> **Heads up on photos:** Render web-service disks are ephemeral, so uploaded
> photos are wiped on each deploy/restart. For persistence, attach a paid Render
> Disk or move uploads to object storage (Cloudinary/S3/Supabase). Details in the
> deploy guide.

## License

MIT
