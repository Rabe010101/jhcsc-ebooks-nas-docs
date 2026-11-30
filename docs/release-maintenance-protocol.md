# Maintenance Lifecycle & Release Synchronization Protocol

To keep the **JHCSC E-Books** (`JHCSC_Ebooks_NAS`) documentation accurate alongside ongoing PHP, MySQL, and OpenMediaVault infrastructure updates, **Group Glitch Guardian** enforces a release-synchronized Git maintenance protocol.

---

## 1. Software-to-Documentation Synchronization Policy

Every code change or server configuration update in `JHCSC_EBook_NAS` must trigger a matching documentation check before release:

| Software Change Type | Example in `JHCSC_Ebooks_NAS` | Required Documentation Action | Version Bump |
| :--- | :--- | :--- | :--- |
| **Major Architecture / Schema Change** | Adding new database tables or changing NAS share topology | Update [System Architecture & Schema](architecture.md) and [Installation & Configuration](installation.md) | `MAJOR` (`v2.0.0`) |
| **Feature Update / Usability Revision** | New student filter, subject prefix workflow, or usability test fixes | Update affected role guide ([Student Guide](student-guide.md) / [Librarian Guide](librarian-guide.md)) | `MINOR` (`v1.1.0`) |
| **Bug Patch / Hotfix / Typo Fix** | Adjusting SMB port `445` probe timeout or fixing a command path | Patch [Maintenance, Backup & Troubleshooting](maintenance-troubleshooting.md) | `PATCH` (`v1.1.1`) |

---

## 2. Branch-Based Git Revision & Peer-Review Workflow

Authors never edit the `main` branch directly or create duplicate files like `Manual_v2_final.docx`. All updates follow four mandatory steps:

1. **Create a Scoped Feature/Fix Branch:**
   ```bash
   git checkout main
   git pull origin main
   git checkout -b docs/usability-fixes-v1.1
   ```
2. **Implement Revisions & Local Verification:** Edit the target `.md` chapters in `docs/`, run `npm.cmd run build`, and run `node scripts/verify-site.mjs` to confirm zero broken links.
3. **Peer Review & Pull Request (PR) Validation:** Push the branch (`git push -u origin docs/usability-fixes-v1.1`) and open a Pull Request. At least one fellow group member verifies command accuracy against the live XAMPP/NAS environment before approving.
4. **Merge, Tag & Dual-Format Rebuild:** Merge into `main` (`--no-ff`), tag the release (`git tag -a v1.1.0`), and export the synchronized HTML Web Portal and PDF Manual.

> **Important:** Documentation Pull Requests cannot be merged until both the static web portal (`dist/web-portal/`) and the compiled PDF (`dist/pdf/`) build with `Exit Code 0`.

---

## 3. Documentation Release Changelog

### `v1.1.0` — Usability Testing & Maintenance Lifecycle Update *(November 30, 2026)*
* **Resolved `FP-01` ([Student Digital Library Guide](student-guide.md)):** Added explicit JHCSC School ID format examples (`2023-00412`), clarified why School ID replaces email login, and listed inline year-level limits.
* **Resolved `FP-02` ([Student Digital Library Guide](student-guide.md)):** Clarified that concurrent active e-book loans are supported and manual early returns are unnecessary under the 7-day auto-expiration rule.
* **Resolved `FP-03` ([Librarian & NAS Admin Guide](librarian-guide.md)):** Added flat `/nas_storage` placement rule warning against nested course subfolders and documented subject reassignment for unindexed PDFs.
* **Resolved `FP-04` ([Installation & Configuration](installation.md) & [Maintenance, Backup & Troubleshooting](maintenance-troubleshooting.md)):** Added exact Windows host Desktop path for `Start-Public-Domain.bat` and exact PowerShell cache cleanup command (`Remove-Item "$env:TEMP\jhcsc_nas_host_ip.cache"`).
* **Added Lifecycle Governance:** Introduced this chapter (`docs/release-maintenance-protocol.md`) to synchronize future software patches with manual releases.

### `v1.0.0` — Initial Single-Source Release *(November 30, 2026)*
* Initial 6-chapter modular Markdown manual compiled into HonKit HTML web portal and 15-page PDF manual (Activity 05 baseline).
