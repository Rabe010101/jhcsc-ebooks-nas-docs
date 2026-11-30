# System Maintenance, Backup & Troubleshooting

Routine maintenance ensures uninterrupted access to both the **Layer 1 MySQL `nas` database** and the **Layer 2 OpenMediaVault NAS appliance**.

---

## 1. Routine Database & NAS Vault Backups

### Exporting a Full `utf8mb4` SQL Backup
Run `mysqldump` weekly (or before any schema update) on the Layer 1 XAMPP server:

```powershell
$timestamp = Get-Date -Format "yyyy-MM-dd_HHmm"
C:\xampp\mysql\bin\mysqldump.exe -u root --default-character-set=utf8mb4 --routines --triggers nas > "C:\Backups\nas_backup_$timestamp.sql"
```

### Backing Up the Physical NAS E-Book Vault
Mirror `/nas_storage` from the OpenMediaVault Mini PC to an external backup drive using `robocopy`:

```powershell
robocopy "\\jhcsc-elib.local\nas_storage" "D:\JHCSC_NAS_Vault_Backup" *.pdf *.epub /MIR /R:2 /W:2
```

> **Warning:** Never run `robocopy /MIR` in the reverse direction from an empty local folder, as `/MIR` mirrors deletions onto the destination path.

---

## 2. Mini PC Power-Loss Auto-Recovery (BIOS)

Because campus power fluctuations can interrupt headless servers, configure the OpenMediaVault Mini PC (`OORTO AMD A6`) to boot automatically when AC electricity returns:

1. Press `DEL` or `F2` during Mini PC startup to enter BIOS Setup.
2. Navigate to **Chipset / South Bridge** -> **Restore AC Power Loss** (or **State After G3**).
3. Change the setting to **Power On** (*Always On*), save changes (`F10`), and test by unplugging and reconnecting AC power.

---

## 3. Storage Unavailable Fault

When a user or librarian sees the **Storage Unavailable** (`storage_unavailable.php`) screen, `checkNasStorageOnline()` detected that TCP port `445` on the NAS appliance did not respond within `350 ms`.

### Diagnostic Checklist

1. **Check Physical Power & LAN LED:** Confirm the Mini PC NAS is powered on and its Ethernet link light (`enp1s0`) is blinking on the router/switch.
2. **Test mDNS & SMB Reachability:** Run the following PowerShell diagnostics from the XAMPP host:
   ```powershell
   Resolve-DnsName jhcsc-elib.local
   Test-NetConnection -ComputerName jhcsc-elib.local -Port 445
   ```
3. **Clear Stale Cached IP (If Router Changed):** Run the following PowerShell command on the XAMPP server to delete the cached IPv4 file (`%TEMP%\jhcsc_nas_host_ip.cache`) so `resolvePhysicalNasHost()` refreshes its mDNS lookup immediately:
   ```powershell
   Remove-Item "$env:TEMP\jhcsc_nas_host_ip.cache" -Force -ErrorAction SilentlyContinue
   ```
4. **Verify OpenMediaVault SMB Service:** Open the OpenMediaVault workbench (`http://jhcsc-elib.local:8081`), go to **Services -> SMB/CIFS**, and confirm `nas_storage` is enabled.

---

## 4. Common Troubleshooting Reference

| Symptom / Error | Likely Root Cause | Resolution |
| :--- | :--- | :--- |
| **`Storage Unavailable` banner on Reader** | NAS Mini PC powered off, unplugged Ethernet cable, or blocked TCP port `445`. | Run the [Storage Unavailable Fault](#3-storage-unavailable-fault) checklist above. |
| **Database connection error (`SQLSTATE[HY000] [2002]`)** | MariaDB/MySQL service stopped in XAMPP Control Panel. | Start **MySQL** in XAMPP and verify port `3306` is free. |
| **Newly copied PDFs missing from catalog** | Files copied via SMB have not been indexed in the `ebooks` table yet. | Sign in to [Librarian & NAS Admin Guide](librarian-guide.md) and click **Sync from NAS**. |
| **Public domain `jhcsc-ebooks.site` unreachable** | Cloudflare tunnel or Apache port `8089` listener is stopped. | Re-run `Start-Public-Domain.bat` on the Layer 1 host. |
| **Garbled characters in Filipino book titles** | SQL dump imported without `utf8mb4` character set flag. | Re-import using `--default-character-set=utf8mb4` as shown in [Installation & Configuration](installation.md). |
