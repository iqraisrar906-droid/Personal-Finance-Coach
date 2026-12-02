# Personal Finance Coach 💰

A Personal Finance Coach Web Application that helps users manage their personal finances.

## Features

- User Registration and Login
- Personal Finance Dashboard
- Income and Expense Tracking
- Monthly Budget Management
- Budget Alerts
- Savings Goals Tracking
- Expense Categorization
- AI-Powered Financial Coach
- Edit and Delete Budgets

## Technologies Used

**Frontend:**
- React.js
- Vite
- JavaScript
- CSS

**Backend:**
- Python
- FastAPI
- SQLAlchemy
- SQLite

**AI Integration:**
- Google Gemini API

## Installation

### Backend

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file in the project root and add your Gemini API key:

```env
GEMINI_API_KEY=your_api_key_here
```

Run backend:

```bash
uvicorn backend.main:app --reload
```

### Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open: http://localhost:5173/

## API Documentation

http://127.0.0.1:8000/docs

## Database

SQLite is used for local data storage.

## Author

Personal Finance Coach Project

**Built with React, FastAPI, Python, and Google Gemini AI.**