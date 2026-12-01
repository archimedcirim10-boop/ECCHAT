# ECCHAT Antifraud System

A French-language demo for Catholic schools in the Democratic Republic of the Congo. It shows how schools can manage student records, verify bulletins across schools, and publish results with Inspection or PROVED oversight.

## Deploy on a static host

Connect this GitHub repository to your hosting provider. Select the `main` branch, use no framework preset, leave the build command blank, and set the publish directory to `dist`. The entry page is `dist/index.html`. The app requires no server, environment variables, or package installation. Browser OCR loads Tesseract and its language data over the internet.

To preview locally, run `python3 -m http.server 8000 --directory dist`, then open http://localhost:8000.

## Demo walkthrough

1. Open **Bulletin contesté** on the dashboard. Compare the declared decision with the official record, then report the discrepancy.
2. Use **Importer un palmarès** to extract text from the sample scan, and review it before importing.
3. Load the sample attachment in **Bulletins**, save it, and submit the result in **Proclamation**.
4. Switch to **Inspection / PROVED**, publish the result, and copy the consultation code. Switch to **Élève / Parent** to check the result using the student ID and code.

This demo uses fictional data, simulated roles, and browser-local storage. Use fictional documents when presenting or testing it.
