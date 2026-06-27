/**
 * ═══════════════════════════════════════════════════════
 * ADVANCED REGISTRATION SYSTEM — SCRIPT
 * Handles: validation, dark mode, progress, strength
 *          meter, character counter, success modal, etc.
 * ═══════════════════════════════════════════════════════
 */

/* ─────────────────────────────────────────────────────
   1. CONSTANTS & CONFIGURATION
───────────────────────────────────────────────────── */

/** Regex patterns used across validation functions */
const REGEX = {
  fullName:   /^[A-Za-z\s]+$/,           // Only letters + spaces
  email:      /^[^\s@]+@[^\s@]+\.[^\s@]+$/, // Standard email
  phone:      /^\d{10}$/,                // Exactly 10 digits
  upperCase:  /[A-Z]/,
  lowerCase:  /[a-z]/,
  number:     /[0-9]/,
  special:    /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/,
};

/**
 * Phone numbers that look valid by digit-count but are
 * semantically invalid (all-same, sequential runs, etc.)
 */
const INVALID_PHONES = new Set([
  "0000000000","1111111111","2222222222","3333333333",
  "4444444444","5555555555","6666666666","7777777777",
  "8888888888","9999999999","1234567890","0987654321",
  "1231231231","1230000000","0000000001",
]);

/** Country list loaded once at startup */
const COUNTRIES = [
  "Afghanistan","Albania","Algeria","Andorra","Angola","Argentina",
  "Armenia","Australia","Austria","Azerbaijan","Bahamas","Bahrain",
  "Bangladesh","Belarus","Belgium","Belize","Benin","Bhutan","Bolivia",
  "Bosnia and Herzegovina","Botswana","Brazil","Brunei","Bulgaria",
  "Burkina Faso","Burundi","Cambodia","Cameroon","Canada","Chad","Chile",
  "China","Colombia","Congo","Costa Rica","Croatia","Cuba","Cyprus",
  "Czech Republic","Denmark","Djibouti","Dominican Republic","Ecuador",
  "Egypt","El Salvador","Estonia","Ethiopia","Fiji","Finland","France",
  "Gabon","Gambia","Georgia","Germany","Ghana","Greece","Guatemala",
  "Guinea","Haiti","Honduras","Hungary","Iceland","India","Indonesia",
  "Iran","Iraq","Ireland","Israel","Italy","Jamaica","Japan","Jordan",
  "Kazakhstan","Kenya","Kuwait","Kyrgyzstan","Laos","Latvia","Lebanon",
  "Lesotho","Liberia","Libya","Liechtenstein","Lithuania","Luxembourg",
  "Madagascar","Malawi","Malaysia","Maldives","Mali","Malta","Mauritania",
  "Mauritius","Mexico","Moldova","Monaco","Mongolia","Montenegro","Morocco",
  "Mozambique","Myanmar","Namibia","Nepal","Netherlands","New Zealand",
  "Nicaragua","Niger","Nigeria","North Korea","North Macedonia","Norway",
  "Oman","Pakistan","Palestine","Panama","Papua New Guinea","Paraguay",
  "Peru","Philippines","Poland","Portugal","Qatar","Romania","Russia",
  "Rwanda","Saudi Arabia","Senegal","Serbia","Sierra Leone","Singapore",
  "Slovakia","Slovenia","Somalia","South Africa","South Korea","South Sudan",
  "Spain","Sri Lanka","Sudan","Sweden","Switzerland","Syria","Taiwan",
  "Tajikistan","Tanzania","Thailand","Togo","Trinidad and Tobago","Tunisia",
  "Turkey","Turkmenistan","Uganda","Ukraine","United Arab Emirates",
  "United Kingdom","United States","Uruguay","Uzbekistan","Venezuela",
  "Vietnam","Yemen","Zambia","Zimbabwe",
];

/** IDs of all validated form fields (used for progress calc) */
const FIELD_IDS = [
  "fullName","email","phone","dob",
  "gender","country","password","confirmPassword","terms",
];

/* ─────────────────────────────────────────────────────
   2. DOM REFERENCES
───────────────────────────────────────────────────── */
const form          = document.getElementById("registrationForm");
const submitBtn     = document.getElementById("submitBtn");
const resetBtn      = document.getElementById("resetBtn");
const progressBar   = document.getElementById("progressBar");
const progressPct   = document.getElementById("progressPct");
const themeToggle   = document.getElementById("themeToggle");
const themeIcon     = document.getElementById("themeIcon");
const strengthMeter = document.getElementById("strengthMeter");
const strengthLabel = document.getElementById("strengthLabel");
const pwdChecklist  = document.getElementById("pwdChecklist");
const successModal  = new bootstrap.Modal(document.getElementById("successModal"));

