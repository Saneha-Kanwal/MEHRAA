<!--
Sync Impact Report:
Version change: 1.0.0 → 1.1.0 (Added AI Agent principles)
Modified principles: N/A
Added sections: Core Principles IX (AI Agent Behavior & Safety), Technical Constraints (Agent Data Requirements), Development Standards (Agent Integration)
Removed sections: N/A
Templates requiring updates:
  ✅ plan-template.md - Constitution Check section already exists, compatible
  ✅ spec-template.md - No constitution-specific references, compatible
  ✅ tasks-template.md - No constitution-specific references, compatible
Follow-up TODOs: Size charts table needs to be added to Prisma schema (referenced in Principle IX)
-->

# Women's Clothing E-Commerce Website Constitution

## Core Principles

### I. Next.js App Router Architecture (NON-NEGOTIABLE)
All pages and API routes MUST use Next.js 14 App Router structure (`/app` directory). Pages Router (`/pages`) is prohibited. Server Components MUST be used where appropriate for performance. Client Components MUST be explicitly marked with `'use client'`. API routes MUST be implemented in `/app/api` using Route Handlers.

**Rationale**: App Router provides better performance, improved data fetching, and modern React patterns. Consistency across the project ensures maintainability and leverages Next.js 14 features.

### II. Database-First with Prisma ORM
PostgreSQL MUST be the primary database. All database interactions MUST go through Prisma ORM. Database schema MUST be defined in Prisma schema files. Migrations MUST be version-controlled and applied before deployment. Seed data MUST be provided for development and testing.

**Rationale**: Prisma provides type safety, migration management, and reduces SQL errors. Database-first approach ensures schema consistency and enables proper versioning of data models.

### III. JWT Authentication (No Guest Access)
User authentication MUST use JWT tokens. Email and password authentication is REQUIRED. Guest checkout is PROHIBITED - all users MUST register/login before checkout. JWT tokens MUST be stored securely (httpOnly cookies recommended). Token expiration and refresh logic MUST be implemented.

**Rationale**: Security and user tracking requirements. JWT provides stateless authentication suitable for REST APIs. No guest checkout ensures order tracking and user relationship management.

### IV. RESTful API Design with Validation
All API endpoints MUST follow REST conventions. Input validation MUST be performed on all API routes using appropriate validation libraries (e.g., Zod). Error responses MUST follow consistent format. API routes MUST return appropriate HTTP status codes. Request/response types MUST be defined and documented.

**Rationale**: RESTful design ensures predictable API behavior. Validation prevents security vulnerabilities and data corruption. Consistent error handling improves debugging and client integration.

### V. Admin Route Protection
Admin dashboard routes MUST be protected with authentication middleware. Only authenticated admin users can access `/app/admin/*` routes. Admin authentication MUST be separate from regular user authentication. Single admin login account MUST be enforced. Admin routes MUST verify admin role before allowing access.

**Rationale**: Security requirement to prevent unauthorized access to sensitive operations. Admin panel contains critical business functions (product management, order management) that require strict access control.

### VI. Responsive Design (Mobile-First)
All UI components MUST be responsive and work on mobile, tablet, and desktop viewports. Mobile-first CSS approach is REQUIRED. Bootstrap and/or Tailwind CSS MAY be used for responsive utilities. All interactive elements MUST be touch-friendly on mobile devices. Layout MUST not break at common breakpoints (320px, 768px, 1024px, 1280px).

**Rationale**: Target audience in Pakistan includes mobile users. Responsive design ensures accessibility and usability across devices, improving user experience and conversion rates.

### VII. Production-Grade Code Quality
Code MUST be maintainable with clear structure and comments. Components MUST be reusable where possible. Folder structure MUST follow Next.js 14 conventions. Protected routes MUST use middleware or route guards. API validation checks MUST be implemented. Code MUST be production-ready, not prototype quality.

**Rationale**: Maintainability ensures long-term project viability. Reusable components reduce duplication and bugs. Production-grade code reduces technical debt and supports medium traffic requirements.

### VIII. COD Payment Only
Payment processing MUST support Cash on Delivery (COD) only. Online payment gateway integration is PROHIBITED. Shipping charges MUST be configurable from admin dashboard. Order confirmation MUST be shown through UI (no email required). Order status flow MUST support: Pending → Confirmed → Delivered.

**Rationale**: Business requirement for Pakistan market. COD is common payment method. Simplified payment reduces integration complexity and compliance requirements.

