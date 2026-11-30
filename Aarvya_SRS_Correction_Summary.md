# Aarvya SRS Report: Comprehensive Audit & Correction Summary

**Project Name:** Aarvya  
**Project Title:** AI-Powered Dynamic Mental Health Monitoring and Distress Prediction System for Victims of Atrocities  
**Course Code & Name:** INT253 — Web Development in Python using Django  
**Student Name:** Parasa Balu Lakshman Pavan (Reg No: 12309412 | Roll No: 50)  
**Evaluator:** Parveen Kaur (UID: 29480)  
**Academic Assessment:** Continuous Assessment 3 (CA3) — Spring 2025  
**Document Generated:** `Aarvya_Final_SRS_Report_NonCommercial.docx` (and `Aarvya_SRS_Report.docx`)  

---

## 1. Complete Removal of Revenue-Generated & Commercial Client Sections

Per your instructions, because **Aarvya is strictly an independent academic, non-commercial semester project** (and not a freelanced, corporate-sponsored, or revenue-generating contract):

1. **Sections 7 through 11 Completely Removed:**
   - **Section 7 (Client Approval Proof)** — Removed.
   - **Section 8 (Client Location Proof)** — Removed.
   - **Section 9 (Transaction ID Proof)** — Removed.
   - **Section 10 (Email Acknowledgement)** — Removed.
   - **Section 11 (GST No.)** — Removed.
2. **Table of Contents Updated:**
   - Removed all five corresponding entries from the Table of Contents table.
   - The document now transitions smoothly and logically from **Section 6: Deployed Link** directly into **A. Appendices (A.1 REST API Specification & A.2 Database Data Dictionary)**.
3. **Introduction Overview Updated:**
   - Removed references stating that the report contains client/revenue proof sections.
4. **All References to Revenue & Commercial Freelancing Eliminated:**
   - The entire document now reads as an authentic, high-scoring university software engineering project with zero commercial baggage or inapplicable business jargon.

---

## 2. Full Summary of Project Finalization

| Finalization Area | Codebase & Document Action Taken | Status |
| :--- | :--- | :---: |
| **Official Name** | Strict enforcement of **Aarvya** across all headings, titles, footers, and text (zero instances of *Sahaaya*, *MindGuard*, or *Aarvya AI*). |  **100% Clean** |
| **Official Title** | **AI-Powered Dynamic Mental Health Monitoring and Distress Prediction System for Victims of Atrocities**. |  **Standardized** |
| **Database Architecture** | Codebase-verified as **Django Relational ORM backed by SQLite 3 (`db.sqlite3`)** with native `JSONField` support (`symptoms`). Documented evaluation of MongoDB NoSQL architecture. |  **Accurate** |
| **Visual DFD Diagrams** | All three diagrams generated at 300 DPI and visually embedded:<br>• **Figure 6:** DFD Level 0 Context Diagram (`dfd_level_0.png`)<br>• **Figure 7:** DFD Level 1 System Decomposition (`dfd_level_1.png`)<br>• **Figure 8:** DFD Level 2 Distress Scoring & Alert Pipeline (`dfd_level_2.png`) with the 8-step pipeline. |  **All 3 Embedded** |
| **Scoring Thresholds** | Clear threshold rules:<br>• **Moderate:** $<60$<br>• **High:** $60\text{--}79$<br>• **Critical:** $80\text{--}100$<br>• **Early Human-Review Trigger:** $\ge 65$ (explainable alert dispatched to counsellors). |  **Consistent** |
| **Authentication Flow** | Accurately describes Django `AbstractUser` PBKDF2 hashing, session token string (`django-session-{id}-{username}`), and frontend route guarding vs. backend permissions. |  **Code-Verified** |
| **Non-Functional Metrics**| Clearly delineates **Design Targets and Architectural Expectations** (e.g. target API response $\le 300\text{ ms}$) from empirical load benchmarks. |  **Ethical & Rigorous** |
| **UI Screenshots** | Preserved all 8 genuine web application screenshots across Figures 1 through 5 (Landing Page, 4-step Onboarding Wizard, Victim Portal, Counsellor Triage, Admin Dashboard). |  **All 8 Preserved** |
| **Commercial Sections** | Sections 7 to 11 (Client Approval, Location, Transaction ID, Email Ack, GST No.) completely eliminated. |  **Removed** |
| **Appendices** | Appendix A.1 (14 REST API Endpoints) and Appendix A.2 (7 Database Models matching `core/models.py`). |  **Complete** |

---

## 3. Deliverable Files in Your Directory

1. **📄 `Aarvya_Final_SRS_Report_NonCommercial.docx`**  
   The fully reviewed, non-commercial, IEEE 830-compliant Word document with all 12 images (Logo, 8 UI Screenshots, 3 DFD Diagrams), zero commercial client proof sections, zero NHAA references, and clean Table of Contents.
2. **📄 `Aarvya_SRS_Report.docx`**  
   Synchronized copy in the workspace root.
3. **📝 `Aarvya_SRS_Report.md`**  
   Synchronized Markdown report.
4. *(Note: As soon as you close Microsoft Word which currently has `Aarvya_Final_SRS_Report.docx` open, you can overwrite or replace it with `Aarvya_Final_SRS_Report_NonCommercial.docx`).*
