
# SupportFlow – IT Helpdesk & Incident Management Platform

SupportFlow is a full-stack IT helpdesk and incident management platform designed to streamline technical support operations, ticket management, issue resolution, and team collaboration.

The application provides role-based workspaces for employees, support agents, and administrators, with secure database access and interactive analytics.

## Features

- User registration, authentication, and logout
- Role-Based Access Control (RBAC)
- Support ticket creation and management
- Ticket assignment to support agents
- Ticket status and priority tracking
- Category-based ticket organization
- Ticket search and advanced filtering
- Ticket comments and collaboration
- Resolution notes and troubleshooting documentation
- Automated ticket activity history
- Admin user and role management
- Interactive dashboard analytics
- Responsive dark-themed SaaS interface
- Database-level security using Row-Level Security

## Technology Stack

| Technology | Purpose |
|------------|---------|
| React.js | Frontend development |
| JavaScript | Application logic |
| Vite | Development and build tool |
| Tailwind CSS | Responsive UI styling |
| Supabase | Backend services |
| PostgreSQL | Relational database |
| Supabase Auth | User authentication |
| Row-Level Security | Database authorization |
| Recharts | Data visualization |
| Lucide React | UI icons |
| Git & GitHub | Version control |

## User Roles

### Employee

- Register and log in
- Create support tickets
- View personal tickets
- Track ticket status
- Add comments
- View resolution notes

### Support Agent

- View assigned tickets
- Update ticket status
- Add troubleshooting comments
- Document resolution notes
- Monitor assigned-ticket analytics

### Administrator

- View all support tickets
- Assign tickets to support agents
- Manage user roles
- Monitor ticket statistics
- Update ticket status and resolution notes

## System Architecture

    React Frontend
          |
          v
    Supabase JavaScript SDK
          |
          +--- Supabase Authentication
          |
          +--- PostgreSQL Database
          |
          +--- Row-Level Security
          |
          +--- Database Functions & Triggers

## Database Design

The application uses five relational database tables.

| Table | Description |
|-------|-------------|
| profiles | User profiles and roles |
| tickets | Support ticket information |
| categories | Ticket classifications |
| comments | Ticket conversations |
| activity_logs | Automated ticket activity records |

Database relationships are implemented using primary keys and foreign keys.

Database triggers automate profile creation and ticket activity logging.

## Ticket Workflow

    Employee Creates Ticket
              |
              v
         Administrator
         Assigns Ticket
              |
              v
         Support Agent
         Investigates Issue
              |
              v
         Resolution Notes
              |
              v
         Resolved / Closed

## Ticket Status

- Open
- In Progress
- Resolved
- Closed

## Ticket Priority

- Low
- Medium
- High
- Critical

## Security Implementation

- Supabase Authentication
- Role-Based Access Control
- PostgreSQL Row-Level Security
- Restricted database permissions
- Column-level ticket write permissions
- Protected administrative role updates
- Server-side ticket assignment validation
- Automated activity logging
- Environment variable configuration

## Dashboard Analytics

The dashboard provides:

- Total ticket count
- Open tickets
- In-progress tickets
- Resolved and closed tickets
- Resolution percentage
- Assigned and unassigned tickets
- Ticket status distribution
- Ticket priority distribution

Analytics are calculated from tickets accessible to the authenticated user.

## Project Structure

    supportflow/
    |
    |-- public/
    |-- src/
    |   |-- components/
    |   |   |-- Auth.jsx
    |   |   |-- Dashboard.jsx
    |   |   |-- Sidebar.jsx
    |   |   |-- DashboardHeader.jsx
    |   |   |-- TicketAnalytics.jsx
    |   |   |-- CreateTicket.jsx
    |   |   |-- TicketDetails.jsx
    |   |   |-- AssignTicket.jsx
    |   |   |-- ResolutionNotes.jsx
    |   |   |-- ActivityHistory.jsx
    |   |   |-- UserManagement.jsx
    |   |
    |   |-- lib/
    |   |   |-- supabase.js
    |   |
    |   |-- App.jsx
    |   |-- index.css
    |   |-- main.jsx
    |
    |-- .env.example
    |-- .gitignore
    |-- package.json
    |-- README.md
    |-- vite.config.js

## Local Installation

### 1. Clone the repository

    git clone https://github.com/SUJI-26/supportflow.git

### 2. Navigate to the project

    cd supportflow

### 3. Install dependencies

    npm install

### 4. Configure environment variables

Create a .env file using .env.example.

    VITE_SUPABASE_URL=your_supabase_project_url
    VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

A Supabase project with the required database schema,
authentication configuration, functions, triggers,
and RLS policies must be configured separately.

Never expose service-role credentials in the frontend.

### 5. Start the development server

    npm run dev

### 6. Create a production build

    npm run build

### 7. Preview the production build

    npm run preview

## Testing

Manual testing covers:

- User authentication
- Role-based ticket visibility
- Ticket creation and assignment
- Status updates
- Comments and resolution notes
- Search and filtering
- Administrative role management
- Database permission restrictions
- Responsive dashboard layout
- Production build

## Future Enhancements

- Email and in-app notifications
- Service Level Agreement (SLA) tracking
- Knowledge base management
- File attachments
- Ticket escalation workflows
- AI-assisted ticket classification
- Automated testing
- Server-side pagination
- Database migration scripts
- Performance optimization

## Project Status

MVP development completed.

Public deployment and reproducible database setup
documentation are pending.

## Author

**SUJI V**

Electronics and Communication Engineering Graduate

- GitHub: https://github.com/SUJI-26
- LinkedIn: https://www.linkedin.com/in/vsuji
- Portfolio: https://suji-26.web.app

---

SupportFlow is an independent portfolio project
developed to demonstrate full-stack development,
database management, application security,
and IT support workflow knowledge.

## Live Demo

https://support-flow-navy.vercel.app/

## Source Code

https://github.com/SUJI-26/SupportFlow