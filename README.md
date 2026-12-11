# Yabez G – Personal Portfolio & Resume Website

A responsive, modern developer portfolio and resume website built with **HTML5**, **CSS3**, **Bootstrap 5**, **JavaScript**, and **EmailJS**.

## Project Structure

```text
my-portfolio/
├── index.html          # Main portfolio & resume webpage
├── 404.html            # Custom 404 error page (used automatically by Vercel/Netlify)
├── style.css           # Dark/light theme styles, glassmorphism cards, responsive & print CSS
├── script.js           # EmailJS integration, theme toggle, edit mode, scroll reveal & form validation
├── README.md           # Setup, EmailJS configuration, and deployment guide
└── images/
    ├── profile.jpg     # Profile portrait photo
    ├── project1.jpg    # Soil Stress Monitoring System illustration
    ├── project2.jpg    # AI-Driven Public Transport Tracking & ETA Prediction illustration
    └── project3.jpg    # Smart Price Comparison Application illustration
```

---

## 1. How to Configure EmailJS (Send Form Messages to Gmail)

Messages submitted in the **Let's Connect** form are delivered directly to `yabez2006@gmail.com` using EmailJS.

1. Visit [https://www.emailjs.com/](https://www.emailjs.com/) and create a free account.
2. **Connect Gmail Service**:
   - In the EmailJS dashboard, go to **Email Services** → **Add New Service** → select **Gmail**.
   - Authorize `yabez2006@gmail.com` and copy the generated **Service ID** (e.g., `service_xxxxxxx`).
3. **Create an Email Template**:
   - Go to **Email Templates** → **Create New Template**.
   - Set **To Email** to `yabez2006@gmail.com` (or `{{to_email}}`).
   - Set **Reply To** to `{{from_email}}`.
   - Set **Subject** to `[Portfolio Contact] {{subject}}`.
   - Use these template variables in the email body:
     ```text
     New message from your portfolio website:

     Name: {{from_name}}
     Email: {{from_email}}
     Subject: {{subject}}
     Submitted At: {{submitted_at}}

     Message:
     {{message}}
     ```
   - Save the template and copy the **Template ID** (e.g., `template_xxxxxxx`).
4. **Copy Your Public Key**:
   - Go to **Account** → **General** (or API Keys) and copy your **Public Key**.
5. **Update `script.js`**:
   Open `script.js` and replace the placeholders in `EMAILJS_CONFIG`:
   ```js
   const EMAILJS_CONFIG = {
     serviceId: "YOUR_EMAILJS_SERVICE_ID",
     templateId: "YOUR_EMAILJS_TEMPLATE_ID",
     publicKey: "YOUR_EMAILJS_PUBLIC_KEY",
     recipientEmail: "yabez2006@gmail.com"
   };
   ```

> **Security Note:** EmailJS Public Keys are safe to use in frontend code. Never place Gmail passwords or private OAuth tokens in any client-side file.

---

## 2. Admin Login & Customizing Your Details

### Using Admin Mode in the Browser
1. Scroll to the footer and click **Admin Login**.
2. Sign in with the starter credentials:
   - **Username:** `admin`
   - **Passcode:** `yabez2026`
3. Once signed in, the **Admin Bar** appears at the bottom of the screen:
   - **Inline Edit: ON/OFF** — Click any highlighted headline, bio, education item, skill pill, project title/description, achievement, or contact detail on the page to edit it live.
   - **Edit URLs & Passcode** — Update your GitHub URL, LinkedIn URL, and each project's GitHub & Live Demo URLs, or set a custom Admin Passcode.
   - **Logout** — Exits Admin mode while keeping your edited details displayed live on the webpage.

> **Important Note on Static Hosting:** Because this portfolio is a pure client-side static website (without a backend database), edits made via **Admin Login** are saved in your browser's `localStorage`. To publish permanent updates for all visitors on Vercel or Netlify, also update the corresponding text/links in `index.html`.

### Profile Photo
- Replace `images/profile.jpg` with another portrait photo anytime using the same filename.

---

## 3. How to Run Locally

Because this site uses pure HTML, CSS, and JavaScript, no build step is required:

1. **Quick Preview**: Double-click `my-portfolio/index.html` to open it in your browser.
2. **Recommended Local Server** (for cleanest routing and testing):
   - Using VS Code **Live Server**: Right-click `index.html` → **Open with Live Server**.
   - Or using Python from inside `my-portfolio/`:
     ```bash
     python -m http.server 5500
     ```
     Then open `http://localhost:5500`.

---

## 4. How to Deploy (Vercel or Netlify)

### Option A: Deploy to Netlify (Drag & Drop or Git)
1. Go to [https://app.netlify.com/](https://app.netlify.com/) and sign in.
2. **Drag & Drop**: Drag the entire `my-portfolio/` folder onto the Netlify **Sites** dropzone.
3. **Git Deployment**: Push `my-portfolio/` to GitHub, select **Add new site → Import an existing project**, set **Publish directory** to `my-portfolio` (or `.` if the repo root is `my-portfolio`), and leave the build command blank.
4. Netlify automatically serves `404.html` for unknown routes.

### Option B: Deploy to Vercel
1. Go to [https://vercel.com/](https://vercel.com/) and sign in.
2. Click **Add New → Project** and import your GitHub repository (or install the Vercel CLI and run `vercel` inside `my-portfolio/`).
3. Set **Framework Preset** to **Other** and **Root Directory** to `my-portfolio` (if nested).
4. Click **Deploy** — Vercel gives you an HTTPS production URL and automatically serves `404.html` on missing routes.
