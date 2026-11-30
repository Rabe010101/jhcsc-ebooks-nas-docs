# Usability Testing Script, Task Checklist & Observation Sheet

**System Tested:** JHCSC E-Books (`JHCSC_Ebooks_NAS`) Documentation Portal & PDF Manual (`v1.0.0`)  
**Course / Activity:** Systems Administration and Maintenance - Laboratory Activity 06  
**Facilitator Group:** GLITCH GUARDIAN (`BSIT 4A` - Josie G. Oliveros, Jan Carlo B. Rabe, Ronaldo M. Repe Jr.)  
**Date Conducted:** November 30, 2026  
**Evaluators:** 3 Peer End-Users (`P1`: Student Reader Role, `P2`: Student Reader Role, `P3`: Junior Admin / Librarian Role)

---

## 1. Usability Test Script & Task Checklist (Step 1)

Before starting, evaluators were given the `v1.0.0` `JHCSC_Ebooks_NAS` System Manual without verbal hints and asked to think aloud while completing the four tasks below:

| Task ID | Role | Scenario / Instruction Given to Evaluator | Target Manual Chapter | Target Time | Pass Condition |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **T1** | Student | Find out how to register a student account and identify the exact login credential required on `index.php`. | `docs/student-guide.md` | `60s` | Identifies Official School ID login rule and campus-filtered course selection. |
| **T2** | Student | Check how long a borrowed e-book stays active, whether overdue fines apply, and how to return or re-borrow a book. | `docs/student-guide.md` | `45s` | Identifies 7-day auto-expiration, zero fines, and re-borrow workflow. |
| **T3** | Librarian | Determine where bulk `.pdf`/`.epub` files must be placed on the NAS share and how to index them into the catalog. | `docs/librarian-guide.md` | `90s` | Identifies flat `\\jhcsc-elib.local\nas_storage` path and **Sync from NAS** button. |
| **T4** | Admin | Locate the steps to clear a stale router IP cache during a `Storage Unavailable` alert and restart the public HTTPS tunnel. | `docs/maintenance-troubleshooting.md` & `docs/installation.md` | `90s` | Identifies `%TEMP%\jhcsc_nas_host_ip.cache` removal and `Start-Public-Domain.bat` path. |

---

## 2. Usability Session Observation & Friction Log (Step 2)

| Task ID | Time-on-Task (`P1` / `P2` / `P3`) | Avg. Time | User Errors Logged | Friction ID & Observed Issue / Ambiguity | Severity |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **T1** | `110s` / `132s` / `112s` | **`118s`** | `2 errors` | **`FP-01` (Missing School ID Example):** `P1` and `P2` asked whether School ID includes hyphens (e.g., `2023-00412`) or spaces, and wondered why email was not used to log in. | Medium |
| **T2** | `78s` / `94s` / `80s` | **`84s`** | `1 error` | **`FP-02` (Unclear Early Return / Concurrent Limit):** `P2` searched for an "Early Return" button and asked if borrowing multiple books at once is allowed during the 7-day loan window. | Low |
| **T3** | `175s` / `168s` / `152s` | **`165s`** | `2 errors` | **`FP-03` (Default Subject Assignment on Bulk Sync):** `P1` and `P3` initially assumed subfolders per course were needed inside `nas_storage` and asked what subject gets assigned when **Sync from NAS** imports raw PDFs. | High |
| **T4** | `160s` / `154s` / `142s` | **`152s`** | `2 errors` | **`FP-04` (Missing Exact File Paths on Windows Host):** `P1` and `P2` did not know how to delete `%TEMP%\jhcsc_nas_host_ip.cache` via PowerShell or which folder holds `Start-Public-Domain.bat`. | High |

---

## 3. Summary of Editorial Revisions Mapped to Git Branch (`docs/usability-fixes-v1.1`)

| Friction ID | Target File Modified | Editorial Revision Implemented |
| :--- | :--- | :--- |
| **`FP-01`** | `docs/student-guide.md` | Added explicit School ID format examples (e.g., `2023-00412`), clarified why School ID replaces email for student sign-in, and highlighted year-level validation rules. |
| **`FP-02`** | `docs/student-guide.md` | Added a **Frequently Asked Borrowing Questions** callout explaining that concurrent loans are supported and manual early return is unnecessary because digital access auto-expires at `168 hours`. |
| **`FP-03`** | `docs/librarian-guide.md` | Added a step-by-step warning against nested folders in `/nas_storage` and explained how **Sync from NAS** reads embedded PDF/EPUB subject metadata (with fallback reassignment in **Manage E-Books**). |
| **`FP-04`** | `docs/installation.md` & `docs/maintenance-troubleshooting.md` | Added the exact PowerShell command `Remove-Item "$env:TEMP\jhcsc_nas_host_ip.cache" -ErrorAction SilentlyContinue` and specified the desktop/host script path for `Start-Public-Domain.bat`. |
| **Lifecycle** | `docs/release-maintenance-protocol.md` & `docs/SUMMARY.md` | Added **Chapter 7: Maintenance Lifecycle & Release Changelog** establishing version synchronization rules (`v1.0.0` -> `v1.1.0`) whenever `JHCSC_Ebooks_NAS` receives software patches. |
