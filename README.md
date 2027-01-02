# GhTrack

### Track Smart. Grow Better.

A web-based inventory and business management system designed to help small businesses manage their products, stock, sales, expenses and business performance efficiently.

**Live Website:** https://ghtrack-business.netlify.app

---

## 1. Project Overview

GhTrack is a web-based inventory and business management system developed to simplify business operations for small businesses.

Many small businesses struggle with tracking inventory, recording sales, monitoring expenses and calculating profits accurately. GhTrack provides a centralized platform that allows business owners to manage these activities and monitor their business performance.

The system supports multiple businesses, ensuring that each business can manage its own records independently.

## 2. Project Objectives

The main objectives of GhTrack are to:

- Simplify inventory and stock management.
- Enable businesses to record and monitor sales.
- Track business expenses.
- Automatically update stock quantities when sales are recorded.
- Provide low-stock notifications.
- Calculate revenue, cost of goods sold, gross profit and net profit.
- Generate business performance reports.
- Provide secure user authentication and business data separation.

## 3. Key Features

### User Authentication and Business Registration
- Business account registration.
- User login and authentication.
- Password encryption.
- Business profile management.
- Password changes.
- Logout functionality.

### Dashboard
- Overview of business performance.
- Total revenue.
- Gross profit.
- Net profit.
- Total expenses.
- Total products.
- Low-stock product indicators.

### Product Management
- Add new products.
- View product listings.
- Edit product information.
- Delete products.
- Organize products into categories.

### Category Management
- Create product categories.
- View existing categories.
- Edit categories.
- Delete categories.

### Stock Management
- Record opening stock.
- Update stock quantities.
- Track stock movements.
- View stock movement history.
- Monitor low-stock products.

### Sales Management
- Record sales transactions.
- Select products and quantities.
- Calculate sales totals.
- Automatically deduct sold quantities from inventory.
- View sales history.
- Record payment methods.

### Expense Management
- Record business expenses.
- View expense records.
- Edit and delete expenses.

### Reports
- Monitor business revenue.
- Calculate cost of goods sold.
- View gross profit.
- Monitor operating expenses.
- Calculate net profit.
- Review business performance.

### Business Settings
- Update business profile information.
- Manage account information.
- Change account passwords.

## 4. Technologies Used

| Component | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | MySQL-compatible TiDB |
| Database Driver | MySQL2 |
| Authentication | JSON Web Tokens (JWT) |
| Password Hashing | bcryptjs |
| API Communication | REST API |
| Version Control | Git and GitHub |
| Frontend Hosting | Netlify |
| Backend Hosting | Render |
| Cloud Database Hosting | TiDB Cloud |

## 5. System Architecture

GhTrack uses a client-server architecture.

The system consists of three main components:

1. **Frontend:** Built with HTML, CSS and JavaScript. It provides the interface through which users interact with the system.
2. **Backend:** Built with Node.js and Express.js. It handles application logic, authentication, validation and API requests.
3. **Database:** TiDB Cloud stores business information, user accounts, products, categories, sales, expenses and stock movements.

### Application Flow

User → Frontend → REST API → Backend → Database

The backend processes requests and returns responses to the frontend.

## 6. Database Design

GhTrack uses a relational database consisting of eight main tables:

| Table | Purpose |
|---|---|
| businesses | Stores business information |
| users | Stores user account information |
| categories | Stores product categories |
| products | Stores product details and stock quantities |
| sales | Stores sales transactions |
| sale_items | Stores individual products included in sales |
| stock_movements | Records inventory changes |
| expenses | Stores business expenses |

Business records are associated with their respective business accounts to maintain data separation.

## 7. Installation and Setup

To run GhTrack locally, follow these instructions.

### Prerequisites

- Node.js
- npm
- MySQL-compatible database
- Git
- Visual Studio Code (recommended)

### Step 1: Clone the Repository

```bash
git clone https://github.com/cecilia-obeng/GhTrack.git
```

### Step 2: Navigate to the Project Directory

```bash
cd GhTrack
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file in the project root directory.

Configure the following variables:

```env
PORT=5000
DB_HOST=your_database_host
DB_USER=your_database_username
DB_PASSWORD=your_database_password
DB_NAME=ghtrack_db
DB_SSL=false
JWT_SECRET=your_jwt_secret
```

Use the appropriate database connection details for your environment. For the cloud database, configure SSL as required.

**Important:** Never upload your actual `.env` file or database credentials to GitHub.

### Step 5: Configure the Database

Create the database named `ghtrack_db` and import the database structure from the `Database` folder.

### Step 6: Start the Backend Server

For development:

```bash
npm run dev
```

For production:

```bash
npm start
```

The backend runs on the configured port, which defaults to port 5000 locally.

### Step 7: Open the Frontend

Open `Frontend/index.html` using a local development server such as the VS Code Live Server extension.

## 8. Project Structure

```text
GhTrack/
│
├── Backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   └── server.js
│
├── Database/
│   ├── schema.sql
│   └── add_opening_stock_movement.sql
│
├── Frontend/
│   ├── assets/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   ├── index.html
│   ├── register.html
│   ├── dashboard.html
│   ├── products.html
│   ├── categories.html
│   ├── stock.html
│   ├── sales.html
│   ├── expenses.html
│   ├── reports.html
│   └── settings.html
│
├── .gitignore
├── package.json
└── README.md
```

## 9. Deployment

GhTrack is deployed using cloud hosting services.

| Component | Hosting Platform |
|---|---|
| Frontend | Netlify |
| Backend | Render |
| Database | TiDB Cloud |
| Source Code | GitHub |

**Live Application:** https://ghtrack-business.netlify.app

**GitHub Repository:** https://github.com/cecilia-obeng/GhTrack

## 10. Testing

The system has undergone functional testing, including:

- Business registration and authentication.
- Product creation and management.
- Category management.
- Stock updates and stock movement history.
- Sales recording and automatic stock deduction.
- Expense recording.
- Dashboard calculations.
- Reports generation.
- Business data isolation.
- Live deployment and database connectivity.

End-to-end testing confirmed that recording a sale updates inventory quantities and reflects the transaction in the dashboard and reports.

## 11. Limitations and Future Enhancements

Although GhTrack provides essential inventory and business management functionality, the following enhancements may be considered in future versions:

- Business account deactivation and reactivation.
- Advanced sales analytics and graphical reports.
- Exporting reports to PDF and Excel.
- Email notifications for low-stock products.
- Improved staff role and permission management.
- Mobile application development.

## 12. Author

**Cecilia Sarhene Obeng**

BSc Information Technology  
Ghana Communication Technology University (GCTU)

---

*GhTrack – Track Smart. Grow Better.*
