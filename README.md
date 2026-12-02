# Laravel News Feed App

A modern, multilingual Laravel application with React frontend for managing news content, users, and categories. Built with comprehensive internationalization support for English, Arabic, and Kurdish languages.

## 🌟 Features

### 📊 Dashboard
- **Statistics Cards**: Total users, posts, categories with growth indicators
- **Interactive Charts**: Posts over time, posts by category distribution
- **Recent Data**: Latest users and posts with quick actions
- **Responsive Design**: Mobile-friendly grid layouts with gradient backgrounds

### 🌐 Multi-Language Support
- **3 Languages**: English, Arabic (RTL), Kurdish (RTL)
- **Dynamic Translation Loading**: Route-based translation loading for performance
- **RTL Support**: Full right-to-left layout support for Arabic and Kurdish
- **Consistent Design**: Center-aligned tables and forms work across all languages

### 👥 Admin Management
- **CRUD Operations**: Create, read, update, delete admins
- **Role Assignment**: Assign roles to admins with permission control
- **Status Management**: Active/inactive admin status tracking
- **Form Validation**: Comprehensive validation with translated error messages

### 📝 Content Management
- **Posts**: Multi-language post creation with rich text editor
- **Categories**: Hierarchical category system with parent-child relationships
- **Media Library**: File upload and management system
- **Status Control**: Published/draft post management

### 🔐 Permission System
- **Role-Based Access**: Comprehensive role and permission management
- **Permission Assignment**: Assign specific permissions to roles
- **Route Protection**: Permission-based route access control
- **Dynamic Navigation**: Show/hide navigation items based on permissions

### 🎨 Modern UI/UX
- **Shadcn UI Components**: Modern, accessible component library
- **Dark/Light Themes**: Theme switching support
- **Responsive Design**: Mobile-first responsive layouts
- **Loading States**: Smooth loading and transition animations

## 🛠 Technologies Used

### Backend
- **Laravel 11**: PHP framework for robust backend development
- **Inertia.js**: Modern monolith approach connecting Laravel and React
- **MySQL**: Relational database for data storage
- **Spatie Permission**: Role and permission management package

### Frontend
- **React 18**: Modern frontend framework with hooks
- **TypeScript**: Type-safe JavaScript development
- **Tailwind CSS**: Utility-first CSS framework
- **Shadcn UI**: High-quality component library
- **Lucide React**: Beautiful icon library

### Development Tools
- **Vite**: Fast build tool and development server
- **Laravel Sail**: Docker development environment
- **Pest**: Modern PHP testing framework

## 📁 Project Structure

```
news-feed-app/
├── app/
│   ├── Actions/                    # Business logic actions
│   ├── Http/Controllers/          # Laravel controllers
│   ├── Models/                    # Eloquent models
│   └── Helpers/TranslationLoader.php  # Translation management
├── modules/
│   ├── System/                    # System modules (admin dashboard, etc.)
│   │   ├── Category/              # Category management
│   │   ├── Menu/                  # Menu management
│   │   ├── Settings/              # Application settings
│   │   ├── Translations/          # Translation management
│   │   └── AdminManagement/       # Admin, role, permission management
│   └── Api/                       # API modules (future use)
├── resources/
│   ├── js/
│   │   ├── components/            # React components
│   │   ├── pages/                 # Page components
│   │   ├── types/                 # TypeScript definitions
│   │   └── layouts/               # Layout components
│   └── css/                       # Styling files
├── lang/                          # Translation files
│   ├── en/                        # English translations
│   ├── ar/                        # Arabic translations
│   └── ku/                        # Kurdish translations
├── database/
│   ├── migrations/                # Database migrations
│   └── seeders/                   # Database seeders
└── routes/                        # Route definitions
```

## 🚀 Installation

### Prerequisites
- PHP 8.2+
- Composer
- Node.js 18+
- MySQL 8.0+

### Step 1: Clone Repository
```bash
git clone https://github.com/your-username/news-feed-app.git
cd news-feed-app
```

### Step 2: Backend Setup
```bash
# Install PHP dependencies
composer install

# Copy environment file
cp .env.example .env

# Generate application key
php artisan key:generate

# Configure database in .env file
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=news_feed_app
DB_USERNAME=your_username
DB_PASSWORD=your_password
```

### Step 3: Database Setup
```bash
# Run migrations
php artisan migrate

# Seed database with sample data
php artisan db:seed
```

### Step 4: Frontend Setup
```bash
# Install Node.js dependencies
npm install

# Build assets for development
npm run dev

# Or build for production
npm run build
```

### Step 5: Start Development Server
```bash
# Start Laravel server
php artisan serve

# In another terminal, start Vite dev server
npm run dev
```

Visit `http://localhost:8000` to access the application.

## 🌐 Translation System

### File Structure
```
lang/
├── en/                           # English translations
│   ├── common.php               # Shared translations
│   └── admin/                   # Admin-specific translations
│       ├── dashboard.php
│       ├── users.php
│       ├── posts.php
│       └── categories.php
├── ar/                          # Arabic translations (RTL)
│   ├── common.php
│   └── admin/
└── ku/                          # Kurdish translations (RTL)
    ├── common.php
    └── admin/
```

### Adding New Translations

