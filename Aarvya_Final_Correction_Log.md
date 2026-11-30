# AARVYA SRS REPORT — FINAL CONTROLLED CORRECTION LOG

**Project Name:** Aarvya  
**Project Title:** AI-Powered Dynamic Mental Health Monitoring and Distress Prediction System for Victims of Atrocities  
**Course Name & Code:** Web Development in Python using Django & INT253  
**Target Assessment:** Continuous Assessment 3 (CA3)  
**Student Name:** Parasa Balu Lakshman Pavan | **Registration No:** 12309412 | **Roll No:** 50  
**Evaluator:** Parveen Kaur (UID: 29480)  
**Repository:** [https://github.com/Balu-parasa/Aarvya](https://github.com/Balu-parasa/Aarvya)  
**Live Deployment:** [https://aarvya-inky.vercel.app/](https://aarvya-inky.vercel.app/)  
**Output Document:** `Aarvya_Final_SRS_Report_Submission.docx`  
**Date of Execution:** 26 November 2026  

---

## Executive Summary

This log records the strict, controlled audit and correction pass executed on the final Software Requirements Specification (SRS) report for project **Aarvya**. The audit verified the source code repository (`c:\Users\balup\OneDrive\Documents\Desktop\Sahaaya`), inspected all Django backend models and endpoints, verified the React 19 client routing and state models, and implemented **strictly the eight requested corrections** without altering the underlying non-commercial trauma-informed scope, styling, or document structure.

All prohibited naming variations (`Aarvya AI`, `Aarvya (Sahaaya)`, `MindGuard AI`) have been audited and eliminated. The final output is compiled as `Aarvya_Final_SRS_Report_Submission.docx` (~2.5 MB), featuring 8 embedded UI and DFD figures at 300 DPI vector clarity, professional academic formatting, and complete IEEE 830 section compliance.

---

## Detailed Audit of the 8 Requested Corrections

| # | Requested Correction Area | Status | Changes Implemented & Technical Verification |
|---|---|---|---|
| **1** | **Table of Contents & Page References** | **COMPLETED** | • Removed erroneous legacy references pointing to pages 26–27.<br>• Recalculated and realigned all 25 section headings and appendices against the actual 21-page non-commercial document layout.<br>• Formatted Section 4 (Analysis Models) at Page 16, GitHub/Deployment links at Page 19, and Appendices A.1 & A.2 at Pages 20–21.<br>• Preserved formal two-column dot-leader table formatting. |
| **2** | **DFD Level 1 and Level 2 Diagrams** | **COMPLETED** | • Rendered high-resolution (300 DPI) vector diagrams using Matplotlib and embedded them into executive callout frames.<br>• **Figure 7 (DFD Level 1):** Decomposes Aarvya into 6 core processes (`1.0 Authentication & Identity Tokenizer`, `2.0 Symptom Intake & Screening`, `3.0 Real-Time Distress Scoring Engine`, `4.0 High-Risk Alert Dispatcher`, `5.0 Counsellor Triage Workspace`, `6.0 Rehabilitation Progress Tracking`) and 6 data stores (`D1: User Accounts`, `D2: Victim Profiles`, `D3: Check-In Logs`, `D4: High-Risk Alerts`, `D5: Counsellor Intervention Logs`, `D6: Rehabilitation Plans`).<br>• **Figure 8 (DFD Level 2):** Details the 8-step alert pipeline from voluntary intake, validation, somatic symptom indexing, composite scoring, immediate threshold comparison ($\text{Score} \ge 65$), automated alert creation, socket/polling notification, to human triage review. |
| **3** | **Gemini API Data-Flow Direction Alignment** | **COMPLETED** | • Rectified Table 10 (External Communications / Services Interface) and Figure 6 (DFD Level 0) to align with standard I/O semantics:<br>&nbsp;&nbsp;– **Input to Aarvya / Output from Gemini:** *Generated supportive responses and grounding guidance returned from Google Gemini to Aarvya*.<br>&nbsp;&nbsp;– **Output from Aarvya / Input to Gemini:** *Sanitised conversational context and trauma-informed prompts sent from Aarvya to Google Gemini*.<br>• Ensured Section 3.1.4 narrative text explicitly reflects this verified outbound/inbound flow. |
| **4** | **Authentication & Session Management Grounding** | **COMPLETED** | • Replaced generic claims with exact codebase verification:<br>&nbsp;&nbsp;– Django `AbstractUser` database persistence with PBKDF2 SHA-256 password hashing.<br>&nbsp;&nbsp;– `/api/login/` returns a formatted token string (`django-session-{user.id}-{user.username}`) persisted in browser `localStorage`.<br>&nbsp;&nbsp;– Client-side routing protected via React `AuthGuard`.<br>&nbsp;&nbsp;– Accurately disclosed that backend REST viewsets (`/api/checkins/`, `/api/alerts/`) currently accept requests directly in this prototype build, and documented the required production hardening step (enforcing Django REST Framework `IsAuthenticated` permission classes and JWT/cryptographic token rotation). |
| **5** | **Academic Term & Assessment Period Notation** | **COMPLETED** | • Audited cover page, document header metadata, and Section 1.1.<br>• Updated academic term to: `Continuous Assessment 3 (CA3) — Academic Session 2026–2027 [Confirm exact term with Course Instructor]`.<br>• Flagged the bracketed term confirmation notice clearly so the student can verify whether the university registers this sitting under Autumn 2026 or Spring 2027. |
| **6** | **Relational Data Store D5 Identification & Cross-Referencing** | **COMPLETED** | • Inspected `server/core/models.py` and identified the verified model `InterventionLog` (fields: `id`, `counsellor`, `victim`, `notes`, `action_taken`, `created_at`).<br>• Formally defined and labelled **`D5: Counsellor Intervention Logs`** across DFD Level 1 (Figure 7), Section 4 narrative text, and Appendix A.2 Entity Data Dictionary.<br>• Reconciled all 6 persistent stores: `D1` (User), `D2` (VictimProfile), `D3` (CheckIn), `D4` (Alert), `D5` (InterventionLog), `D6` (RehabilitationPlan). |
| **7** | **Counsellor Registration & Role Assignment Flow** | **COMPLETED** | • Audited `server/core/views.py` and verified that `/api/register/` creates standard accounts with `role="victim"`.<br>• Accurately documented that Counsellor accounts are provisioned and verified through Django administrative access (`python manage.py createsuperuser` / admin portal role assignment) to safeguard victim data.<br>• Explicitly described the prospective institutional licence verification and automated administrative approval queue as a planned production enhancement rather than claiming it is already built. |
| **8** | **Hardware, AI & Service Availability Technical Grounding** | **COMPLETED** | • **Hardware Interfaces (Section 3.1.2):** Clarified that operational hardware dependencies are standard keyboard/mouse/touchscreen inputs and audio output; explicitly classified biometric camera rPPG and microphone acoustic stress analysis as planned research modules.<br>• **Automated IVRS:** Classified telecom voice call automation as a future external telephony gateway integration.<br>• **AI Companion SLA:** Replaced claims of "guaranteed 24/7 zero-downtime AI availability" with practical operational reality: high-availability SaaS delivery dependent on Google Gemini API uptime, backed by local offline heuristic coping card fallbacks (`fallback_coping_mechanisms`). |

---

## Codebase Truth Verification Matrix

| Component | Codebase Reality (Verified) | Documented Status in Final Submission Report |
|---|---|---|
| **Database Engine** | SQLite 3 (`db.sqlite3` via Django ORM) with native `JSONField` | Documented as SQLite 3 with Django Relational ORM; zero MongoDB references. |
| **Authentication** | Django `AbstractUser` PBKDF2 SHA-256 + prototype session tokens | Documented accurately with hardening notes for production DRF permissions. |
| **AI Integration** | Google Gemini 1.5 Flash (`@google/genai` via backend proxy `/api/chat/`) | Documented accurately with verified inbound/outbound directional flows. |
| **Screen Layouts** | 5 genuine React screenshots extracted from prototype UI | All 5 screenshots embedded, styled in callouts, and numbered Figures 1–5. |
| **DFD Models** | 3 formal vector diagrams generated at 300 DPI | Figure 6 (Level 0), Figure 7 (Level 1 with D1–D6), Figure 8 (Level 2 with 8 steps). |
| **Commercial Content** | 100% Non-commercial, trauma-informed crisis intervention | Zero revenue, monetization, freelancing, or commercial SaaS text. |
| **Naming Consistency** | Strictly **Aarvya** | 100% verified across headers, footers, cover, tables, captions, and appendices. |

---

## Student Pre-Submission Checklist

Before uploading `Aarvya_Final_SRS_Report_Submission.docx` to the university portal, verify the following:

- [ ] **Academic Session Confirmation:** Check the Cover Page and Section 1.1. If your university records this semester strictly as "Spring 2026" or "Autumn 2026", remove the prompt notice `[Confirm exact term with Course Instructor]` and insert the exact university semester text.
- [ ] **Course Details:** Confirm that Course Code `INT253` and Course Name `WEB DEVELOPMENT IN PYTHON USING DJANGO` are identical to your registration syllabus.
- [ ] **Evaluator Details:** Confirm that Evaluator `Parveen Kaur` and UID `29480` are formatted as expected by your department.
- [ ] **Repository Access:** Ensure that [https://github.com/Balu-parasa/Aarvya](https://github.com/Balu-parasa/Aarvya) is public or accessible to your evaluator.
- [ ] **Live Deployment:** Test [https://aarvya-inky.vercel.app/](https://aarvya-inky.vercel.app/) in an incognito window to verify client responsiveness before review.
