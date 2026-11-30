# Installation & Server Configuration

This chapter walks system administrators through deploying the **JHCSC E-Books** (`JHCSC_Ebooks_NAS`) web application (Layer 1) and linking it to the OpenMediaVault NAS storage share (Layer 2).

---

## 1. Prerequisites

Before starting installation, verify that the host server meets these requirements:

* **Web & Database Stack:** XAMPP (`Apache 2.4+`, `PHP 8.1+` with `pdo_mysql` and `mbstring` enabled, `MariaDB 10.4+`)
* **NAS Storage Host:** OpenMediaVault 8 appliance (`jhcsc-elib.local`) on the same LAN, or a local Windows/Linux directory for standalone testing
* **Network Ports:** TCP `80`/`443` (HTTP/HTTPS), TCP `3306` (MySQL), and TCP `445` (SMB/CIFS NAS communication)

---

## 2. Layer 1: Web Application & Database Setup

1. Copy the `JHCSC_EBook_NAS` project folder into your XAMPP web root:
   ```powershell
   Copy-Item -Recurse .\JHCSC_EBook_NAS C:\xampp\htdocs\JHCSC_EBook_NAS
   ```
2. Start **Apache** and **MySQL** from the XAMPP Control Panel.
3. Create the `nas` database with `utf8mb4` encoding and import the full schema/backup file (`database/nas_full_backup.sql`):
   ```bash
   C:\xampp\mysql\bin\mysql.exe -u root -e "CREATE DATABASE IF NOT EXISTS nas CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
   C:\xampp\mysql\bin\mysql.exe -u root nas < C:\xampp\htdocs\JHCSC_EBook_NAS\database\nas_full_backup.sql
   ```

> **Warning:** Always ensure `utf8mb4` character encoding is specified during database creation so Filipino titles, author diacritics, and special bibliographic symbols import without truncation.

---

## 3. Layer 2: NAS Storage Vault Configuration

Open `config/db.php` to inspect or customize how Layer 1 locates the Layer 2 NAS share:

```php
// Automatic mDNS & cached IPv4 discovery for the OpenMediaVault Mini PC
define('NAS_HOSTNAME', 'jhcsc-elib.local');
define('NAS_DEFAULT_IP', '192.168.254.112');

// Optional environment variable override for local testing or custom mounts
$envNasPath = getenv('JHCSC_NAS_STORAGE_PATH');
define(
    'NAS_STORAGE_PATH',
    ($envNasPath !== false && trim($envNasPath) !== '')
        ? trim($envNasPath)
        : '//' . resolvePhysicalNasHost() . '/nas_storage'
);
```

### Connecting to the Physical OpenMediaVault Share
1. Ensure the OpenMediaVault Mini PC is powered on and connected via Ethernet (`enp1s0`) to the same router/LAN as the XAMPP server.
2. Verify SMB/CIFS reachability from Windows PowerShell on the Layer 1 host:
   ```powershell
   Test-NetConnection -ComputerName jhcsc-elib.local -Port 445
   dir \\jhcsc-elib.local\nas_storage
   ```
3. To test offline on a single workstation without the physical NAS appliance, set the `JHCSC_NAS_STORAGE_PATH` environment variable in Apache `httpd.conf` to a local folder (for example, `C:/Users/Administrator/Desktop/NAS_STORAGE`) and restart Apache.

---

## 4. Optional Public HTTPS Domain Tunnel

When remote off-campus access is required, run the bundled batch scripts located on the Layer 1 host Desktop (`C:\Users\<HostUser>\Desktop\`) to control the isolated Apache tunnel listener (`127.0.0.1:8089`) and Cloudflare Tunnel (`cloudflared.exe`):

```powershell
# Navigate to host Desktop where tunnel control scripts are placed
Set-Location "$env:USERPROFILE\Desktop"

# Launch isolated Apache port 8089 + Cloudflare HTTPS tunnel
.\Start-Public-Domain.bat

# Gracefully stop public tunnel access while keeping LAN access online
.\Stop-Public-Domain.bat
```

> **Tip:** Once deployed, verify both roles by signing in as a Librarian to check the green **NAS Storage Online** badge (see [Librarian & NAS Admin Guide](librarian-guide.md)) and registering a test account (see [Student Digital Library Guide](student-guide.md)).
