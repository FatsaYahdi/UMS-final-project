# Kost App

A Laravel 12 application with an Inertia.js and React frontend. The domain models cover users, rooms, tenancies, invoices, and payments.

## Requirements

- PHP 8.2 or later
- Composer
- Node.js and npm
- SQLite (the default database) or another database supported by Laravel

## Getting started

From the project root, install dependencies:

```sh
composer install
npm install
```

Create your local environment file. On macOS/Linux:

```sh
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Generate the application key and apply database migrations:

```sh
php artisan key:generate
php artisan migrate
```

SQLite is the default connection. If you change `DB_CONNECTION` in `.env`, configure the corresponding database connection there before migrating.

## Running locally

From the project root, start the full development environment:

```sh
composer run dev
```

This starts the Laravel server, queue listener, log viewer, and Vite asset server together. Open the URL printed in the terminal (usually `http://127.0.0.1:8000`). The home page is at `/`; register or log in to access `/dashboard`. Stop the processes with `Ctrl+C`.

To run only the web app and frontend separately, open two terminals from the project root:

```sh
# Terminal 1
php artisan serve
```

```sh
# Terminal 2
npm run dev
```

For production frontend assets, run `npm run build`.

## Folder structure

```text
app/
├── Console/             Console commands
├── Http/
│   ├── Controllers/     HTTP controllers, including Auth, Api, and Settings
│   ├── Middleware/      HTTP middleware
│   └── Requests/        Form request validation
├── Models/               Eloquent models (User, Room, Tenancy, Invoice, Payment)
├── Notifications/        Notification classes
├── Policies/             Authorization policies
└── Providers/            Service providers
bootstrap/                Application bootstrap and provider registration
config/                   Application and service configuration
database/
├── factories/            Model factories
├── migrations/           Database schema migrations
└── seeders/              Database seeders
public/                   Web entry point and public assets
resources/
├── css/                  Application styles
├── js/
│   ├── components/       Reusable React components
│   ├── hooks/             React hooks
│   ├── layouts/           Shared page layouts
│   ├── lib/               Frontend utilities
│   ├── pages/              Inertia pages (including auth and settings)
│   └── types/              TypeScript types
└── views/                 Blade entry view for Inertia
routes/
├── auth.php               Authentication routes
├── console.php            Console routes
├── settings.php           Settings routes
└── web.php                Web routes
storage/                   Logs, cache, and other runtime files
tests/
├── Feature/               Feature and HTTP tests
└── Unit/                  Unit tests
```

## Developing

### Backend

- Define web routes in `routes/web.php`; authentication and settings routes are separated into `routes/auth.php` and `routes/settings.php`.
- Add application logic to `app/Http/Controllers/`, validation to `app/Http/Requests/`, and Eloquent relationships and behavior to `app/Models/`.
- Create schema changes as migrations in `database/migrations/`. Use factories in `database/factories/` when preparing test data.
- Laravel uses the streamlined application structure: middleware, routing, and exception configuration start in `bootstrap/app.php`.

### Frontend

- Inertia React pages live in `resources/js/pages/`. Add shared UI to `resources/js/components/` and shared layouts to `resources/js/layouts/`.
- Application styles are in `resources/css/`; the Vite entry points are `resources/css/app.css` and `resources/js/app.tsx`.
- Routes rendered with Inertia are defined on the server and select a page by name, for example `Inertia::render('dashboard')`.

### Database domain

The current Eloquent models represent users, rooms, tenancies, invoices, and payments. Their schema is defined by migrations in `database/migrations/`. After creating or changing a migration, apply it locally with:

```sh
php artisan migrate
```

## Tests and code quality

Run the test suite with Pest:

```sh
php artisan test --compact
```

Format PHP files with Laravel Pint:

```sh
vendor/bin/pint
```

Frontend scripts are defined in `package.json`:

```sh
npm run build
npm run format       # Formats resources/
npm run format:check # Checks formatting in resources/
npm run lint         # Runs ESLint with automatic fixes
```
