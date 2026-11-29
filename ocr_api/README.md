# VeriDoc OCR API for AutoDoc

This service is based on [kylacanlale26/VeriDoc-OCR](https://github.com/kylacanlale26/VeriDoc-OCR). It provides the VeriDoc OCR workbench and an Express API for PDF and image extraction, signature detection, and rule-based AI verification. Laravel submits asynchronous jobs, polls their status, and receives a completion callback.

## Local setup

1. Copy `.env.example` to `.env` if this directory does not already have a `.env` file.
2. Set `GEMINI_API_KEY` and `OCR_API_TOKEN`. Use the same token in `autodoc_web/.env` as `OCR_API_TOKEN`.
3. Set `LARAVEL_CALLBACK_URL` to Laravel's `/api/document-analysis/callback` endpoint. Use `http://127.0.0.1:8000/api/document-analysis/callback` for local development.
4. Use Node.js 22.13+ (Node 24 LTS is recommended), run `npm install`, then `npm start`.
5. Visit `http://127.0.0.1:3000` for the VeriDoc workbench and `http://127.0.0.1:3000/api/v1/health` to check service availability.

The OCR routes under `/api/v1/ocr/*` require `Authorization: Bearer <OCR_API_TOKEN>`. The health endpoint is public. The workbench asks for the shared token in its sidebar and retains it for the current browser session.

## AutoDoc API contract

- `POST /api/v1/ocr/jobs` accepts multipart form data with `file`, `mode`, `language`, `includeSignatures`, `customFields`, `verificationRules`, and `clientReference`. It returns a `jobId` immediately.
- `GET /api/v1/ocr/jobs/:jobId` returns `processing`, `completed` with `result`, or `failed` with an error.
- `POST /api/v1/ocr/process` also supports synchronous processing for direct API callers.
- On completion, the service posts `clientReference`, `jobId`, and the result or error to `LARAVEL_CALLBACK_URL` using the shared bearer token. Production callback URLs must use HTTPS; local HTTP is allowed only for loopback addresses.
- The result preserves the fields Laravel reads: `verification.overallStatus`, `verification.verdictSummary`, `verification.anomalyFlags`, and `extraction.rawText`.

Jobs and the sample ledger are held in memory and are lost on service restart. Laravel stores completed analyses in its database. Run one OCR API instance per job set unless persistent job storage is added.

## Deployment

Deploy this directory as its own Node service. Set the build command to `npm install && npm run build` and the start command to `npm start`. Configure `NODE_ENV=production`, `HOST=0.0.0.0`, `PORT` (from the host), `GEMINI_API_KEY`, `OCR_API_TOKEN`, and `LARAVEL_CALLBACK_URL` as platform environment variables. Set Laravel's `OCR_API_URL` to `https://<ocr-service-host>/api/v1/ocr/process` and give Laravel the same `OCR_API_TOKEN`. Deploy Laravel with a public HTTPS URL so the OCR service can call its callback route.
