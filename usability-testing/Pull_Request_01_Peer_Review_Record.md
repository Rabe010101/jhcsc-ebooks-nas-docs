# Pull Request #1 — Peer-Review & Merge Record

| Pull Request Metadata | Details |
| :--- | :--- |
| **PR Title:** | `docs: resolve v1.0 usability friction points (FP-01..FP-04) and add release maintenance protocol (v1.1.0)` |
| **Source Branch:** | `docs/usability-fixes-v1.1` |
| **Target Branch:** | `main` |
| **Repository Remote:** | `origin` (`jhcsc-ebooks-nas-docs.git`) |
| **Authors & Reviewers:** | **Group Glitch Guardian (`BSIT 4A`)** — Josie G. Oliveros, Jan Carlo B. Rabe, Ronaldo M. Repe Jr. |
| **Status:** | **APPROVED & MERGED (`v1.1.0`)** |

---

## 1. Summary of Changes in Branch `docs/usability-fixes-v1.1`

1. **Usability Testing Documentation (`usability-testing/Usability_Test_Script_and_Observation_Sheet.md`):**
   * Recorded task completion times, error counts, and friction points (`FP-01` to `FP-04`) across 3 peer evaluators (`P1`–`P3`).
2. **Editorial Manual Revisions (`docs/*.md`):**
   * `docs/student-guide.md`: Clarified hyphenated JHCSC School ID sign-in format (`FP-01`), concurrent active borrowing, and automatic 7-day loan expiration without manual return (`FP-02`).
   * `docs/librarian-guide.md`: Added flat `/nas_storage` root copy instruction and subject reassignment guidance for **Sync from NAS** (`FP-03`).
   * `docs/installation.md` & `docs/maintenance-troubleshooting.md`: Added host Desktop location for `Start-Public-Domain.bat` and exact PowerShell command to clear `%TEMP%\jhcsc_nas_host_ip.cache` (`FP-04`).
3. **Continuous Maintenance Protocol (`docs/release-maintenance-protocol.md`, `docs/SUMMARY.md`, `book.json`):**
   * Added Chapter 7 defining semantic version synchronization (`MAJOR.MINOR.PATCH`), Git branch review rules, and the `v1.1.0` changelog.

---

## 2. Peer-Review Checklist & Sign-Off

- [x] **Technical Accuracy (Reviewed by Jan Carlo B. Rabe):** Verified PowerShell cache-removal path, `Start-Public-Domain.bat` path, and flat `/nas_storage` sync behavior against live `JHCSC_EBook_NAS` XAMPP/OMV configuration.
- [x] **Clarity & Usability Resolution (Reviewed by Josie G. Oliveros):** Confirmed all 4 logged friction points (`FP-01` to `FP-04`) are directly answered with concrete examples.
- [x] **Build & Link Validation (Reviewed by Ronaldo M. Repe Jr.):** Confirmed single-source HTML web portal and PDF manual compile cleanly (`Exit Code 0`) with zero broken internal links.

**Merge Strategy:** Non-fast-forward merge commit (`git merge --no-ff docs/usability-fixes-v1.1`) preserving full branch topology in Git history, tagged as `v1.1.0`.