/* ─────────────────────────────────────────────────────
   3. INITIALISATION
───────────────────────────────────────────────────── */

/** Populate <select id="country"> with country options */
function populateCountries() {
  const select = document.getElementById("country");
  const fragment = document.createDocumentFragment();

  COUNTRIES.forEach(name => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    fragment.appendChild(option);
  });

  select.appendChild(fragment);
}

/**
 * Restore the saved theme from localStorage (if any).
 * Defaults to light mode.
 */
function initTheme() {
  const saved = localStorage.getItem("registrationTheme") || "light";
  applyTheme(saved);
}

/** Called on DOMContentLoaded */
function init() {
  populateCountries();
  initTheme();
  attachEventListeners();
  updateProgress();     // Start at 0%
}

/* ─────────────────────────────────────────────────────
   4. THEME (DARK / LIGHT MODE)
───────────────────────────────────────────────────── */

/**
 * Apply a theme by updating <html data-theme="...">
 * and the toggle button icon.
 * @param {"light"|"dark"} theme
 */
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeIcon.className = theme === "dark"
    ? "bi bi-sun-fill"
    : "bi bi-moon-stars-fill";
  localStorage.setItem("registrationTheme", theme);
}

/** Toggle between dark and light */
function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
}

/* ─────────────────────────────────────────────────────
   5. VALIDATION HELPERS
───────────────────────────────────────────────────── */

/**
 * Mark a field group as having an error.
 * @param {string} id   - The <input> / <select> id
 * @param {string} msg  - Error message text
 */
function showError(id, msg) {
  const group = document.getElementById(`group-${id}`);
  const errEl = document.getElementById(`${id}-error`);
  if (!group || !errEl) return;

  group.classList.remove("has-success");
  group.classList.add("has-error");
  errEl.textContent = msg;
}

/**
 * Mark a field group as valid.
 * @param {string} id
 */
function showSuccess(id) {
  const group = document.getElementById(`group-${id}`);
  const errEl = document.getElementById(`${id}-error`);
  if (!group) return;

  group.classList.remove("has-error");
  group.classList.add("has-success");
  if (errEl) errEl.textContent = "";
}

/**
 * Clear a field group's validation state.
 * @param {string} id
 */
function clearState(id) {
  const group = document.getElementById(`group-${id}`);
  const errEl = document.getElementById(`${id}-error`);
  if (group) group.classList.remove("has-error", "has-success");
  if (errEl) errEl.textContent = "";
}

/**
 * Get trimmed value of a field.
 * @param {string} id
 * @returns {string}
 */
function val(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : "";
}

/* ─────────────────────────────────────────────────────
   6. INDIVIDUAL FIELD VALIDATORS
   Each returns true if valid, false otherwise.
───────────────────────────────────────────────────── */

/**
 * Validate Full Name:
 * - Required
 * - Min 5 chars
 * - Only letters and spaces
 */
function validateFullName(showFeedback = true) {
  const v = val("fullName");

  if (!v) {
    if (showFeedback) showError("fullName", "Full name is required.");
    return false;
  }
  if (v.length < 5) {
    if (showFeedback) showError("fullName", "Name must be at least 5 characters.");
    return false;
  }
  if (!REGEX.fullName.test(v)) {
    if (showFeedback) showError("fullName", "Only letters and spaces are allowed.");
    return false;
  }

  if (showFeedback) showSuccess("fullName");
  return true;
}

/**
 * Validate Email:
 * - Required
 * - Must contain @
 * - Must match email regex
 */
function validateEmail(showFeedback = true) {
  const v = val("email");

  if (!v) {
    if (showFeedback) showError("email", "Email address is required.");
    return false;
  }
  if (!v.includes("@")) {
    if (showFeedback) showError("email", "Email must contain the @ symbol.");
    return false;
  }
  if (!REGEX.email.test(v)) {
    if (showFeedback) showError("email", "Please enter a valid email address (e.g. user@example.com).");
    return false;
  }

  if (showFeedback) showSuccess("email");
  return true;
}

