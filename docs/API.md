# API Documentation

Base URL: `http://localhost:3000/api`

All protected endpoints need the header:

```
Authorization: Bearer <token>
```

The token comes from register/login.

## Auth

### Register

`POST /auth/register`

```json
{
  "name": "Rahul",
  "email": "rahul@gmail.com",
  "password": "123456",
  "role": "PATIENT"
}
```

For a doctor add `specialization`:

```json
{
  "name": "Dr. Mehta",
  "email": "mehta@gmail.com",
  "password": "123456",
  "role": "DOCTOR",
  "specialization": "Cardiology"
}
```

Response: `201` with the user and token.

### Login

`POST /auth/login`

```json
{
  "email": "rahul@gmail.com",
  "password": "123456"
}
```

Response: `200` with the token.

## Doctors

### Search doctors

`GET /doctors?specialization=Cardiology`

Auth: patient or doctor. `specialization` is optional; without it all doctors are returned.

Response:

```json
{
  "doctors": [
    { "id": 2, "name": "Dr. Mehta", "email": "mehta@gmail.com", "specialization": "Cardiology" }
  ]
}
```

### View a patient profile

`GET /doctors/patients/:patientId`

Auth: doctor. Works only if the doctor has an ACCEPTED or COMPLETED appointment with that patient, otherwise `403`.

## Patient profile

### Get my profile

`GET /patients/me/profile`

Auth: patient.

### Update my profile

`PUT /patients/me/profile`

```json
{
  "dob": "1995-04-12",
  "blood_group": "B+",
  "allergies": "Dust, Penicillin"
}
```

Auth: patient. Any of the three fields can be sent alone.

## Appointments

### Request an appointment

`POST /appointments`

Auth: patient.

```json
{
  "doctor_id": 2,
  "appointment_date": "2024-08-20 10:30:00",
  "reason": "Chest pain since two days"
}
```

Creates a REQUESTED appointment and emails the doctor.

### List my appointments

`GET /appointments`

Auth: patient or doctor. Patients see their own appointments, doctors see appointments assigned to them.

### Update appointment status

`PATCH /appointments/:id/status`

Auth: doctor, only the assigned doctor.

```json
{ "status": "ACCEPTED" }
```

Allowed changes: REQUESTED to ACCEPTED or REJECTED, ACCEPTED to COMPLETED. COMPLETED is refused if the doctor has not added a note for the appointment. ACCEPTED/REJECTED changes email the patient. Patients cannot change statuses.

## Medical reports

### Upload a report

`POST /reports`

Auth: patient. Multipart form data with fields `title` (required) and `report` (the file).

Example:

```
curl -X POST http://localhost:3000/api/reports \
  -H "Authorization: Bearer <token>" \
  -F "title=X-Ray report" \
  -F "report=@report.pdf"
```

Only PDF, JPG/JPEG and PNG files up to 5 MB are accepted.

### List reports

`GET /reports` for the logged-in patient.

`GET /reports/patients/:patientId` for a doctor who has an ACCEPTED or COMPLETED appointment with that patient.

### Download a report

`GET /reports/:id/download`

Auth: the patient who owns it, or an authorized doctor.

### Delete a report

`DELETE /reports/:id`

Auth: the patient who owns it. Deletes the database row and the stored file.

## Doctor notes

### Add a note

`POST /notes`

Auth: doctor, only the assigned doctor of the appointment.

```json
{
  "appointment_id": 5,
  "note": "Advised ECG and review after one week."
}
```

### Read notes of an appointment

`GET /notes/appointments/:appointmentId`

Auth: the patient of the appointment or its assigned doctor.

### Edit a note

`PUT /notes/:id`

```json
{ "note": "Updated advice." }
```

Auth: only the doctor who wrote the note. Patients cannot edit or delete notes.

### Delete a note

`DELETE /notes/:id`

Auth: only the doctor who wrote the note.
