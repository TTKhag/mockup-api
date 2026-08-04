# Healthcare Integration Documentation Portal

**Enterprise-style Documentation Portal & Dashboard** for HIS (Hospital Information System) integration with satellite systems:

- **LIS** — Laboratory Information System  
- **Blood Bank (NHM / Tủ máu)**  
- **RIS / PACS** — Radiology / Imaging  

This is a **frontend-only** portfolio project that demonstrates the real work of a **Business Analyst / API Integration Engineer** based on official integration documents (HIS-LIS Ver 2.3, HIS-NHM V1.2, HIS-RIS/PACS Ver 2.0).

## Features

- Dashboard with integration status overview  
- Project cards (HIS↔LIS, HIS↔Blood Bank, HIS↔RIS/PACS)  
- Swagger-style API documentation (all endpoints extracted from docs)  
- HL7 Message viewer (OMI^O23, OML^O21, ORU^R01, ACK^O23, ADT^A08) with segments & fields  
- Data Mapping tables (Patient, Service, Result, Status, Imaging, Blood Product)  
- Business Workflows & Sequence diagrams  
- Postman-like Request/Response simulator  
- API Monitoring mock dashboard  
- Error Center (documented error codes)  
- Change Log (version history from documents)  
- Work Performed (BA / Integration Engineer activities)

## Tech Stack

- HTML5 / CSS3 / Vanilla JavaScript  
- Bootstrap 5  
- Font Awesome 6  
- highlight.js (syntax highlighting)  
- Dark theme + Glassmorphism  
- Responsive (mobile-friendly sidebar)

## Deploy on GitHub Pages

1. Create a new repository (e.g. `healthcare-integration-portal`).
2. Upload the contents of this folder to the root of the repository.
3. Go to **Settings → Pages**.
4. Source: Deploy from branch `main` / root.
5. Your site will be live at `https://<username>.github.io/healthcare-integration-portal/`.

## Important Notes

- **No backend** — all data is static and extracted from the provided integration PDFs.
- **No invented APIs** — every endpoint, HL7 message, business rule and mapping comes from the source documents.
- Demo responses in the Request/Response simulator are illustrative only.

## Documents Source

- Tài liệu tích hợp API HIS – LIS_Ver 2.3  
- Tài liệu kết nối HIS – NHM (Ngân hàng máu) V1.2  
- Tài liệu tích hợp HIS – RIS – PACS Version 2.0  

---

*Portfolio project — Business Analyst / API Integration Engineer*
