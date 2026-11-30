# Librarian & NAS Administration Guide

Librarians act as equal-privilege administrators responsible for curating subject classifications, uploading e-books to the NAS vault, monitoring digital circulation, and managing user accounts.

---

## 1. Admin Dashboard & NAS Health Status

Signing in with a Librarian email and password opens the **Administration Dashboard** (`librarian/dashboard.php`), which displays:

* **NAS Storage Vault Indicator:** Real-time TCP port `445` reachability status (`Online` vs. `Offline`) for `\\jhcsc-elib.local\nas_storage`.
* **Collection & Circulation Metrics:** Total active e-books (`.pdf` and `.epub`), registered students per campus, active 7-day loans, and demographic/GAD reading statistics.

---

## 2. Managing Subjects (`librarian/subjects.php`)

All e-books reside inside the unified `/nas_storage` vault and are organized logically through Subject records and subject code prefixes:

1. Navigate to **Subjects** in the Librarian sidebar.
2. Click **Add Subject** and enter a descriptive **Subject Name** (e.g., `Information Technology` or `Medical-Surgical Nursing`).
3. Verify or customize the auto-suggested **Subject Code Prefix** (e.g., `IT` or `NURS`), sanitized automatically to uppercase alphanumeric characters.

---

## 3. Uploading & Syncing E-Books (`librarian/ebooks.php`)

Librarians can populate the catalog using two complementary workflows:

### Workflow A: Direct Browser Upload
1. Go to **Manage E-Books** and click **Upload New E-Book**.
2. Select a `.pdf` or `.epub` file, assign its **Subject**, and enter bibliographic metadata:
   * **Title of Book / Reference** and **Author**
   * **Place of Publication / Publisher**
   * **Year Published / Edition** (e.g., `2024 / 4th ed.`) and **Language**
   * Optional **Cover Image** and **Abstract / Description**
3. Saving writes the binary file directly to `NAS_STORAGE_PATH` and inserts the catalog record into `ebooks`.

### Workflow B: Bulk Sync from NAS Storage
When large batches of `.pdf` or `.epub` files are copied directly over SMB into `\\jhcsc-elib.local\nas_storage`:

1. Copy the `.pdf` or `.epub` files directly into the flat root of `\\jhcsc-elib.local\nas_storage` (do **not** create course or campus subfolders inside `nas_storage`).
2. Open **Manage E-Books** and click **Sync from NAS**.
3. The helper (`includes/nas_helper.php`) scans `/nas_storage`, reads embedded PDF/EPUB subject metadata (or cleans filenames into readable titles via `cleanBookTitleFromFilename()`), and registers unindexed files automatically. If an imported file lacks embedded subject tags, edit its row in **Manage E-Books** to assign the proper Subject.

> **Important:** Store all active `.pdf` and `.epub` files directly inside the unified `/nas_storage` share rather than creating deeply nested locked folders so `resolveEbookPhysicalPath()` resolves every book in under `1 ms`.

---

## 4. Monitoring Loans & Managing Accounts

* **Digital Loans (`librarian/loans.php`):** Filter circulation logs by `Active` or `Expired` status, inspect student readership trends, and verify automated loan expiration timestamps.
* **User Management (`librarian/users.php`):** Activate or deactivate student accounts (`active` / `inactive`), reset forgotten student passwords upon ID verification, and provision additional Librarian administrator accounts.

For backup schedules and hardware recovery procedures, continue to [Maintenance, Backup & Troubleshooting](maintenance-troubleshooting.md).
