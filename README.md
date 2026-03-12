# E-Book Store Prototype

This is a full-stack E-Book Store prototype built with Node.js, Express, MongoDB, and React (Vite).

## Prerequisites
Before you begin, ensure you have the following installed on your machine:
- [Node.js](https://nodejs.org/) (v16 or higher recommended)
- [MongoDB](https://www.mongodb.com/try/download/community) (Running locally or a MongoDB Atlas URI)
- [Git](https://git-scm.com/)

---

## Installation & Setup

**1. Clone the repository (if applicable)**
```bash
git clone <YOUR_REPOSITORY_URL>
cd ebook-store-prototype
```

**2. Install Server Dependencies**
The root directory serves as the backend configuration.
```bash
npm install
```

**3. Install Client Dependencies**
The frontend is located in the `client` folder.
```bash
cd client
npm install
cd ..
```

**4. Environment Variables Configuration**
Navigate to the `server` directory and create a `.env` file:
```bash
# Example .env structure inside the `server` folder
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ebook-store
JWT_SECRET=super_secret_jwt_key_prototype_only
NODE_ENV=development
GOOGLE_BOOKS_API_KEY=your_google_books_api_key_here
```

**5. Start the Application**
You can run both the backend server and the frontend client concurrently from the root directory:
```bash
npm run dev
```
- The backend server will run on `http://localhost:5000` (or whatever port is in `.env`).
- The frontend client will usually run on `http://localhost:5173`.

---

## Pushing to a Git Repository

If you are setting this up as a new Git repository and want to push it to a remote platform like GitHub, GitLab, or Bitbucket, follow these steps:

**1. Initialize the local directory as a Git repository (if not already initialized)**
```bash
git init
```

**2. Add all files to the staging area**
*(Ensure you have a `.gitignore` file that ignores `node_modules/`, `.env`, and other temporary files before doing this)*
```bash
git add .
```

**3. Commit your changes**
```bash
git commit -m "Initial commit - E-Book Store Prototype setup"
```

**4. Set the main branch name**
```bash
git branch -M main
```

**5. Add your remote repository URL**
Replace `<YOUR_REPOSITORY_URL>` with your actual repository URL (e.g., `https://github.com/username/ebook-store-prototype.git`).
```bash
git remote add origin <YOUR_REPOSITORY_URL>
```

**6. Push your code to the remote repository**
```bash
git push -u origin main
```

After this initial push, for future updates, you only need to run:
```bash
git add .
git commit -m "Your commit message"
git push
```
