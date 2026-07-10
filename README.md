# project-management-app
# Make it executable
cd ~/project-management-app
chmod +x dev.sh

# run 
./dev.sh

# Start php artisan serve (Laravel on http://127.0.0.1:8000)
# Start npm run dev (Vite on http://localhost:5173)

# Create a blank migration
php artisan make:migration create_projects_table
# Create a migration for a new table
php artisan make:migration create_projects_table --create=projects

# Create a migration to modify an existing table
php artisan make:migration add_status_to_projects_table --table=projects

project-management-app/
├── backend/              (Laravel API)
│   ├── app/
│   │   ├── Models/
│   │   ├── Http/Controllers/Api/
│   │   ├── Http/Resources/
│   │   └── Policies/       (role-based authorization)
│   ├── database/migrations/
│   └── routes/api.php
└── frontend/             (React SPA)
    ├── src/
    │   ├── components/     (Board, List, Card, Modal, etc.)
    │   ├── pages/           (Login, Dashboard, ProjectBoard)
    │   ├── context/          (AuthContext)
    │   ├── api/              (axios instance, API calls)
    │   └── App.jsx

cd ~/project-management-app

# Laravel backend
composer create-project laravel/laravel backend

# React frontend (using Vite, recommended over CRA)
npm create vite@latest frontend -- --template react

# Create the database first:

sudo mysql
CREATE DATABASE project_management;

#  Run the migration
cd ~/project-management-app/backend
php artisan migrate

# Install Sanctum (Laravel 11+ doesn't ship API routes/Sanctum by default):
php artisan install:api

# Start the server 
php artisan serve

# Test with curl or Postman

# Register: 
curl -X POST http://127.0.0.1:8000/api/register   -H "Content-Type: application/json"   -H "Accept: application/json"   -d '{"name":"Xolani","email":"xolani@gmail.com","password":"Xolani@96","password_confirmation":"Xolani@96"}'

# Login:
curl -X POST http://127.0.0.1:8000/api/login \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"email":"xolani@gmail.com","password":"Xolani@96"}'

# Logout (use the token from register/login):
  curl -X POST http://127.0.0.1:8000/api/logout \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Accept: application/json"

# Create a project (use the token from login):
curl -X POST http://127.0.0.1:8000/api/projects \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"name":"Website Redesign","description":"Q3 marketing site overhaul"}'

# List your projects:
curl http://127.0.0.1:8000/api/projects \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Accept: application/json"

# Invite a member (register a second user first, then):
curl -X POST http://127.0.0.1:8000/api/projects/1/invite \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"email":"second_user@example.com","role":"member"}'



TOKEN="your_token_here"

# Create a board
curl -X POST http://127.0.0.1:8000/api/projects/1/boards \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -H "Accept: application/json" \
  -d '{"name":"Sprint 1"}'

# Create a list on that board
curl -X POST http://127.0.0.1:8000/api/boards/1/lists \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -H "Accept: application/json" \
  -d '{"name":"To Do"}'

# Create a card on that list
curl -X POST http://127.0.0.1:8000/api/lists/1/cards \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -H "Accept: application/json" \
  -d '{"title":"Design homepage mockup"}'

# Move the card to list 2, position 0
curl -X PUT http://127.0.0.1:8000/api/cards/1/move \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -H "Accept: application/json" \
  -d '{"list_id":2,"position":0}'

curl -X POST http://127.0.0.1:8000/api/cards/1/comments \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -H "Accept: application/json" \
  -d '{"body":"Started on the wireframes, should have a draft by tomorrow."}'

curl http://127.0.0.1:8000/api/cards/1/comments \
  -H "Authorization: Bearer $TOKEN" -H "Accept: application/json"



project-management-app/
└── frontend/
    ├── index.html                  ← add Google Fonts <link> here
    ├── tailwind.config.js          ← from me
    ├── postcss.config.js           ← from me
    ├── package.json
    ├── vite.config.js
    ├── .env                        ← you create this (VITE_API_URL=...)
    │
    └── src/
        ├── main.jsx                ← from me
        ├── App.jsx                 ← from me
        ├── index.css               ← from me
        │
        ├── api/
        │   └── axios.js            ← from me
        │
        ├── context/
        │   └── AuthContext.jsx     ← from me
        │
        ├── components/
        │   └── ProtectedRoute.jsx  ← from me
        │
        └── pages/
            ├── Login.jsx           ← from me
            ├── Register.jsx        ← from me
            └── Dashboard.jsx       ← from me

# Install dependencies
cd ~/project-management-app/frontend
npm install react-router-dom axios
npm install -D tailwindcss postcss autoprefixer

# Install the drag-and-drop library:
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities