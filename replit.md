# TEFM Church Website - Architecture Documentation

## Overview
This is a full-stack church website for Truth Evangelistic Fountain Ministries (TEFM), built with React frontend, Express.js backend, and PostgreSQL database. The application serves as a comprehensive platform for ministry information, sermons, events, donations, and community engagement.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Full-Stack Architecture
The application follows a monorepo structure with clear separation between client and server code:
- **Frontend**: React with TypeScript, Vite build system
- **Backend**: Express.js REST API with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **UI Framework**: shadcn/ui components with Tailwind CSS
- **State Management**: TanStack Query (React Query)

### Directory Structure
```
├── client/          # React frontend application
├── server/          # Express.js backend API
├── shared/          # Shared schema and types
├── migrations/      # Database migrations
└── attached_assets/ # Static assets and documentation
```

## Key Components

### Frontend Architecture
- **React Router**: Uses Wouter for client-side routing
- **Component Library**: shadcn/ui with Radix UI primitives
- **Styling**: Tailwind CSS with custom color scheme for church branding
- **Forms**: React Hook Form with Zod validation
- **State Management**: TanStack Query for server state, local state for UI
- **Toast Notifications**: Custom toast system for user feedback

### Backend Architecture
- **REST API**: Express.js with TypeScript
- **Database Layer**: Drizzle ORM with connection pooling via Neon
- **Request Handling**: JSON parsing, URL encoding, CORS support
- **Error Handling**: Centralized error middleware
- **Logging**: Custom request/response logging middleware

### Database Schema
The application uses a PostgreSQL database with the following main entities:
- **Users**: Authentication and user management
- **Sermons**: Audio/video content with metadata
- **Events**: Church events and conferences
- **Ministries**: Different ministry programs
- **Donations**: Financial contributions tracking
- **Contact Messages**: Communication from visitors
- **Prayer Requests**: Community prayer submissions
- **Event Registrations**: Event attendance management

## Data Flow

### API Communication
1. Frontend makes HTTP requests to `/api/*` endpoints
2. Backend validates requests and queries database via Drizzle ORM
3. Responses are cached by TanStack Query for optimal performance
4. Real-time updates through query invalidation

### Form Submissions
1. Forms use React Hook Form with Zod schema validation
2. Data is sent to corresponding API endpoints
3. Success/error feedback via toast notifications
4. Automatic form reset and cache invalidation on success

### Content Management
- Default content is provided for sermons, events, and ministries
- Database queries with fallbacks to default data
- Search and filtering capabilities for content discovery

## External Dependencies

### UI and Styling
- **Radix UI**: Accessible component primitives
- **Tailwind CSS**: Utility-first styling
- **Lucide React**: Icon library
- **class-variance-authority**: Component variant management

### Backend Services
- **Neon Database**: PostgreSQL hosting with connection pooling
- **Drizzle ORM**: Type-safe database operations
- **Express.js**: Web framework with middleware support

### Development Tools
- **Vite**: Fast build tool and dev server
- **TypeScript**: Type safety across the stack
- **ESBuild**: Production bundling for server code

## Deployment Strategy

### Build Process
1. **Frontend**: Vite builds React app to `dist/public`
2. **Backend**: ESBuild bundles server code to `dist/index.js`
3. **Database**: Drizzle Kit manages schema migrations

### Environment Configuration
- `DATABASE_URL`: PostgreSQL connection string (required)
- `NODE_ENV`: Environment setting (development/production)
- Development includes Replit-specific tooling and error overlays

### Production Setup
- Server serves static files from `dist/public`
- Express handles API routes and falls back to React app
- Database migrations applied via `drizzle-kit push`
- Single Node.js process serves both frontend and backend

### Deployment Security Fix (August 2025)
**Issue**: Replit security block prevented deployment using `npm run dev` command
**Solution**: Created intelligent start scripts that detect deployment context:
- `start.js`: Universal script that auto-detects development vs deployment
- `production-start.js`: Dedicated production deployment script
- `verify-production.js`: Deployment readiness verification

**Smart Detection Features**:
- Automatically detects deployment environment
- Forces production mode when deployed
- Ensures builds exist before starting
- Comprehensive error handling and logging
- Maintains development workflow unchanged

### Development Features
- Hot module replacement via Vite
- Automatic server restart with tsx
- Development banner integration for Replit environment
- Source mapping for debugging

## Admin Upload System (August 2025)

### Persistent File Storage
**Achievement**: Successfully implemented persistent admin-only upload system for photos and sermons

**Key Features**:
- **Admin Authentication**: All upload endpoints protected with Basic Auth (password: truthfountain2024)
- **Object Storage Integration**: Files persist across deployments using Replit Object Storage
- **Intelligent Fallback**: Automatic fallback to local storage if Object Storage unavailable
- **Activity Logging**: All admin uploads logged in database with metadata
- **Content Type Support**: Audio (50MB max), Video (100MB max), Images for sermons/galleries

**Protected Endpoints**:
- `POST /api/upload/audio` - Admin-only sermon audio uploads
- `POST /api/upload/video` - Admin-only sermon video uploads  
- `POST /api/upload/image` - Admin-only sermon/ministry images
- `POST /api/sermons` - Admin-only sermon creation
- `POST /api/photo-galleries/:id/photos/upload` - Admin-only gallery photos

**Persistence Mechanism**:
- Primary: Replit Object Storage (files served via `/@replit/object-storage/` URLs)
- Fallback: Local storage (`/uploads/` directory)
- Database: URLs stored in sermons/photos tables for permanent reference

**Testing Results (August 19, 2025)**:
- ✅ Admin authentication working correctly
- ✅ Object Storage uploads and downloads functional
- ✅ Sermon creation with persistent audio files confirmed
- ✅ Photo gallery uploads to Object Storage successful
- ✅ Files accessible via web interface after server restarts
- ✅ Non-admin access properly denied (401 responses)

**Photo Gallery Standardization (August 19, 2025)**:
- ✅ Successfully migrated all 7 existing photos from local storage to Object Storage
- ✅ Standardized all photo uploads to use same persistent storage as sermons
- ✅ Database URLs updated to unified `/@replit/object-storage/` format
- ✅ Migration endpoint created: `POST /api/admin/migrate-photos-to-object-storage`
- ✅ All photo galleries now use identical storage strategy, upload process, and file serving
- ✅ Fixed "Image Not Found" issues in deployed environment
- ✅ New photo uploads automatically use Object Storage for persistence

The architecture prioritizes simplicity, type safety, and developer experience while providing a robust foundation for church community engagement and content management.