/**
 * Validate Phone:
 * - Required
 * - Exactly 10 digits (numeric only)
 * - Not in the INVALID_PHONES blacklist
 */
function validatePhone(showFeedback = true) {
  const v = val("phone");

  if (!v) {
    if (showFeedback) showError("phone", "Phone number is required.");
    return false;
  }
  if (!/^\d+$/.test(v)) {
    if (showFeedback) showError("phone", "Phone number must contain only digits.");
    return false;
  }
  if (!REGEX.phone.test(v)) {
    if (showFeedback) showError("phone", "Phone number must be exactly 10 digits.");
    return false;
  }
  if (INVALID_PHONES.has(v)) {
    if (showFeedback) showError("phone", "Please enter a valid, real phone number.");
    return false;
  }

  if (showFeedback) showSuccess("phone");
  return true;
}

/**
 * Validate Date of Birth:
 * - Required
 * - Must be in the past
 * - User must be at least 13 years old
 * - User must be at most 120 years old
 */
function validateDOB(showFeedback = true) {
  const v = val("dob");

  if (!v) {
    if (showFeedback) showError("dob", "Date of birth is required.");
    return false;
  }

  const dob  = new Date(v);
  const now  = new Date();

  if (dob >= now) {
    if (showFeedback) showError("dob", "Date of birth must be in the past.");
    return false;
  }

  // Age in years (approximate)
  const ageMs   = now - dob;
  const ageYears = ageMs / (1000 * 60 * 60 * 24 * 365.25);

  if (ageYears < 13) {
    if (showFeedback) showError("dob", "You must be at least 13 years old to register.");
    return false;
  }
  if (ageYears > 120) {
    if (showFeedback) showError("dob", "Please enter a valid date of birth.");
    return false;
  }

  if (showFeedback) showSuccess("dob");
  return true;
}

/**
 * Validate Gender: required selection
 */
function validateGender(showFeedback = true) {
  const v = val("gender");
  if (!v) {
    if (showFeedback) showError("gender", "Please select your gender.");
    return false;
  }
  if (showFeedback) showSuccess("gender");
  return true;
}

/**
 * Validate Country: required selection
 */
function validateCountry(showFeedback = true) {
  const v = val("country");
  if (!v) {
    if (showFeedback) showError("country", "Please select your country.");
    return false;
  }
  if (showFeedback) showSuccess("country");
  return true;
}

/**
 * Validate Password:
 * - Required
 * - Min 8 characters
 * - Not "password" (case-insensitive)
 * - Not equal to Full Name (case-insensitive)
 * - Must contain uppercase, lowercase, digit, special char
 */
function validatePassword(showFeedback = true) {
  const v    = val("password");
  const name = val("fullName").toLowerCase();

  if (!v) {
    if (showFeedback) showError("password", "Password is required.");
    return false;
  }
  if (v.length < 8) {
    if (showFeedback) showError("password", "Password must be at least 8 characters.");
    return false;
  }
  if (v.toLowerCase() === "password") {
    if (showFeedback) showError("password", '"password" is not allowed as your password.');
    return false;
  }
  if (name && v.toLowerCase() === name) {
    if (showFeedback) showError("password", "Password cannot be the same as your name.");
    return false;
  }
  if (!REGEX.upperCase.test(v)) {
    if (showFeedback) showError("password", "Add at least one uppercase letter (A–Z).");
    return false;
  }
  if (!REGEX.lowerCase.test(v)) {
    if (showFeedback) showError("password", "Add at least one lowercase letter (a–z).");
    return false;
  }
  if (!REGEX.number.test(v)) {
    if (showFeedback) showError("password", "Add at least one number (0–9).");
    return false;
  }
  if (!REGEX.special.test(v)) {
    if (showFeedback) showError("password", "Add at least one special character (!@#$…).");
    return false;
  }

  if (showFeedback) showSuccess("password");
  return true;
}

/**
 * Validate Confirm Password: must exactly match password
 */
function validateConfirmPassword(showFeedback = true) {
  const p  = document.getElementById("password").value;
  const cp = document.getElementById("confirmPassword").value;

  if (!cp) {
    if (showFeedback) showError("confirmPassword", "Please confirm your password.");
    return false;
  }
  if (p !== cp) {
    if (showFeedback) showError("confirmPassword", "Passwords do not match.");
    return false;
  }

  if (showFeedback) showSuccess("confirmPassword");
  return true;
}

