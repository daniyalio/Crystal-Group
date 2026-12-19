# Crystal Check-ins

Crystal Check-ins is an internal monthly performance review tool for Crystal Group.

Managers can score employees from 1–5 across Output Quality, Attendance, and Teamwork, add written feedback, and use the AI Feedback Coach to improve review wording. Employees can log in to view their personal scores and manager feedback in a timeline.

## Tech stack

- React + Vite
- Supabase Postgres
- Gemini API

## Run locally

```bash
npm install
npm run dev
```

Create a `.env` file using `.env.example`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_GEMINI_API_KEY=your-gemini-api-key
```

Run `supabase.sql` in the Supabase SQL Editor before saving reviews.

## Demo login

```text
Manager:  maya@crystal.group / crystal123
Employee: emily@crystal.group / crystal123
```

## Render deployment

Use a Render Static Site with:

```text
Build command: npm install && npm run build
Publish directory: dist
```

Add the three `VITE_*` variables in Render’s Environment settings.
