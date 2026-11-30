# JHCSC E-Books & NAS System Manual

Welcome to the official technical documentation and user manual for **JHCSC E-Books** (`JHCSC_Ebooks_NAS`), the centralized digital library and Network-Attached Storage (NAS) e-book platform built for **J.H. Cerilles State College (JHCSC)**.

> **Note:** This documentation portal and its downloadable PDF edition are generated from a single master Markdown repository using a **single-sourcing build pipeline** developed by **Group Glitch Guardian (BSIT 4A)**.

---

## 1. Purpose of the System

**JHCSC E-Books** enables students and faculty across all JHCSC campuses to browse, borrow, and read academic `.pdf` and `.epub` textbooks directly inside any modern web browser—over the campus Local Area Network (LAN/Wi-Fi) or via the public HTTPS portal—without requiring proprietary hardware or third-party e-reader apps.

### Core Capabilities

* **Unified Digital Catalog:** Houses academic e-books and Open Access Resources organized across 34 subject classifications.
* **7-Day Timed Digital Borrowing:** Enforces automated digital loan expiration (`7 days` per borrow) without manual returns or overdue fines.
* **Built-In Browser Reader & Auto-Bookmarking:** Streams `.pdf` and `.epub` files securely while automatically recording each reader's `last_page` progress.
* **Two-Layer NAS Storage Vault:** Separates the web/database application layer from a dedicated **OpenMediaVault 8** SMB/CIFS storage appliance (`jhcsc-elib.local`) with `0.35s` fail-fast offline fault tolerance.

---

## 2. Supported JHCSC Campuses & Programs

During account registration, students select their official JHCSC campus, program, and year level:

| JHCSC Campus | Supported Academic Programs |
| :--- | :--- |
| **Main Campus** | `BSIT`, `BSCE`, `BSABE`, `BSA`, `BSF`, `BSES`, `BSED`, `BEED`, `BAELS`, `BAPoS`, `BSSW`, `MAgDev`, `MAED`, `MSERM` |
| **Pagadian Campus** | `BSIT`, `BSN`, `BSHM`, `BSTM`, `BSEntrep`, `JD` |
| **Dumingag Campus** | `BSIT`, `BSISM`, `BSCRIM`, `BSA`, `BSED`, `BEED`, `BPED`, `MAgDev`, `MAED` |
| **Canuto MS Enerio Campus** | `BSIT`, `BTVTED`, `BTLED`, `BIT` |

> **Important:** Master's degree programs (`MAgDev`, `MAED`, `MSERM`) accept Year Levels `1`–`2`, while all Bachelor's programs and Juris Doctor (`JD`) accept Year Levels `1`–`4`.

---

## 3. System Roles & Manual Navigation

Use the links below to jump directly to the relevant module for your role:

1. **[System Architecture & Schema](architecture.md)** — Understand the Two-Layer Web + NAS design, automatic IP discovery, and the 7-table `nas` MySQL database.
2. **[Installation & Configuration](installation.md)** — Set up XAMPP, import the `nas` database, connect the OpenMediaVault SMB vault, and start the public HTTPS tunnel.
3. **[Student Digital Library Guide](student-guide.md)** — Register with your School ID, search subjects, save favorites, borrow e-books, and resume reading.
4. **[Librarian & NAS Admin Guide](librarian-guide.md)** — Upload `.pdf`/`.epub` books, synchronize files from the NAS vault, manage subjects, and monitor active loans.
5. **[Maintenance, Backup & Troubleshooting](maintenance-troubleshooting.md)** — Perform SQL backups, configure Mini PC power-loss recovery, and resolve NAS connectivity alerts.
6. **[Maintenance Lifecycle & Changelog](release-maintenance-protocol.md)** — Follow our Git branch review workflow, release synchronization rules, and `v1.1.0` usability revision log.
