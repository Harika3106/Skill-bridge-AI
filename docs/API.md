# API reference

Base: http://localhost:8080/api

### Authentication
POST /auth/register
POST /auth/login

### Student
GET /dashboard/student
GET /skills/me
POST /skills
GET /ai/matches
GET /ai/skill-gaps
POST /ai/career-advice
POST /resumes/upload
GET /applications/me
GET /notifications/me

### Opportunities
GET /opportunities
GET /opportunities/{id}
POST /opportunities

### Applications
POST /applications/{opportunityId}

### Analytics
GET /analytics/institution
