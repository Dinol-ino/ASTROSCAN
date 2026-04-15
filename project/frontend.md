# Frontend Guide for AstroScan

This document explains how a frontend should connect to the AstroScan backend step by step.
It describes the user flow, the API endpoints, and the data the UI should send and receive.

## 1. What the frontend does

The frontend is the user-facing layer for AstroScan. Its job is to:

1. Let the user upload at least 3 image or FITS frames.
2. Send those frames to the backend.
3. Show detection results from the analysis pipeline.
4. Display trajectory and authenticity results when needed.
5. Offer export options for CSV and PDF reports.

## 2. Main user flow

The recommended frontend flow is:

1. User selects 3 or more frames.
2. Frontend sends the files to `POST /upload`.
3. Backend returns a `session_id` and saved file paths.
4. Frontend stores the returned session data for later steps.
5. Frontend sends the saved file paths to `POST /detect`.
6. Frontend displays the detected candidates and confidence values.
7. If the user wants trajectory analysis, frontend sends detection data to `POST /trajectory`.
8. If the user wants an explanation, frontend sends the analysis result to `POST /explain`.
9. For reporting, frontend requests `GET /export/csv` or `GET /export/pdf`.

## 3. Available endpoints

### `GET /health`

Use this endpoint to check whether the backend is running.

Expected response:

```json
{
  "status": "ok",
  "version": "1.0",
  "cnn": "loaded"
}
```

Frontend use:

1. Show a backend status indicator.
2. Disable upload or analysis actions if the backend is unavailable.

### `POST /upload`

Use this endpoint to upload multiple frames.

Frontend rules:

1. Send files as `multipart/form-data`.
2. Upload at least 3 files.
3. Accept file types such as `.fits`, `.fit`, `.tiff`, `.tif`, `.png`, `.jpg`, and `.jpeg`.

Expected success response:

```json
{
  "session_id": "abc12345",
  "file_paths": ["uploads/abc12345/frame_01.fits"],
  "file_count": 3,
  "message": "Upload successful"
}
```

Frontend use:

1. Save the `session_id` for exports.
2. Save the `file_paths` for detection.
3. Show the number of uploaded files.

### `POST /detect`

Use this endpoint to run the main detection pipeline.

Request shape:

```json
{
  "file_paths": ["uploads/abc12345/frame_01.fits", "uploads/abc12345/frame_03.fits", "uploads/abc12345/frame_04.fits"]
}
```

Frontend rules:

1. Send the same file paths returned from upload.
2. Provide at least 3 paths.
3. Keep the order of frames intact.

Expected response:

```json
{
  "file_paths": ["..."],
  "candidates": [
    {
      "mean_x": 123.4,
      "mean_y": 456.7,
      "label": "asteroid",
      "confidence": 0.92
    }
  ],
  "n_candidates": 1
}
```

Frontend use:

1. Render candidate cards or table rows.
2. Highlight the label and confidence score.
3. Allow the user to inspect each candidate.

### `POST /trajectory`

Use this endpoint to analyze motion or trajectory from detection points.

Request shape:

```json
{
  "detections": [
    {
      "t_sec": 1,
      "ra_deg": 12.34,
      "dec_deg": -45.67
    }
  ]
}
```

Frontend rules:

1. Build the `detections` array from user-selected or backend-generated points.
2. Make sure each item includes `t_sec`, `ra_deg`, and `dec_deg`.

Frontend use:

1. Show the trajectory result in a dedicated panel.
2. Present the motion summary clearly.
3. If available, connect the result to the detected candidate being analyzed.

### `POST /explain`

Use this endpoint to get a natural-language explanation of the result.

Request shape:

```json
{
  "result": {
    "any": "analysis payload"
  }
}
```

Frontend use:

1. Send the analysis result or trajectory result.
2. Display the returned explanation in readable text.
3. Use this as a "why this matters" section for users.

### `GET /export/csv`

Use this endpoint to download a CSV report.

Query parameter:

1. `session_id`

Example:

`/export/csv?session_id=abc12345`

Frontend use:

1. Trigger a file download.
2. Name the button clearly, such as "Download CSV".
3. Keep the session id from the upload step.

### `GET /export/pdf`

Use this endpoint to download a PDF report.

Query parameter:

1. `session_id`

Example:

`/export/pdf?session_id=abc12345`

Frontend use:

1. Trigger a PDF download.
2. Offer it beside the CSV export button.
3. Use the same session id used for upload.

## 4. Recommended frontend pages

### Home / Upload Page

This page should contain:

1. A short project title and description.
2. A file picker for multiple uploads.
3. A validation message for minimum file count.
4. An upload button.
5. A status area for backend response messages.

### Results Page

This page should contain:

1. Uploaded file summary.
2. Detection results table or cards.
3. Candidate confidence display.
4. Buttons for trajectory, explanation, and export actions.

### Report / Export Area

This area should contain:

1. CSV download button.
2. PDF download button.
3. Optional session summary.

## 5. Step-by-step build plan for the frontend

1. Create a simple layout with an upload section and a results section.
2. Add a backend health check on page load.
3. Let the user select multiple files.
4. Validate that at least 3 files are chosen.
5. Send the files to `POST /upload`.
6. Store the returned `session_id` and `file_paths`.
7. Call `POST /detect` using the uploaded file paths.
8. Show the returned candidates in a readable format.
9. Add a trajectory workflow for motion analysis.
10. Add an explanation action for user-friendly output.
11. Add CSV and PDF export buttons.
12. Handle errors and loading states for every action.

## 6. Frontend behavior guidelines

1. Show loading states while uploading or analyzing.
2. Display clear error messages when a request fails.
3. Prevent users from running detection before upload is complete.
4. Keep session data in state until export is finished.
5. Avoid hiding backend errors behind generic messages.
6. Keep the UI simple and scientific, not decorative.

## 7. Example interaction sequence

1. User uploads 3 FITS files.
2. Frontend calls `POST /upload`.
3. Backend returns `session_id` and file paths.
4. Frontend calls `POST /detect`.
5. Backend returns candidate detections.
6. User opens a candidate and requests trajectory analysis.
7. Frontend calls `POST /trajectory`.
8. User requests explanation.
9. Frontend calls `POST /explain`.
10. User downloads CSV or PDF using the session id.

## 8. Notes for implementation

1. The backend already enables CORS for all origins.
2. The frontend can be built as a separate app or served independently.
3. The frontend should treat backend responses as the source of truth.
4. If a file path is missing or invalid, the backend will return an error.
5. The frontend should keep the session workflow consistent from upload to export.

## 9. Quick endpoint summary

1. `GET /health` - check service status.
2. `POST /upload` - upload multiple frames.
3. `POST /detect` - run candidate detection.
4. `POST /trajectory` - analyze motion.
5. `POST /explain` - generate a human-readable explanation.
6. `GET /export/csv` - download CSV report.
7. `GET /export/pdf` - download PDF report.
