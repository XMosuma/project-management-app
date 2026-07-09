# project-management-app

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