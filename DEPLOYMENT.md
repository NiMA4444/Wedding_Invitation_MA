# PHP & MySQL Web Hosting Deployment Guide
## Mahela & Aloka Wedding Invitation

This project is 100% production-ready for any PHP & MySQL hosting environment (such as **cPanel, Hostinger, InfinityFree, Namecheap, GoDaddy**, etc.).

---

### Step 1: Upload Files
Upload all files and folders in this directory to your web server's public folder (usually `public_html`, `htdocs`, or `www`):
- `index.html`
- `db.php`
- `process-rsvp.php`
- `view-rsvps.php`
- `wedding_rsvp_db.sql`
- `css/`
- `js/`
- `image/`
- `audio/`
- `video/`
- `data/`

*Tip: You can compress everything into a `.zip` file on your computer, upload it via your hosting File Manager, and click "Extract".*

---

### Step 2: Create MySQL Database
1. Go to your hosting control panel (e.g. cPanel -> **MySQL Databases** or hosting Database Manager).
2. Create a new Database (e.g. `yourprefix_wedding_db`).
3. Create a new MySQL User and strong Password.
4. Add the User to the Database and grant **ALL PRIVILEGES**.

---

### Step 3: Import Database Table
1. Open **phpMyAdmin** from your hosting control panel.
2. Select your newly created database from the left sidebar.
3. Click on the **Import** tab at the top.
4. Click **Choose File** and select `wedding_rsvp_db.sql`.
5. Click **Go / Import**. The `rsvps` table will be created instantly.

---

### Step 4: Configure Database Connection
Open `db.php` in your hosting File Manager editor and update lines 12–16 with your hosting database credentials:

```php
define('DB_HOST', 'localhost');          // usually 'localhost' (or SQL hostname provided by host)
define('DB_PORT', '3306');
define('DB_NAME', 'your_db_name');       // your database name
define('DB_USER', 'your_db_user');       // your database username
define('DB_PASS', 'your_db_password');   // your database password
```

---

### Step 5: Test & Live URLs
1. **Public Wedding Invitation:**  
   `https://yourdomain.com/` (or `https://yourdomain.com/weddinginvitation/`)
2. **RSVP Guest List Dashboard (For Couple):**  
   `https://yourdomain.com/view-rsvps.php`
   *(From here you can view all RSVPs, stats, WhatsApp links, and export to Excel/CSV).*
