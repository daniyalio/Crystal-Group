# Crystal Check-ins — Technical Document

## Overview

Crystal Check-ins is a React/Vite prototype for monthly employee performance check-ins. It supports two hardcoded roles: managers score team members, and employees view their personal review history.

## Core workflows

- Manager login opens the monthly check-in dashboard.
- Managers select an employee and score Output Quality, Attendance, and Teamwork from 1–5.
- Managers write feedback and can use the Feedback Coach to improve the draft before saving.
- Employees log in to a personal timeline showing monthly scores, averages, and manager comments.
- The manager can add prototype employees to the team roster; all demo employees have simple hardcoded credentials.

## Technology

- React with Vite
- Supabase Postgres for review persistence
- Gemini API for AI-assisted feedback editing
- Lucide React for interface icons
- CSS for responsive dashboard styling

## Data model

The `public.reviews` table stores one row per employee per month:

`employee_id`, `employee_name`, `review_month`, `output_quality`, `attendance`, `teamwork`, `comment`, and `created_at`.

`employee_id` plus `review_month` has a unique constraint, preventing duplicate monthly reviews. Score columns have database checks restricting values to 1–5. `supabase.sql` creates the table, enables RLS, grants the prototype roles access, and adds read/insert/update policies.

## AI implementation

The Feedback Coach sends the selected employee, three scores, and the manager’s draft to Gemini 1.5 Flash. It returns concise, warmer feedback with a specific next step. The manager must explicitly choose “Use this” before replacing the draft, keeping the manager in control.

## Local setup

1. Run `supabase.sql` in the Supabase SQL Editor.
2. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_GEMINI_API_KEY`.
3. Run `npm install` and `npm run dev`.
4. For production, configure the same variables in the hosting provider and redeploy.

## Prototype limitations

Login is intentionally hardcoded, as allowed by the assignment. Supabase policies are permissive for demo evaluation and should be replaced with authenticated, role-aware RLS before using real employee data.
