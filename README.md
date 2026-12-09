SpendWise – Personal Expense Tracker
SpendWise is a full-stack personal expense tracking application built to help users record daily expenses, monitor monthly budgets, understand spending patterns, and manage savings goals.
Features
Authentication
- User registration and login.
- Password hashing with bcrypt.
- JWT-based authentication.
- Protected dashboard and API routes.
- User-specific expense, budget, and savings-goal data.
Expense Management
- Add expenses with title, amount, category, and date.
- Edit and delete existing expenses.
- Search expenses by title.
- Filter expenses by category.
- View expense transactions.
Budget Tracking
- Set and update a monthly budget.
- View monthly spending and remaining budget.
- View budget progress.
- Receive budget alert messages.
- View a calculated daily safe-to-spend allowance.
Dashboard and Financial Insights
- Summary cards for monthly spending, budget, remaining budget, today's expenses, categories, transaction count, and lifetime total.
- Expense breakdown using pie and bar charts.
- Financial health overview.
- Smart spending insights.
- Spending streak indicator.
Savings Goals
- Create, edit, and delete savings goals.
- Set target and saved amounts.
- Add contributions to a goal.
- View progress and completion status.
User Interface
- Responsive dashboard layout.
- Dark and light theme toggle.
- Toast notifications for application actions.
- Loading splash screen.
Screenshots
Add your screenshots to docs/screenshots/ and use the same filenames shown below.
Login

Sign Up

Dashboard Overview

Budget Tracking

Expense Management

Spending Charts

Savings Goals

Financial Insights

Tech Stack
Frontend
- React
- React Router
- Axios
- Chart.js and react-chartjs-2
- React Icons
- React Toastify
Backend
- Node.js
- Express
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt
Project Structure
Expense-Tracker/
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── utils/
│       ├── App.jsx
│       ├── Dashboard.js
│       ├── Login.jsx
│       ├── Signup.jsx
│       └── api.js
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── app.js
├── docs/
│   └── screenshots/
└── README.md
Run Locally
Prerequisites
- Node.js and npm
- MongoDB connection string (MongoDB Atlas or local MongoDB)
1. Clone the repository
git clone https://github.com/ashwithasankar/Expense-Tracker.git
cd Expense-Tracker
2. Configure the backend
cd server
npm install
Create a .env file inside the server/ directory:
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
Do not commit your real .env file or credentials to GitHub.

Start the backend:
node app.js
The API runs on http://localhost:5000 by default.
3. Configure the frontend
Open a second terminal:
cd client
npm install
Create a .env file inside client/:
REACT_APP_API_URL=http://localhost:5000
Start the React development server:
npm start
The frontend runs on http://localhost:3000 by default.
Authentication and Security
- Passwords are hashed before being stored.
- Login returns a signed JWT.
- The frontend stores the token and sends it in the Authorization: Bearer <token> header.
- Protected backend routes verify the token before returning or changing user data.
- Expense and savings-goal ownership is checked on the backend.
- The backend requires MONGODB_URI and JWT_SECRET to start.
Authentication Test Checklist
Run these checks against your running application before marking them as passed.
Test case	Expected result	Status
Register with valid details	Account is created	Not yet verified here
Register with an existing email	Request is rejected with an appropriate error	Not yet verified here
Login with valid credentials	JWT is returned and dashboard opens	Not yet verified here
Login with incorrect credentials	Login is rejected	Not yet verified here
Open dashboard without a token	User is redirected to login	Not yet verified here
Call a protected API without a token	API returns an unauthorized response	Not yet verified here
Access another user's expense or savings goal	API rejects the operation	Not yet verified here
Logout	Token and user data are cleared from browser storage	Not yet verified here


Update the status only after manually testing each case. Do not publish test results that have not been performed.
Deployment
The repository code uses REACT_APP_API_URL for the frontend API base URL. For a deployed frontend, set this environment variable to the deployed backend's base URL (without adding an extra /api path, because the current client calls routes such as /login and /expenses directly).

Add your verified live frontend and backend URLs here after deployment:
- Frontend: Add verified deployment URL
- Backend: Add verified API URL
Author
Ashwitha Sankar
- GitHub: ashwithasankar
- Project Repository: Expense-Tracker
- LinkedIn: Ashwitha Sankar
