# System Architecture & Database Schema

`JHCSC_Ebooks_NAS` implements a decoupled **Two-Layer NAS Architecture** so that heavy `.pdf` and `.epub` storage workloads remain isolated from web request handling and relational queries.

---

## 1. Two-Layer NAS Architecture

```text
+-------------------------------------------------------------------+
|                   CLIENT BROWSERS (LAN / HTTPS)                   |
|        Students (My Library)   |   Librarians (Admin Portal)      |
+--------------------------------+----------------------------------+
                                 |
                                 v
+-------------------------------------------------------------------+
| LAYER 1: WEB APPLICATION & DATABASE HOST (XAMPP Server)           |
|  - Apache + PHP 8.x (JHCSC_EBook_NAS)                             |
|  - MySQL / MariaDB `nas` Database (utf8mb4, InnoDB, 7 Tables)     |
|  - Optional Cloudflare Tunnel (`127.0.0.1:8089` -> HTTPS Domain)  |
+--------------------------------+----------------------------------+
                                 |  SMB/CIFS TCP Port 445
                                 |  (0.35s Fail-Fast Health Probe)
                                 v
+-------------------------------------------------------------------+
| LAYER 2: DEDICATED NAS APPLIANCE (OpenMediaVault 8 Mini PC)       |
|  - Hostname: `jhcsc-elib.local` (mDNS Auto-Discovery)             |
|  - Unified Vault Share: `\\jhcsc-elib.local\nas_storage`          |
|  - Stores `.pdf` & `.epub` files with embedded subject metadata   |
+-------------------------------------------------------------------+
```

### Layer 1: Web Application & Relational Database
* Hosted on **XAMPP (`Apache` + `PHP` + `MariaDB`)**.
* Handles session authentication, catalog filtering, timed digital borrowing (`ebook_loans`), reading bookmarks (`reading_logs`), and favorites (`student_favorites`).
* Streams authorized e-book bytes through `student/stream.php` and `librarian/stream.php` so raw network share paths are never exposed directly to client browsers.

### Layer 2: Dedicated Physical NAS Vault
* Powered by an **OpenMediaVault 8 (`Synchrony`)** appliance (`jhcsc-elib.local`).
* Exposes a single flat SMB/CIFS share (`\\jhcsc-elib.local\nas_storage`) holding `.pdf` and `.epub` files.
* Uses `resolvePhysicalNasHost()` in `config/db.php` to probe the cached LAN IP on TCP port `445` within `350 ms`, automatically falling back to IPv4 mDNS (`jhcsc-elib.local`) whenever the router assigns a new DHCP lease.

> **Tip:** Because `checkNasStorageOnline()` uses a `0.35s` socket probe instead of waiting for Windows' default 42-second SMB timeout, the web app immediately displays a graceful maintenance notice (`storage_unavailable.php`) if the NAS Mini PC is unplugged. See [Maintenance & Troubleshooting](maintenance-troubleshooting.md#3-storage-unavailable-fault) for recovery steps.

---

## 2. Relational Database Schema (`nas`)

The MySQL `nas` database uses `utf8mb4` character encoding and `InnoDB` foreign-key constraints across **7 core tables**:

| Table Name | Primary Key | Foreign Keys | Primary Responsibility |
| :--- | :--- | :--- | :--- |
| `students` | `student_id` | — | Stores Official `school_id`, name, gender, campus, course, year level, and password hash. |
| `librarians` | `librarian_id` | — | Stores equal-privilege administrator credentials and account status. |
| `categories` | `category_id` | — | Maps clean UI subject/category labels (`category_name`) to storage paths (`nas_folder`). |
| `ebooks` | `ebook_id` | `category_id`, `librarian_id` | Catalog metadata (`title`, `author`, `publisher`, `year_published_edition`, `file_path`, `cover_image`). |
| `ebook_loans` | `loan_id` | `student_id`, `ebook_id` | Tracks active and expired 7-day timed digital loans (`borrowed_at`, `expires_at`, `status`). |
| `reading_logs` | `log_id` | `loan_id` | Stores `last_page` bookmark position and `last_read_at` timestamp per loan. |
| `student_favorites` | `favorite_id` | `student_id`, `ebook_id` | Tracks bookmarked favorite titles per student (`uq_student_ebook` unique constraint). |

### Sample Schema Definition (`ebook_loans`)

```sql
CREATE TABLE ebook_loans (
    loan_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    ebook_id INT NOT NULL,
    borrowed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME NOT NULL,
    status ENUM('active', 'expired') NOT NULL DEFAULT 'active',
    CONSTRAINT fk_loans_student FOREIGN KEY (student_id) REFERENCES students(student_id),
    CONSTRAINT fk_loans_ebook FOREIGN KEY (ebook_id) REFERENCES ebooks(ebook_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

Next, proceed to [Installation & Configuration](installation.md) to deploy Layer 1 and Layer 2 on a local or campus server.
