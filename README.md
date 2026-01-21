# Loan Product Journey Platform

This is a lightweight, client-side dashboard for a loan product journey
platform. It includes:

- Role switcher in the left navigation.
- API management (add, edit, enable/disable).
- Journey builder with drag-and-drop components.
- Product page builder tied to journeys.
- RM onboarding with bulk CSV import.

## Run locally

Open `index.html` in a browser. Data is stored in `localStorage`, so refreshes
will preserve the latest edits in the same browser.

## CSV format for RM onboarding

Use a header row with the following columns (case-insensitive):

```
Employee ID,Name,Email,Mobile,Department
```

Only rows with Employee ID, Name, Email, and Mobile are imported.