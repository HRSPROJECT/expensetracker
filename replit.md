# Overview

This is a full-stack expense tracking web application built with a modern tech stack. The application allows users to manage their personal finances by tracking expenses, creating budgets, categorizing transactions, and generating financial reports. It features a mobile-first design with a clean, intuitive interface optimized for daily expense tracking.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client is built using React with TypeScript and follows a component-based architecture. The UI leverages Shadcn/UI components for consistent design patterns and Tailwind CSS for styling. Key architectural decisions include:

**State Management**: React Query (TanStack Query) is used for server state management, providing caching, synchronization, and background updates. Local component state is managed with React hooks.

**Routing**: Wouter is used as a lightweight client-side router, providing simple declarative routing without the complexity of React Router.

**Form Handling**: React Hook Form with Zod validation ensures type-safe form management with excellent performance and user experience.

**Mobile-First Design**: The application is optimized for mobile devices with a responsive layout that scales to larger screens. A bottom navigation pattern is used for primary navigation.

**Theme System**: A comprehensive theming system supports both light and dark modes with CSS custom properties for easy customization.

## Backend Architecture
The server follows a RESTful API design using Express.js with TypeScript. Key architectural patterns include:

**Data Storage Interface**: An abstraction layer (IStorage) separates business logic from data persistence, currently implemented with in-memory storage but designed to easily swap to database implementations.

**API Design**: RESTful endpoints for CRUD operations on categories, transactions, budgets, and income streams. Each endpoint includes proper error handling and validation.

**File Upload Handling**: Multer middleware handles receipt image uploads for transaction records.

**Development Tools**: Vite integration for hot module replacement and fast development builds.

## Data Architecture
The application uses a relational data model with four main entities:

**Categories**: User-defined expense categories with icons and colors for visual organization.

**Transactions**: Individual expense or income records linked to categories, with optional receipt attachments.

**Budgets**: Spending limits set by category with period-based tracking (monthly, weekly, yearly).

**Income Streams**: Recurring income sources with frequency tracking for financial planning.

**Database Schema**: Designed with Drizzle ORM for PostgreSQL, featuring UUID primary keys, proper foreign key relationships, and timestamp tracking.

## Build System
The application uses a modern build pipeline optimized for both development and production:

**Development**: Vite provides fast builds, hot module replacement, and excellent TypeScript support.

**Production**: ESBuild handles server bundling while Vite builds the client assets for optimal performance.

**Type Safety**: Shared TypeScript types between client and server ensure API contract consistency.

# External Dependencies

## Database
- **Drizzle ORM**: Type-safe database toolkit for PostgreSQL
- **Neon Database**: Serverless PostgreSQL database (configured via DATABASE_URL)
- **connect-pg-simple**: PostgreSQL session store for Express sessions

## UI Framework
- **React**: Core framework for building the user interface
- **Shadcn/UI**: Pre-built component library based on Radix UI primitives
- **Radix UI**: Headless UI components for accessibility and functionality
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Lucide React**: Icon library for consistent iconography

## Development Tools
- **Vite**: Build tool and development server
- **TypeScript**: Type-safe JavaScript development
- **ESBuild**: Fast JavaScript bundler for production builds
- **Replit Plugins**: Development enhancements for the Replit environment

## Data Management
- **TanStack React Query**: Server state management and caching
- **React Hook Form**: Form handling and validation
- **Zod**: Schema validation and type inference
- **date-fns**: Date manipulation and formatting utilities

## File Handling
- **Multer**: Middleware for handling multipart/form-data (file uploads)
- **Chart.js**: Data visualization for spending analytics and reports