/**
 * Validate Terms checkbox: must be checked
 */
function validateTerms(showFeedback = true) {
  const checked = document.getElementById("terms").checked;
  if (!checked) {
    if (showFeedback) showError("terms", "You must accept the Terms & Conditions to proceed.");
    return false;
  }
  if (showFeedback) showSuccess("terms");
  return true;
}

/* ─────────────────────────────────────────────────────
   7. FULL-FORM VALIDATION (called on submit)
───────────────────────────────────────────────────── */

/**
 * Run all validators. Returns true if every field passes.
 * All failures are shown simultaneously.
 */
function validateAll() {
  const results = [
    validateFullName(),
    validateEmail(),
    validatePhone(),
    validateDOB(),
    validateGender(),
    validateCountry(),
    validatePassword(),
    validateConfirmPassword(),
    validateTerms(),
  ];

  // true only when every element is true
  return results.every(r => r === true);
}

/* ─────────────────────────────────────────────────────
   8. PASSWORD STRENGTH METER
───────────────────────────────────────────────────── */

/**
 * Calculate a 0–4 strength score for a password.
 * Each passing rule adds 1 point.
 * @param {string} pwd
 * @returns {number} 0 = none, 1 = weak, 2 = fair, 3 = good, 4 = strong
 */
function calcStrength(pwd) {
  if (!pwd) return 0;
  let score = 0;

  const checks = [
    pwd.length >= 8,
    REGEX.upperCase.test(pwd) && REGEX.lowerCase.test(pwd),
    REGEX.number.test(pwd),
    REGEX.special.test(pwd),
  ];

  checks.forEach(c => { if (c) score++; });
  return score;
}

/** Level labels and CSS class names for each score */
const STRENGTH_LEVELS = [
  null,
  { label: "Weak",   cls: "strength-weak"   },
  { label: "Fair",   cls: "strength-fair"   },
  { label: "Good",   cls: "strength-good"   },
  { label: "Strong", cls: "strength-strong" },
];

/**
 * Update the strength meter UI whenever the password changes.
 */
function updateStrengthMeter() {
  const pwd   = document.getElementById("password").value;
  const score = calcStrength(pwd);

  if (!pwd) {
    strengthMeter.classList.remove("visible");
    pwdChecklist.classList.remove("visible");
    strengthMeter.className = "strength-meter";
    return;
  }

  strengthMeter.classList.add("visible");
  pwdChecklist.classList.add("visible");

  // Remove all level classes, then apply the current one
  const allCls = ["strength-weak","strength-fair","strength-good","strength-strong"];
  allCls.forEach(c => strengthMeter.classList.remove(c));

  if (score > 0) {
    const level = STRENGTH_LEVELS[score];
    strengthMeter.classList.add(level.cls);
    strengthLabel.textContent = level.label;
  } else {
    strengthLabel.textContent = "";
  }

  // Update checklist items
  updateChecklist(pwd);
}

/**
 * Update each checklist item (pass / fail) based on current password.
 * @param {string} pwd
 */
function updateChecklist(pwd) {
  const rules = [
    { id: "chk-len",   test: pwd.length >= 8 },
    { id: "chk-upper", test: REGEX.upperCase.test(pwd) },
    { id: "chk-lower", test: REGEX.lowerCase.test(pwd) },
    { id: "chk-num",   test: REGEX.number.test(pwd) },
    { id: "chk-spec",  test: REGEX.special.test(pwd) },
  ];

  rules.forEach(({ id, test }) => {
    const li = document.getElementById(id);
    if (!li) return;
    li.classList.toggle("pass", test);
  });
}

/* ─────────────────────────────────────────────────────
   9. CHARACTER COUNTER (Full Name)
───────────────────────────────────────────────────── */

/**
 * Update the character counter for the Full Name field.
 * Turns orange near the limit, red at the limit.
 */
function updateCharCounter() {
  const input   = document.getElementById("fullName");
  const counter = document.getElementById("fullName-counter");
  if (!input || !counter) return;

  const len = input.value.length;
  const max = parseInt(input.getAttribute("maxlength"), 10) || 60;

  counter.textContent = `${len} / ${max}`;
  counter.classList.remove("near-limit", "at-limit");

  if (len >= max) {
    counter.classList.add("at-limit");
  } else if (len >= max * 0.85) {
    counter.classList.add("near-limit");
  }
}

