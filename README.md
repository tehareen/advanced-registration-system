# Advanced User Registration & Validation System

A production-quality, fully client-side registration form built with HTML5, CSS3, Bootstrap 5 and Vanilla JavaScript — no jQuery or external JS libraries.

---

## Project Structure

```
project/
├── index.html      ← Semantic markup, Bootstrap 5, Bootstrap Icons
├── style.css       ← Custom design system, dark/light mode, animations
├── script.js       ← All validation logic, event handling, DOM manipulation
├── assets/         ← (Place any custom images/icons here)
└── README.md       ← This file
```

---

## Features

| Feature | Details |
|---------|---------|
| Real-time validation | `input` / `change` events fire per-field as the user types |
| Submit validation | Full pass over all fields on `form submit` |
| Dark / Light mode | Toggled by button; persisted in `localStorage` |
| Password strength meter | 4-segment bar (Weak → Fair → Good → Strong) |
| Password requirements checklist | Live tick/cross per rule |
| Character counter | Full Name — turns orange > 85%, red at limit |
| Progress bar | Updates per field completion (9 fields = 11.1% each) |
| Loading spinner | 1.5 s simulated async on valid submit |
| Success modal | Animated SVG checkmark; displays all entered data |
| Terms modal | Opens from inline link; "I Understand" auto-checks the box |
| Show/Hide password | Toggle for both Password and Confirm Password |
| Reset button | Clears all fields and validation state |
| Responsive | Mobile-first, tested down to 320 px |
| Accessible | ARIA labels, live regions, keyboard navigation |

---

## Validation Rules Explained

### Full Name
| Rule | Detail |
|------|--------|
| Required | Cannot be empty |
| Min 5 chars | Rejects single words like "Ada" |
| Letters + spaces only | Regex `/^[A-Za-z\s]+$/` — blocks digits and special characters |

### Email
| Rule | Detail |
|------|--------|
| Required | Cannot be empty |
| Contains `@` | Checked before regex for a specific error message |
| Valid format | Regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` |

### Phone
| Rule | Detail |
|------|--------|
| Required | Cannot be empty |
| Digits only | Non-numeric characters are stripped live on `input` |
| Exactly 10 digits | Regex `/^\d{10}$/` |
| Semantic validity | Blacklist of patterns: `0000000000`, `1234567890`, all-same-digit numbers, etc. |

### Date of Birth
| Rule | Detail |
|------|--------|
| Required | Cannot be empty |
| Past date | Must be before today |
| Age ≥ 13 | COPPA-style minimum age check |
| Age ≤ 120 | Rejects obviously invalid years |

### Gender & Country
Both are required select fields — validation fires on `change`.

### Password
| Rule | Detail |
|------|--------|
| Required | Cannot be empty |
| Min 8 characters | Length check |
| Not "password" | Case-insensitive comparison |
| Not equal to name | `pwd.toLowerCase() === fullName.toLowerCase()` |
| Uppercase letter | Regex `/[A-Z]/` |
| Lowercase letter | Regex `/[a-z]/` |
| Digit | Regex `/[0-9]/` |
| Special character | Regex `/[!@#$%^&*…]/` |

Strength score = number of rule groups that pass (0–4 → none/weak/fair/good/strong).

### Confirm Password
Must **exactly** match the `password` field value (strict `===`).

### Terms & Conditions
Checkbox must be checked. Accepting via the modal auto-checks it.

---

## Run Locally

No build tools or server required — just open the file:

```bash
# Option A — open directly in browser
open index.html          # macOS
start index.html         # Windows
xdg-open index.html      # Linux

# Option B — local dev server (avoids any file:// quirks)
npx serve .              # requires Node.js
# or
python -m http.server 8080
```

Then visit `http://localhost:8080` (or `http://localhost:3000` with `serve`).

---

## Deploy to GitHub Pages

1. **Create a GitHub repo** and push the project files:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Advanced Registration System"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```

2. **Enable Pages**:
   - GitHub repo → **Settings** → **Pages**
   - Source: `Deploy from a branch`
   - Branch: `main` / root (`/`)
   - Click **Save**

3. Your site will be live at:
   `https://<your-username>.github.io/<repo-name>/`

---

## Deploy to Netlify

### Drag-and-Drop (quickest)
1. Go to [netlify.com](https://netlify.com) → log in.
2. Drag the entire `project/` folder onto the **"Deploy manually"** area on your team dashboard.
3. Netlify assigns a random URL — click **"Site settings"** to rename it.

### CLI deploy
```bash
npm install -g netlify-cli
netlify login
netlify deploy --dir . --prod
```

### Git-connected deploy (auto-deploys on push)
1. Netlify → **Add new site** → **Import an existing project** → connect GitHub.
2. Select your repo; set **Publish directory** to `.` (or `project/`).
3. Click **Deploy site**. Every `git push` triggers a new deploy automatically.

---

## Tech Stack

- **HTML5** — Semantic elements, ARIA attributes, `novalidate` form
- **CSS3** — Custom properties, `backdrop-filter`, keyframe animations, `clamp()`
- **Bootstrap 5.3** — Grid, modal, spinner (CSS + JS bundle via CDN)
- **Bootstrap Icons 1.11** — Icon font via CDN
- **Vanilla JavaScript (ES6+)** — Classes, `const`/`let`, arrow functions, template literals, `Set`, `Map`, destructuring

---

## Code Quality Notes

- **No code duplication** — generic `showError` / `showSuccess` / `clearState` helpers
- **Reusable validators** — each field function accepts a `showFeedback` flag so it can run silently for the progress bar
- **XSS-safe** — all user data inserted into the DOM via `escapeHtml()`
- **Accessible** — `aria-describedby`, `role="alert"`, `aria-live="polite"`, keyboard-navigable
- **Theme persisted** — `localStorage` key `registrationTheme`

---

*Built as a frontend internship portfolio project — June 2025*