### IX. AI Agent Behavior & Safety
AI agents (e.g., Style & Size Assistant) MUST follow strict privacy and safety guidelines. Agents MUST NOT request or store personally identifiable information (PII) beyond optional user_id for session context. Agents MUST NOT request photos or images without explicit user consent. Agent responses MUST be empathetic, concise, helpful, and non-judgmental. Agents MUST provide confidence scores (0.0-1.0) for size recommendations with clear reasoning. Agents MUST ask only necessary follow-up questions and prioritize accuracy over speed. When product inventory lacks suggested size, agents MUST warn users and propose alternative sizes. For ambiguous cases, agents MUST present multiple options (e.g., "safer/bigger" vs "more fitted/smaller") with tradeoff explanations. Agent error messages MUST be user-friendly in localized language with technical details logged separately for developers.

**Rationale**: User privacy and trust are critical for e-commerce. Transparent confidence scores help users make informed decisions. Empathetic tone improves user experience and conversion rates. Privacy-first approach ensures compliance and builds customer trust.

## Technical Constraints

### Technology Stack
- **Frontend Framework**: Next.js 14 (App Router) - REQUIRED
- **Database**: PostgreSQL - REQUIRED
- **ORM**: Prisma - REQUIRED
- **Authentication**: JWT tokens - REQUIRED
- **Styling**: HTML + CSS + Bootstrap (required) + Tailwind (optional)
- **API**: Next.js API routes (Route Handlers) - REQUIRED

### Data Requirements
- **Currency**: PKR (Pakistani Rupees) only
- **Target Market**: Pakistan only
- **Collections**: Summer Collection, Winter Collection (required categories)
- **Product Attributes**: Title, Description, Category, Images (max 3), Price, Sale Price, Sizes (S, M, L, XL), Colors (multiple), Stock Quantity
- **User Profile**: Name, Address, Phone, Order History (optional)
- **Size Charts**: Size chart data MUST be stored in Postgres `size_charts` table with measurement ranges (height_cm, weight_kg, chest_cm, waist_cm, etc.) mapped to size recommendations (S, M, L, XL) with confidence rules
- **Agent Data Sources**: Agents MUST access product catalog (Postgres `products`), size charts (Postgres `size_charts`), and optional order history for personalized recommendations

### Performance & Scale
- Fast loading pages REQUIRED
- Medium traffic support REQUIRED
- SEO friendly REQUIRED
- Stock auto-update on order placement REQUIRED

## Development Standards

### Folder Structure
Project MUST follow this structure:
- `/app` - Next.js App Router pages and routes
- `/app/api` - API route handlers
- `/app/admin` - Admin dashboard pages (protected)
- `/components` - Reusable React components
- `/lib` - Utility functions and shared code
- `/db` - Database configuration and Prisma files
- `/styles` - Global styles and CSS
- `/utils` - Helper functions
- `/public/uploads` - Product images and assets

### Code Organization
- Components MUST be organized by feature or type
- API routes MUST be organized by resource (products, orders, auth, etc.)
- Agent components MUST be in `/components/agent/` directory
- Agent API routes MUST be in `/app/api/agent/` directory
- Shared utilities MUST be in `/lib` or `/utils`
- Database models MUST be defined in Prisma schema
- Type definitions SHOULD be co-located or in `/types` directory

### Agent Integration Standards
- Agent UI components MUST follow existing design system (Bootstrap 5, theme colors, responsive breakpoints)
- Agent chat interface MUST support Urdu (Romanized) and English localization
- Agent responses MUST include structured JSON payloads in "output" channel for frontend rendering
- Agent product search MUST return maximum 6 top matches sorted by relevance with "show more" option
- Agent size recommendations MUST include per-product size hints with confidence scores
- Agent error handling MUST provide user-friendly localized messages with developer logs in backend responses
- Agent measurement collection MUST be minimal (height_cm, weight_kg, age, body_shape, fit_preference) and optional
- Agent session data MUST NOT persist PII beyond optional user_id for authenticated sessions

### Security Requirements
- Admin routes MUST be protected
- API routes MUST validate user authentication where required
- Input validation MUST be performed on all user inputs
- SQL injection prevention via Prisma (no raw SQL without sanitization)
- XSS prevention via React's built-in escaping and proper sanitization

## Governance

This constitution supersedes all other development practices and coding standards. All code contributions MUST comply with these principles.

**Amendment Procedure**: Constitution amendments require:
1. Documentation of the change rationale
2. Update to this file with version increment
3. Update of dependent templates if principles affect them
4. Team review and approval

**Versioning Policy**: 
- **MAJOR**: Backward incompatible principle changes or removals
- **MINOR**: New principles added or existing principles materially expanded
- **PATCH**: Clarifications, wording improvements, typo fixes

**Compliance Review**: All pull requests and feature implementations MUST verify compliance with constitution principles. Violations MUST be justified in complexity tracking or addressed before merge.

**Complexity Justification**: If a principle violation is necessary, it MUST be documented in the implementation plan with:
- Why the violation is needed
- What simpler alternative was rejected and why
- Impact assessment

**Version**: 1.1.0 | **Ratified**: 2025-01-27 | **Last Amended**: 2025-01-27