/* ─────────────────────────────────────────────────────
   10. FORM PROGRESS BAR
───────────────────────────────────────────────────── */

/**
 * Check if a field currently holds a valid value (silently,
 * without triggering error UI).
 * @param {string} id
 * @returns {boolean}
 */
function isFieldComplete(id) {
  switch (id) {
    case "fullName":        return validateFullName(false);
    case "email":           return validateEmail(false);
    case "phone":           return validatePhone(false);
    case "dob":             return validateDOB(false);
    case "gender":          return validateGender(false);
    case "country":         return validateCountry(false);
    case "password":        return validatePassword(false);
    case "confirmPassword": return validateConfirmPassword(false);
    case "terms":           return document.getElementById("terms").checked;
    default:                return false;
  }
}

/**
 * Recalculate overall completion percentage and update
 * the progress bar and its label.
 */
function updateProgress() {
  const total    = FIELD_IDS.length;
  const done     = FIELD_IDS.filter(isFieldComplete).length;
  const pct      = Math.round((done / total) * 100);

  progressBar.style.width = `${pct}%`;
  progressBar.setAttribute("aria-valuenow", pct);
  progressPct.textContent = `${pct}%`;
}

/* ─────────────────────────────────────────────────────
   11. SHOW / HIDE PASSWORD TOGGLES
───────────────────────────────────────────────────── */

/**
 * Toggle password field visibility.
 * @param {string} inputId   - ID of the <input type="password">
 * @param {string} iconId    - ID of the <i> icon element
 */
function togglePasswordVisibility(inputId, iconId) {
  const input = document.getElementById(inputId);
  const icon  = document.getElementById(iconId);
  if (!input || !icon) return;

  if (input.type === "password") {
    input.type = "text";
    icon.classList.replace("bi-eye-fill", "bi-eye-slash-fill");
    icon.closest("button").setAttribute("aria-label", "Hide password");
  } else {
    input.type = "password";
    icon.classList.replace("bi-eye-slash-fill", "bi-eye-fill");
    icon.closest("button").setAttribute("aria-label", "Show password");
  }
}

/* ─────────────────────────────────────────────────────
   12. FORM SUBMISSION
───────────────────────────────────────────────────── */

/**
 * Handle form submit:
 * 1. Prevent default browser submission
 * 2. Run all validations
 * 3. Show a loading spinner briefly
 * 4. On success, open the summary modal
 */
