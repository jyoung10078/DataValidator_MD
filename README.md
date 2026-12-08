# DataValidator MD

A tool for validating incoming medical and claims data files — the kind that gets handed off from a vendor or third party to an insurance company. The idea is to catch data quality issues early, before they cause problems downstream.

## What it does

You upload a CSV or TXT file, and the app parses it, runs a set of validation rules across every row, and gives you back a report of everything it found. Issues are tagged with the row number, column name, the rule that fired, and a severity level (error, warning, or info).
 
Right now it checks two things:

- **Required fields** — flags any cell that came through empty or blank
- **Date formatting** — looks at any column with a name like `dob`, `date`, `dos`, `admit`, or `discharge` and verifies the value is in either `YYYY-MM-DD` or `MM/DD/YYYY` format

The validation engine is designed to grow. Adding a new rule is just dropping a file in `src/lib/rules/` and exporting it from the barrel — nothing else needs to change.

## Stack

- **Next.js 16** (App Router) with TypeScript
- **Tailwind CSS** for styling
- **Jest + ts-jest** for tests

## Project structure

```
data-validator/
├── src/
│   ├── app/
│   │   ├── page.tsx                   # Upload UI (drag-and-drop or file picker)
│   │   └── api/validate/route.ts      # POST endpoint that accepts multipart file uploads
│   ├── lib/
│   │   ├── types.ts                   # Shared types
│   │   ├── parser.ts                  # Turns raw file content into structured records
│   │   ├── validator.ts               # Runs the rule set against a parsed file
│   │   └── rules/
│   │       ├── index.ts
│   │       ├── requiredFields.ts
│   │       └── dateFormat.ts
│   └── __tests__/
│       ├── parser.test.ts
│       └── validator.test.ts
```

## Getting started

```bash
cd data-validator
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000). Drop a CSV or TXT file onto the page and the results show up inline.

The API endpoint is also available directly at `POST /api/validate` if you want to call it without the UI. Send files as `multipart/form-data` under the key `files`. It accepts multiple files in one request and returns a JSON array with one result per file.

## Running tests

```bash
npm test
```

18 tests covering the parser (CSV, pipe-delimited TXT, edge cases) and the validator (required fields, date format, summary counts).

## File format support

Both CSV and TXT are accepted. TXT files are expected to be pipe-delimited (`|`), with a tab-delimited fallback. If a TXT file is actually comma-separated, that works too.

The first row is always treated as the header.

## Where this is headed

The current rules are intentionally generic since we don't have a fixed schema yet. As the expected data format becomes clearer, the plan is to:

- Scope required-field checks to specific known columns
- Add rules for things like valid member IDs, NPI numbers, plan codes, and claim amounts
- Support schema configuration per file type or vendor
- Add a summary export (CSV or PDF) of the validation report
