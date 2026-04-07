# JobConnect Backend

Career development portal backend built with Node.js, Express, and MongoDB.

## Features

- JWT authentication with role-based access control
- Real-time notifications via Socket.io
- ATS-optimized CV builder with scoring algorithm
- Skill-based job matching
- Mentor booking system
- Learning path management
- Admin panel for mentor verification

## Tech Stack

- Node.js & Express
- MongoDB & Mongoose
- JWT for authentication
- Socket.io for real-time features
- bcryptjs for password hashing

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (running locally or MongoDB Atlas)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
```bash
# Copy .env and update with your values
# Make sure MongoDB is running
```

3. Seed the database:
```bash
node seed.js
```

4. Start the server:
```bash
npm run dev
```

Server will run on `http://localhost:5000`

## Test Accounts

After seeding, you can use these accounts:

- **Student**: brian@student.com / password123
- **Employer**: hr@safaricom.com / password123
- **Mentor**: amina@mentor.com / password123
- **Admin**: admin@jobconnect.com / admin123

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `PUT /api/users/skills` - Update skills

### CV
- `POST /api/cv` - Create CV
- `GET /api/cv` - Get user CVs
- `GET /api/cv/:id` - Get CV by ID
- `PUT /api/cv/:id` - Update CV
- `DELETE /api/cv/:id` - Delete CV
- `POST /api/cv/:id/ai-suggestions` - Get AI suggestions

### Jobs
- `POST /api/jobs` - Create job (Employer)
- `GET /api/jobs` - Get all jobs (with filters)
- `GET /api/jobs/matched` - Get matched jobs (Student)
- `GET /api/jobs/:id` - Get job details
- `PUT /api/jobs/:id` - Update job (Employer)
- `DELETE /api/jobs/:id` - Delete job (Employer)
- `POST /api/jobs/:id/apply` - Apply for job (Student)
- `GET /api/jobs/:id/applicants` - Get applicants (Employer)

### Mentors
- `GET /api/mentors` - Get all mentors
- `POST /api/mentors/sessions` - Book session (Student)
- `GET /api/mentors/sessions` - Get user sessions
- `PUT /api/mentors/sessions/:id/status` - Update session status (Mentor)

### Skills
- `GET /api/skills/market-demand` - Get market demand data
- `GET /api/skills/recommendations` - Get skill recommendations (Student)
- `GET /api/skills/learning-paths` - Get learning paths
- `POST /api/skills/learning-paths/:id/enroll` - Enroll in path (Student)
- `PUT /api/skills/learning-paths/:id/progress` - Update progress (Student)

### Notifications
- `GET /api/notifications` - Get notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read
- `DELETE /api/notifications/:id` - Delete notification

### Admin
- `GET /api/admin/stats` - Get platform stats
- `GET /api/admin/mentors/pending` - Get pending mentors
- `PUT /api/admin/mentors/:id/verify` - Verify mentor
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:id/status` - Toggle user status

## Project Structure

```
jobconnect-backend/
├── config/
│   └── db.js              # Database connection
├── middleware/
│   └── auth.js            # Authentication & authorization
├── models/
│   ├── User.js            # User model
│   ├── CV.js              # CV model
│   ├── Job.js             # Job model
│   ├── MentorSession.js   # Session model
│   ├── Notification.js    # Notification model
│   └── LearningPath.js    # Learning path model
├── routes/
│   ├── auth.js            # Auth routes
│   ├── users.js           # User routes
│   ├── cv.js              # CV routes
│   ├── jobs.js            # Job routes
│   ├── mentors.js         # Mentor routes
│   ├── skills.js          # Skills routes
│   ├── notifications.js   # Notification routes
│   └── admin.js           # Admin routes
├── .env                   # Environment variables
├── server.js              # Main server file
├── seed.js                # Database seeder
└── package.json
```

## Environment Variables

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/jobconnect
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

## Features Implementation

### ATS Scoring Algorithm
Analyzes CVs based on:
- Professional summary presence
- Action verbs usage
- Skills relevance
- Contact information completeness
- Professional links

### Skill Matching Algorithm
Calculates job match percentage by:
- Comparing user skills with job requirements
- Weighting required vs optional skills
- Returning percentage match score

### Real-time Notifications
Uses Socket.io for:
- Application status updates
- Mentor session bookings
- Job matches
- System announcements

## License

MIT
