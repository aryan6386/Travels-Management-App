# 🛫 Travels Management App  

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) web application to manage **agents, bookings, and financial transactions** for a travel agency.  

## ✨ Features  
- 👨‍💼 Agent Management – Add, edit, and view agents with contact & address details.  
- 💰 Transaction Management – Track credits & debits with running balance.  
- 🎟 Booking System – Bookings automatically create linked debit transactions.  
- 🔍 Advanced Filters – Search by date range, amount, and keywords.  
- 📄 PDF Export – Download transaction ledger reports for any date range.  
- 🗑 Bulk Delete & Edit – Manage multiple transactions in one go.  
- 🌙 Dark Mode UI – Responsive design using React + TailwindCSS.  
- 🔒 Authentication – Secure admin login with JWT.  

---

## 🛠 Tech Stack  
- **Frontend:** React.js, TailwindCSS, Axios  
- **Backend:** Node.js, Express.js  
- **Database:** MongoDB  
- **Auth:** JWT  
- **PDF Reports:** jsPDF + jsPDF-autotable  

---

## 🚀 Getting Started  

### 1. Clone the repo  
```bash
git clone https://github.com/aryan6386/Travels-Management-App.git
cd Travels-Management-App
2. Install dependencies
# Backend
cd server
npm install

# Frontend
cd client
npm install

3. Setup environment variables

Create a .env file in the server folder:

MONGO_URI=your_mongo_connection_string
JWT_SECRET=your_secret_key
PORT=5000

4. Run the app
# Run backend
cd server
npm run dev

# Run frontend
cd client
npm start

📦 Folder Structure
Travels-Management-App/
│── client/          # React frontend
│── server/          # Node.js backend
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   └── middleware/
└── README.md