#### 1. Add to Translation Files
```php
// lang/en/admin/example.php
return [
    'title' => 'Example Page',
    'description' => 'This is an example page',
    'form_fields' => [
        'name' => 'Name',
        'email' => 'Email',
    ],
];
```

#### 2. Update Controller
```php
// app/Http/Controllers/Admin/ExampleController.php
protected function getRequiredTranslations(): array
{
    return ['example'];
}
```

#### 3. Use in React Components
```typescript
// resources/js/pages/admin/example/index.tsx
const t = props.translations.admin.example;

return (
    <div>
        <h1>{t.title}</h1>
        <p>{t.description}</p>
    </div>
);
```

### Translation Features

#### Selective Loading
- **Route-based**: Only loads translations needed for current page
- **Performance**: Reduces initial bundle size and API calls
- **Automatic**: No manual translation loading required

#### Common Translations
```php
// Available in all admin pages
$t = props.translations.common.common;

// Navigation
$t.navigation.dashboard;
$t.navigation.users;

// Forms
$t.form_fields.name;
$t.form_actions.save;
$t.form_validation.field_required;
```

#### RTL Support
- **Automatic Detection**: Detects Arabic/Kurdish and applies RTL layout
- **Component Compatibility**: All components work in both LTR and RTL modes
- **CSS Support**: Tailwind CSS classes automatically adjust for direction

## 🎯 Usage Examples

### Creating a New Admin Page

#### 1. Create Controller
```php
<?php
namespace App\Http\Controllers\Admin;

class ExampleController extends Controller
{
    protected function getRequiredTranslations(): array
    {
        return ['example'];
    }

    public function index()
    {
        return inertia('admin/example/index', [
            'items' => Example::paginate(10),
        ]);
    }
}
```

#### 2. Create Translation Files
```php
// lang/en/admin/example.php
return [
    'examples' => 'Examples',
    'add_example' => 'Add Example',
    'edit_example' => 'Edit Example',
    // ... more translations
];
```

#### 3. Create React Page
```typescript
// resources/js/pages/admin/example/index.tsx
import { usePage } from '@inertiajs/react';
import { SharedData } from '@/types';

export default function Index() {
    const { props } = usePage<SharedData>();
    const t = props.translations.admin.example;

    return (
        <div>
            <h1>{t.examples}</h1>
            {/* Your page content */}
        </div>
    );
}
```

### Adding Form Translations

#### Forms with Validation
```typescript
// Create form component
export function CreateForm({ t }: { t: Record<string, any> }) {
    return (
        <form>
            <Label>{t.form_fields.name}</Label>
            <Input placeholder={t.form_placeholders.enter_name} />
            
            <Button type="submit">{t.form_actions.save}</Button>
            <Button variant="outline">{t.form_actions.cancel}</Button>
        </form>
    );
}
```

## 🔧 Configuration

### Language Settings
```php
// config/app.php
'locale' => 'en',
'fallback_locale' => 'en',
'available_locales' => ['en', 'ar', 'ku'],
```

### Translation Middleware
```php
// app/Http/Middleware/HandleInertiaRequests.php
'translations' => fn () => $this->getTranslationsForRequest($request),
```

## 🧪 Testing

### Running Tests
```bash
# Run all tests
php artisan test

# Run specific test suite
php artisan test --testsuite=Feature

# Run with coverage
php artisan test --coverage
```

### Test Examples
```php
// tests/Feature/Admin/DashboardTest.php
public function test_dashboard_displays_statistics()
{
    $this->actingAs($user)
         ->get('/system/dashboard')
         ->assertOk()
         ->assertInertia(fn ($page) => 
             $page->has('users')
                  ->has('posts')
                  ->has('categories')
         );
}
```

## 📈 Performance Optimizations

### Translation Loading
- **Route-based Loading**: Only loads required translations
- **Caching**: Translation files are cached in production
- **Lazy Loading**: Translations loaded on-demand

### Frontend Optimizations
- **Code Splitting**: Route-based code splitting with Vite
- **Tree Shaking**: Removes unused code from bundles
- **Asset Optimization**: Images and CSS optimized for production

## 🚦 Deployment

### Production Build
```bash
# Build frontend assets
npm run build

# Optimize autoloader
composer install --optimize-autoloader --no-dev

# Cache configuration
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

### Environment Variables
```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://your-domain.com

# Database
DB_CONNECTION=mysql
DB_HOST=your-db-host
DB_DATABASE=your-db-name
DB_USERNAME=your-db-user
DB_PASSWORD=your-db-password

# Session
SESSION_DRIVER=database
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a pull request

### Code Standards
- Follow PSR-12 coding standards for PHP
- Use TypeScript for all React components
- Add translations for all user-facing text
- Include tests for new features

## 📝 License

This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details.

## 🙏 Acknowledgments

- [Laravel](https://laravel.com/) - Backend framework
- [React](https://reactjs.org/) - Frontend framework
- [Inertia.js](https://inertiajs.com/) - Modern monolith approach
- [Shadcn UI](https://ui.shadcn.com/) - Component library
- [Tailwind CSS](https://tailwindcss.com/) - CSS framework

## 📞 Support

For support and questions:
- Create an issue on GitHub
- Email: support@technobase.com
- Documentation: [Wiki](https://github.com/your-username/news-feed-app/wiki)

---

**Built with ❤️ using Laravel, React, and modern web technologies** 