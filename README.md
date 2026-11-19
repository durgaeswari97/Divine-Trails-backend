Divine Trails – Backend API

REST API for Divine Trails, a multilingual (Tamil, English, Hindi) web and mobile platform for devotional tourism and hospitality services in Coimbatore. It stores temple data, visitor requests and feedback in MongoDB, protects the admin area with JWT and role-based access, and notifies visitors by SMS and email when their request is answered.

Live API health check: https://divine-trails-backend.onrender.com/api/health
Live app: https://divine-trails-frontend.onrender.com
Frontend repository: FRONTEND_REPO_URL
Features
Temple data API – list temples, fetch one temple, and update facilities, contact details, pooja schedule, service fees, events and nearby hospitality (admin only).
Role-based admin access – JWT login with two roles: superAdmin (all temples) and templeAdmin (only the temple assigned to them). Access is enforced on the server, not only in the UI.
Visitor requests – visitors can suggest a facility, report a problem or send a general request, with up to 5 photos (max 5 MB each) uploaded through Multer.
Accept / deny with notifications – when an admin answers a request, the visitor gets an SMS (Fast2SMS) and an email (Resend) in the language they used on the site (Tamil, English or Hindi). Notifications run in the background, so a failed SMS or email never blocks saving the status.
Visitor feedback – stores temple, rating, message and optional visitor details (name, age, place, 10-digit mobile, language). Admins can read feedback through a protected endpoint.
Festival data – list festivals, get the next date of a festival, and add festivals or dates (admin only).
Password hashing with bcrypt, CORS restricted to configured frontend origins, and a /api/health endpoint for deployment checks.
Tech stack
Area	Technology
Runtime / framework	Node.js, Express
Database	MongoDB with Mongoose
Auth	JSON Web Tokens (jsonwebtoken), bcryptjs
File upload	Multer
Email	Resend (REST API)
SMS	Fast2SMS
Config	dotenv, CORS
Hosting	Render (backend), MongoDB Atlas
Project structure
server/
├── config/          # MongoDB connection
├── controllers/     # Request handlers (auth, temples, festivals, requests, feedback)
├── middleware/      # JWT auth, admin and per-temple access checks
├── models/          # Mongoose models: Temple, Festival, Feedback, Request, Admin
├── routes/          # Express routers
├── seed/            # Seed scripts (temples, festivals, first admin)
├── utils/           # Email, SMS and notification message templates
├── .env.example     # Environment variable names (no real values)
└── server.js        # App entry point
API endpoints

Base path: /api

Method	Endpoint	Access	Description
GET	/health	Public	Service status
POST	/auth/login	Public	Admin login, returns a JWT
GET	/temples	Public	List all temples
GET	/temples/:id	Public	Get one temple
PATCH	/temples/:id/facilities	Admin	Update facilities
PATCH	/temples/:id/contact	Admin	Update contact details
PATCH	/temples/:id/pooja	Admin	Update pooja schedule
PATCH	/temples/:id/service-fees	Admin	Update service fees
PATCH	/temples/:id/events	Admin	Update events
PATCH	/temples/:id/hospitality	Admin	Update nearby hospitality
GET	/festivals	Public	List festivals
GET	/festivals/next/:name	Public	Next date of a festival
POST	/festivals	Admin	Create a festival
PATCH	/festivals/:name/dates	Admin	Add festival dates
POST	/requests	Public	Submit a visitor request (multipart, field photos, max 5)
GET	/requests/:templeId	Admin of that temple	List requests for a temple
PATCH	/requests/:templeId/:requestId/status	Admin of that temple	Accept or deny a request (sends SMS and email)
DELETE	/requests/:templeId/:requestId	Admin of that temple	Delete a request
POST	/feedback	Public	Submit visitor feedback
GET	/feedback	Admin	List feedback

Protected endpoints expect the header Authorization: Bearer <token>.

Getting started
Prerequisites
Node.js 18 or later
A MongoDB database (MongoDB Atlas free tier works)
Setup
bash
git clone <this-repository-url>
cd server
npm install
cp .env.example .env     # on Windows: copy .env.example .env

Open .env and fill in your own values (see below), then load the data (next section) and start the server:

bash
npm run dev              # development with auto-restart (nodemon)
# or
npm start                # production

The API runs on http://localhost:5000 by default. Check http://localhost:5000/api/health.

Load the initial data (seed)

The seed script does not contain its own copy of the data. It reads the temple and festival data directly from the frontend project's temples.js and festivalDates.js, so the two projects must sit side by side like this:

project-folder/
├── Frontend/
│   └── my-app/
│       └── src/
│           ├── temples.js
│           └── festivalDates.js
└── server/              ← this repository

If your folders are named differently, edit TEMPLES_PATH and FESTIVALS_PATH at the top of seed/seedData.js. Then run:

bash
npm run seed

This loads all temples and festivals into MongoDB and creates the first admin account from SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (the password is stored hashed).

Warning: npm run seed first deletes all existing temples and festivals in the database and then reloads them from the frontend files. Run it only on a new or empty database. On a live database it overwrites changes made in the admin dashboard. To refresh festival dates only, use npm run update-festivals.

Environment variables

Create a .env file in the server folder. Never commit it.

Variable	Purpose
MONGO_URI / MONGODB_URI	MongoDB connection string (use the same value for both names)
PORT	Port the server listens on (default 5000)
JWT_SECRET	Long random string used to sign admin tokens
JWT_EXPIRES_IN	Token lifetime, for example 7d
CLIENT_ORIGIN	Comma-separated frontend origins allowed by CORS, for example https://localhost:5173
SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD	First admin account created by npm run seed
RESEND_API_KEY, EMAIL_FROM	Email notifications through Resend
FAST2SMS_API_KEY	SMS notifications through Fast2SMS
Scripts
Command	What it does
npm run dev	Start with nodemon (auto-restart on changes)
npm start	Start with Node (used on Render)
npm run seed	Reset and seed temples, festivals and the first admin (deletes existing temples and festivals)
npm run update-festivals	Refresh festival dates
Deployment

Deployed as a Render Web Service with Build Command npm install and Start Command npm start. Environment variables are set in the Render dashboard, and the database is hosted on MongoDB Atlas. Uploaded request photos are stored on the server's local disk, which is temporary on Render's free tier.

Author

Durga Eswari R – MCA, Bharathiar University, Coimbatore
LinkedIn: https://linkedin.com/in/durga-eswari-r
Project guide: Dr. S. Palanisamy, MCA., Ph.D.