function handleSubmit(event) {
  event.preventDefault();

  const isValid = validateAll();
  updateProgress();

  if (!isValid) {
    // Scroll to first error
    const firstError = form.querySelector(".has-error");
    if (firstError) firstError.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  // ── Show loading spinner ──
  const btnText    = submitBtn.querySelector(".btn-text");
  const btnSpinner = submitBtn.querySelector(".btn-spinner");
  btnText.classList.add("d-none");
  btnSpinner.classList.remove("d-none");
  submitBtn.disabled = true;

  // Simulate async processing (1.5 s)
  setTimeout(() => {
    btnText.classList.remove("d-none");
    btnSpinner.classList.add("d-none");
    submitBtn.disabled = false;

    openSuccessModal();
  }, 1500);
}

/* ─────────────────────────────────────────────────────
   13. SUCCESS MODAL — BUILD SUMMARY
───────────────────────────────────────────────────── */

/**
 * Populate the success modal with the user's submitted data,
 * then show the modal.
 */
function openSuccessModal() {
  const dob     = document.getElementById("dob").value;
  const dobFmt  = dob ? new Date(dob + "T00:00:00").toLocaleDateString("en-US", { year:"numeric", month:"long", day:"numeric" }) : "—";

  const summaryFields = [
    { label: "Full Name",    value: val("fullName") || "—" },
    { label: "Email",        value: val("email")    || "—" },
    { label: "Phone",        value: val("phone")    || "—" },
    { label: "Date of Birth",value: dobFmt },
    { label: "Gender",       value: capitalise(val("gender")) || "—" },
    { label: "Country",      value: val("country")  || "—" },
  ];

  const container = document.getElementById("summaryContent");
  container.innerHTML = summaryFields.map(({ label, value }) => `
    <div class="summary-item">
      <div class="summary-label">${label}</div>
      <div class="summary-value">${escapeHtml(value)}</div>
    </div>
  `).join("");

  successModal.show();

  // Reset form after modal closes
  document.getElementById("successModal").addEventListener("hidden.bs.modal", resetForm, { once: true });
}

/* ─────────────────────────────────────────────────────
   14. RESET FORM
───────────────────────────────────────────────────── */

/**
 * Clear all field values, validation states, and UI widgets.
 * Called by the Reset button and after the modal closes.
 */
function resetForm() {
  form.reset();

  // Clear all validation states
  FIELD_IDS.forEach(clearState);

  // Also clear the password-group states manually
  clearState("password");
  clearState("confirmPassword");

  // Hide strength meter & checklist
  strengthMeter.classList.remove("visible");
  strengthMeter.className = "strength-meter";
  strengthLabel.textContent = "";
  pwdChecklist.classList.remove("visible");

  // Reset character counter
  document.getElementById("fullName-counter").textContent = "0 / 60";
  document.getElementById("fullName-counter").classList.remove("near-limit","at-limit");

  // Reset progress
  updateProgress();
}

/* ─────────────────────────────────────────────────────
   15. EVENT LISTENERS
───────────────────────────────────────────────────── */

/**
 * Attach all event listeners to the DOM.
 * Kept in one function for clarity and easy auditing.
 */
function attachEventListeners() {

  // ── Form Submit ──
  form.addEventListener("submit", handleSubmit);

  // ── Reset Button ──
  resetBtn.addEventListener("click", resetForm);

  // ── Theme Toggle ──
  themeToggle.addEventListener("click", toggleTheme);

  // ── Password Show/Hide ──
  document.getElementById("togglePassword").addEventListener("click", () => {
    togglePasswordVisibility("password", "togglePasswordIcon");
  });
  document.getElementById("toggleConfirm").addEventListener("click", () => {
    togglePasswordVisibility("confirmPassword", "toggleConfirmIcon");
  });

  // ── Real-time: Full Name ──
  document.getElementById("fullName").addEventListener("input", () => {
    updateCharCounter();
    validateFullName();
    updateProgress();
    // Re-validate password if name changes (name ≠ password rule)
    if (val("password")) validatePassword();
  });

  // ── Real-time: Email ──
  document.getElementById("email").addEventListener("input", () => {
    validateEmail();
    updateProgress();
  });

  // ── Real-time: Phone (digits only — strip non-numeric on the fly) ──
  document.getElementById("phone").addEventListener("input", (e) => {
    e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10);
    validatePhone();
    updateProgress();
  });

  // ── Real-time: Date of Birth ──
  document.getElementById("dob").addEventListener("change", () => {
    validateDOB();
    updateProgress();
  });

  // ── Real-time: Gender ──
  document.getElementById("gender").addEventListener("change", () => {
    validateGender();
    updateProgress();
  });

  // ── Real-time: Country ──
  document.getElementById("country").addEventListener("change", () => {
    validateCountry();
    updateProgress();
  });

  // ── Real-time: Password ──
  document.getElementById("password").addEventListener("input", () => {
    updateStrengthMeter();
    validatePassword();
    // Also re-validate confirm if already touched
    if (document.getElementById("confirmPassword").value) {
      validateConfirmPassword();
    }
    updateProgress();
  });

  // ── Real-time: Confirm Password ──
  document.getElementById("confirmPassword").addEventListener("input", () => {
    validateConfirmPassword();
    updateProgress();
  });

  // ── Real-time: Terms checkbox ──
  document.getElementById("terms").addEventListener("change", () => {
    validateTerms();
    updateProgress();
  });
}

/* ─────────────────────────────────────────────────────
   16. UTILITY FUNCTIONS
───────────────────────────────────────────────────── */

/**
 * Capitalise the first letter of each word.
 * @param {string} str
 * @returns {string}
 */
function capitalise(str) {
  if (!str) return "";
  return str
    .split("-")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/**
 * Escape HTML to prevent XSS when inserting user data into the DOM.
 * @param {string} unsafe
 * @returns {string}
 */
function escapeHtml(unsafe) {
  return String(unsafe)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/* ─────────────────────────────────────────────────────
   17. BOOTSTRAP MODAL: Accept Terms → auto-check box
───────────────────────────────────────────────────── */
document.getElementById("acceptTermsBtn").addEventListener("click", () => {
  const cb = document.getElementById("terms");
  cb.checked = true;
  validateTerms();
  updateProgress();
});

/* ─────────────────────────────────────────────────────
   ENTRY POINT
───────────────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", init);
