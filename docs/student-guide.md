# Student Digital Library Guide

The **JHCSC E-Books** digital library portal gives students instant browser access to academic textbooks, Filipiniana collections, and Open Access Resources across all campuses.

---

## 1. Creating an Account & Signing In

1. Open your browser and navigate to `http://<server-ip>/JHCSC_EBook_NAS/` (campus Wi-Fi/LAN) or `https://jhcsc-ebooks.site`.
2. Click **Create an Account** (`register.php`) and supply your official student details:
   * **Official School ID** (enter your exact hyphenated JHCSC ID format, such as `2023-00412`, with no spaces; students sign in with their **School ID** rather than an email address)
   * **Full Name** (First Name, optional Middle Name, Last Name) and **Gender**
   * **Campus**, **Academic Program (Course)**, and **Year Level** (`1`–`2` for Master's programs; `1`–`4` for Bachelor's & `JD`)
   * **Account Password**
3. Return to `index.php` and sign in using your **School ID** and password.

> **Note:** Your **Campus** selection dynamically filters the **Course** dropdown so only programs offered at your campus are selectable (see the campus table in [System Overview](README.md)).

---

## 2. Browsing Catalog & Saving Favorites

Once signed in, you land on **Digital Library Browse** (`student/browse.php`):

* **Keyword Search:** Search instantaneously by book title, author, publisher, or subject keyword.
* **Subject Filter:** Filter across the 34 curated subject categories (such as *Information Technology*, *Nursing*, *Hospitality Management*, and *Filipiniana*).
* **Favorites (`student/favorites.php`):** Click the **Heart / Favorite** icon on any book card to bookmark references in your personal reading list for quick future access.

---

## 3. Borrowing E-Books (7-Day Timed Digital Loans)

To read a full textbook, click **Borrow E-Book** on its catalog card:

| Loan Parameter | System Rule |
| :--- | :--- |
| **Standard Loan Period** | Fixed `7 days` (`168 hours`) from the moment of borrowing |
| **Active Loan Tracking** | View live countdown badges (e.g., `6d 23h left`) in **My Loans** (`student/loans.php`) |
| **Automatic Expiration** | Loans automatically transition to `expired` once `expires_at` passes—no overdue penalties |
| **Re-Borrowing** | Expired titles can be re-borrowed anytime directly from the catalog |
| **Concurrent Loans & Returns** | Students may borrow multiple titles simultaneously; no manual "Return" button is needed because digital access does not lock copies from classmates and expires automatically after `7 days` |

Below is the server-side logic (`includes/loan_helper.php`) enforcing the 7-day loan window:

```php
function borrowEbook(PDO $pdo, int $studentId, int $ebookId, int $days = 7): int {
    expireOverdueLoans($pdo);
    $days = 7; // Fixed 1-week digital borrowing policy

    $ins = $pdo->prepare("
        INSERT INTO ebook_loans (student_id, ebook_id, borrowed_at, expires_at, status)
        VALUES (?, ?, NOW(), DATE_ADD(NOW(), INTERVAL ? DAY), 'active')
    ");
    $ins->execute([$studentId, $ebookId, $days]);
    return (int) $pdo->lastInsertId();
}
```

---

## 4. Reading `.pdf` & `.epub` Books with Auto-Bookmark

Click **Read Now** on any active loan to launch the built-in **E-Book Reader** (`student/reader.php`):

1. **Streaming Security:** Pages stream securely through `student/stream.php` after verifying an active loan in `ebook_loans`.
2. **Automatic Page Resume:** Every page turn updates `reading_logs.last_page` so reopening a book automatically resumes at the exact page where you left off.
3. **Format Support:** Both paginated `.pdf` textbooks and reflowable `.epub` publications render natively in mobile and desktop browsers.

> **Tip:** If you encounter a *"Storage Temporarily Unavailable"* screen while opening a book, the campus NAS vault may be undergoing maintenance. Contact your campus librarian or review [Maintenance & Troubleshooting](maintenance-troubleshooting.md#3-storage-unavailable-fault).
