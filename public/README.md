# EventPass Frontend (Sprint 1)

Static frontend for EventPass: HTML5, CSS3 and vanilla JavaScript. No frameworks, no external libraries or CDNs.

## Files
- `index.html` – event page, agenda, registration form, confirmation
- `style.css` – responsive styles (375px to 1280px)
- `script.js` – API calls, validation, sessionStorage confirmation

## Run
Express (backend) serves this folder at http://localhost:3000. Use relative API paths.

## API used
- `GET /api/event` – event name, date, venue, agenda, sample notice
- `POST /api/registrations` – JSON `{name,email,phone,company}`; 201 returns `registrationId`; 400 field errors; 409 `DUPLICATE_EMAIL`

## Behaviour
- Phone: spaces, dashes and brackets stripped, then 10-15 digits with optional leading `+`.
- Submit button disabled while a request is in flight.
- The registration ID is only ever the one returned by the backend. No success is simulated if the backend is down.
- Confirmation is stored in `sessionStorage` (`eventpass.confirmation`) and restored on refresh without a new POST.
- Scope: US-01, US-02, US-03 only.
