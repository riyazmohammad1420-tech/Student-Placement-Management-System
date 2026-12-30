# Student Placement Management System

🌐 **Live Demo:** [View Live Application](https://student-placement-management-system-azure.vercel.app/)

💻 **GitHub Repository:** [Student Placement Management System](https://github.com/riyazmohammad1420-tech/Student-Placement-Management-System)

A full-stack MERN application designed to simplify and automate campus placement activities by connecting students and placement administrators through a centralized platform.

## 🚀 Project Overview

The Student Placement Management System provides a centralized platform for managing the campus recruitment process.

Students can register, manage their profiles, explore eligible job opportunities, apply for placements, upload resumes, and track application progress.

Administrators can manage students, job postings, applications, resumes, notifications, placement statistics, and reports through a dedicated dashboard.

## ✨ Features

### 👨‍🎓 Student Module
- Student registration and login
- Secure authentication using JWT
- Student profile management
- View eligible placement opportunities
- Apply for available jobs
- Track application status
- Upload, preview, download, and delete resumes
- Receive notifications and announcements
- Manage notification status

### 👨‍💼 Admin Module
- Admin authentication
- Manage student records
- Add, edit, and delete job opportunities
- View and manage student applications
- Shortlist, reject, and select candidates
- View and manage student resumes
- Send notifications and announcements
- View placement statistics
- Advanced placement analytics
- Generate placement reports
- Export placement data as CSV

## 🛠️ Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend
- Node.js
- Express.js
- REST API

### Database
- MongoDB Atlas
- Mongoose

### Authentication and Security
- JSON Web Token (JWT)
- bcryptjs

### Tools and Deployment
- Visual Studio Code
- Thunder Client
- Git and GitHub
- Vercel (Frontend Hosting)
- Render (Backend Hosting)

## 📂 Project Structure

```text
Student Placement System/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── config/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── index.html
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/riyazmohammad1420-tech/Student-Placement-Management-System.git
cd "Student Placement System"
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend folder using `.env.example` as a reference.

Configure the following environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
ADMIN_NAME=your_admin_name
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
```

Start the backend server:

```bash
npm run dev
```

If your backend does not have a development script, use:

```bash
node server.js
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

### 4. Open the Application

Open the local frontend URL displayed in the terminal, usually:

```text
http://localhost:5173
```

## 🔐 Environment Variables

Sensitive information such as database connection strings, JWT secrets, and administrator credentials must be stored in environment files.

- Never upload `.env` files to GitHub.
- Use `.env.example` to document required variables.
- Keep database credentials and passwords private.

## 🗄️ Database

The application uses MongoDB Atlas for cloud database storage.

Mongoose is used to define schemas and interact with MongoDB.

## ☁️ Deployment

The application is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas

Access the deployed application here:

🌐 [Student Placement Management System – Live Demo](https://student-placement-management-system-azure.vercel.app/)

## 🔮 Future Enhancements

- AI-powered job recommendations
- Intelligent student-job matching
- Email notifications
- Cloud-based resume storage
- Additional placement analytics

## 👨‍💻 Developed By

**Riyaz Mohammad**

B.Tech CSE | MERN Stack Developer

[GitHub Profile](https://github.com/riyazmohammad1420-tech)