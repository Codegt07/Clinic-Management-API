# Clinic Management API

Backend API for a clinic where patients manage their health profile, request doctor appointments and upload medical reports. Doctors manage appointment requests and access patient information only after an accepted appointment.

Built with Node.js, Express, MySQL, Multer, JWT and Nodemailer.

**Repository:** [https://github.com/Codegt07/Clinic-Management-API](https://github.com/Codegt07/Clinic-Management-API)

**Live URL:** [https://clinic-management-api-cvh7.onrender.com](https://clinic-management-api-cvh7.onrender.com)

## Clone

```
git clone https://github.com/Codegt07/Clinic-Management-API.git
cd Clinic-Management-API
```

## Features

- Register/login as PATIENT or DOCTOR (doctors give a specialization)
- Search doctors by specialization
- Patients can view/update date of birth, blood group and allergies
- Doctors can see a patient profile only with an ACCEPTED or COMPLETED appointment
- Appointment requests with REQUESTED, ACCEPTED, REJECTED, COMPLETED statuses
- Email notifications (appointment request to doctor, acceptance/rejection to patient). Email failure never rolls back an appointment update
- Medical report upload/list/download/delete (PDF, JPG, PNG, max 5 MB, title required)
- Doctor notes per appointment. Patients can read but not edit/delete them. An appointment can be completed only after the doctor has added notes

## Setup

1. Install Node.js 20+ and MySQL.
2. Install dependencies:

```
npm install
```

3. Create the database and tables:

```
mysql -u root -p < database/schema.sql
```

4. Copy `.env.example` to `.env` and fill in your MySQL credentials and a JWT secret. SMTP values are optional; without them emails are logged to the console instead of being sent.

5. Start the server:

```
npm start
```

The API runs at `http://localhost:3000`. Uploaded files are stored in the `uploads` folder.

## Run with Docker

If Docker is installed, the API and MySQL both start with a single command:

```
docker compose up --build
```

MySQL gets created automatically with the tables from `database/schema.sql`, so no manual setup is needed. The API runs at `http://localhost:3000`.

To stop it, run `docker compose down`. Change `MYSQL_ROOT_PASSWORD`, `DB_PASSWORD` and `JWT_SECRET` in `docker-compose.yml` before using it anywhere public.

## API documentation

See [docs/API.md](docs/API.md).

## Swagger

Open [docs/swagger.yaml](docs/swagger.yaml) in [https://editor.swagger.io](https://editor.swagger.io) to browse all endpoints interactively.

## Postman collection

Import [docs/clinic.postman_collection.json](docs/clinic.postman_collection.json) into Postman. Tokens are saved automatically after Register/Login, so you can run requests in order without manually copying anything.

The collection `baseUrl` is already set to the live server `https://clinic-management-api-cvh7.onrender.com/api` so you can start testing immediately without any setup.

**How to use:**
1. Open Postman
2. Click **Import** and select `docs/clinic.postman_collection.json`
3. Run requests in this order:
   - Auth → Register Patient
   - Auth → Register Doctor
   - Patients → Update My Profile
   - Doctors → Search Doctors
   - Appointments → Request Appointment
   - Appointments → Accept Appointment (Doctor)
   - Notes → Add Note (Doctor)
   - Appointments → Complete Appointment (Doctor)
   - Reports → Upload Report (select a PDF/JPG/PNG file in Body tab)
   - Reports → List, Download, Delete

Tokens are captured automatically after Register/Login — no need to copy them manually.

**To test locally instead of the live server:**
1. Change `baseUrl` in collection variables to `http://localhost:3000/api`
2. Follow the local setup steps above to run the server

## Project structure

```
src/
  app.js               Express app and routes
  server.js            Starts the server
  db.js                MySQL connection pool
  controllers/         Request handlers
  routes/              Route definitions
  middlewares/         JWT auth and role checks
  utils/               Multer upload config and email helper
database/schema.sql    Database schema
docs/API.md           API documentation
uploads/              Uploaded report files
```
