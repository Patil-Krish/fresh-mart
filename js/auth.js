const API_BASE_URL = window.location.origin.includes("localhost") || window.location.origin.includes("127.0.0.1")
  ? (window.location.port === "5000" ? "" : "http://localhost:5000")
  : "";

// Utility helper to read input fields
function getInputValue(id) {
  const input = document.getElementById(id);
  return input ? input.value.trim() : "";
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Show contextual alerts inside the card instead of intrusive browser alerts
function showAlert(message, type = "error") {
  const alertBox = document.getElementById("authAlert");
  const alertMsg = document.getElementById("alertMessage");
  const alertIcon = document.getElementById("alertIcon");

  if (!alertBox || !alertMsg) {
    alert(message);
    return;
  }

  alertBox.className = `auth-alert ${type}`;
  alertMsg.textContent = message;

  if (alertIcon) {
    alertIcon.className = type === "success" ? "fa-solid fa-circle-check" : "fa-solid fa-circle-exclamation";
  }

  alertBox.style.display = "flex";

  // Re-trigger shake animation
  alertBox.style.animation = "none";
  alertBox.offsetHeight; /* trigger reflow */
  alertBox.style.animation = "shake 0.3s ease";
}

function hideAlert() {
  const alertBox = document.getElementById("authAlert");
  if (alertBox) alertBox.style.display = "none";
}

function setButtonLoading(btnId, isLoading, originalText) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  const textSpan = btn.querySelector("#btnText") || btn;

  if (isLoading) {
    btn.disabled = true;
    textSpan.innerHTML = `<i class="fa-solid fa-spinner fa-spin me-2"></i> Please wait...`;
  } else {
    btn.disabled = false;
    textSpan.innerHTML = originalText;
  }
}

// Eye toggle for passwords
function togglePasswordVisibility(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;

  const isPassword = input.type === "password";
  input.type = isPassword ? "text" : "password";

  const icon = btn.querySelector("i");
  if (icon) {
    icon.className = isPassword ? "fa-solid fa-eye-slash" : "fa-solid fa-eye";
  }
}

// Password strength indicator for signup page
function checkPasswordStrength(password) {
  const bar = document.getElementById("strengthBar");
  const label = document.getElementById("strengthText");
  const hint = document.getElementById("strengthHint");
  if (!bar || !label) return;

  if (!password) {
    bar.style.width = "0%";
    label.textContent = "Password strength";
    hint.textContent = "At least 8 characters";
    return;
  }

  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 10) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) {
    bar.style.width = "25%";
    bar.style.backgroundColor = "#ef4444";
    label.textContent = "Weak";
    label.style.color = "#ef4444";
    hint.textContent = "Add numbers or capitals";
  } else if (score <= 3) {
    bar.style.width = "60%";
    bar.style.backgroundColor = "#f59e0b";
    label.textContent = "Medium";
    label.style.color = "#f59e0b";
    hint.textContent = "Add special symbols";
  } else {
    bar.style.width = "100%";
    bar.style.backgroundColor = "#10b981";
    label.textContent = "Strong";
    label.style.color = "#10b981";
    hint.textContent = "Excellent security!";
  }
}

function continueAsGuest() {
  sessionStorage.setItem("freshmartGuest", "true");
  showAlert("Entering FreshMart as Guest Shopper...", "success");
  setTimeout(() => {
    window.location.href = "index.html";
  }, 400);
}

function handleForgotPassword(e) {
  e.preventDefault();
  showAlert("To reset your password, contact support at support@freshmart.com or re-register with your email.", "success");
}

/* ─────────────────────────────────────────────────────────────
   Fetch Wrapper
   ───────────────────────────────────────────────────────────── */
async function postJson(path, payload) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = data.message || `Request failed with status ${response.status}`;
    const err = new Error(errorMsg);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

/* ─────────────────────────────────────────────────────────────
   Signup Handler
   ───────────────────────────────────────────────────────────── */
async function signup() {
  hideAlert();
  const name = getInputValue("name");
  const email = getInputValue("email").toLowerCase();
  const password = getInputValue("password");
  const phone = getInputValue("phone");

  if (!name || !email || !password) {
    showAlert("Please fill in all required fields (Name, Email, and Password).");
    return;
  }

  if (!isValidEmail(email)) {
    showAlert("Please enter a valid email address.");
    return;
  }

  if (password.length < 8 || password.length > 128) {
    showAlert("Password must be 8 to 128 characters long");
    return;
  }

  setButtonLoading("signupBtn", true, "Create FreshMart Account");

  try {
    const data = await postJson("/signup", { name, email, password, phone });

    showAlert(data.message || "Account created successfully! Redirecting to login...", "success");

    if (data.token) {
      localStorage.setItem("freshmart_token", data.token);
      localStorage.setItem("freshmart_user", JSON.stringify(data.user));
    }

    setTimeout(() => {
      window.location.href = data.token ? "index.html" : "login.html";
    }, 1200);
  } catch (error) {
    console.error("Signup error:", error);
    showAlert(error.message || "Cannot connect to server. Please check backend status.");
    setButtonLoading("signupBtn", false, "Create FreshMart Account");
  }
}

let activeLoginRole = "user"; // 'user' or 'admin'

function switchLoginRole(role) {
  activeLoginRole = role;
  const tabCustomer = document.getElementById("tabCustomer");
  const tabAdmin = document.getElementById("tabAdmin");
  const subtitle = document.getElementById("authSubtitle");
  const submitBtn = document.getElementById("loginBtn");
  const btnText = document.getElementById("btnText");

  if (role === "admin") {
    if (tabAdmin) {
      tabAdmin.className = "role-tab active admin-active";
    }
    if (tabCustomer) {
      tabCustomer.className = "role-tab";
    }
    if (subtitle) {
      subtitle.textContent = "Sign in to Store Control & Administration Portal";
    }
    if (submitBtn) {
      submitBtn.style.background = "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)";
      submitBtn.style.boxShadow = "0 4px 14px rgba(59, 130, 246, 0.4)";
    }
    if (btnText) {
      btnText.textContent = "Sign In as Administrator";
    }
  } else {
    if (tabCustomer) {
      tabCustomer.className = "role-tab active";
    }
    if (tabAdmin) {
      tabAdmin.className = "role-tab";
    }
    if (subtitle) {
      subtitle.textContent = "Sign in to your customer account";
    }
    if (submitBtn) {
      submitBtn.style.background = "linear-gradient(135deg, #10b981 0%, #059669 100%)";
      submitBtn.style.boxShadow = "0 4px 14px rgba(16, 185, 129, 0.4)";
    }
    if (btnText) {
      btnText.textContent = "Sign In to FreshMart";
    }
  }
}

/* ─────────────────────────────────────────────────────────────
   Login Handler
   ───────────────────────────────────────────────────────────── */
async function login() {
  hideAlert();
  const email = getInputValue("loginEmail").toLowerCase();
  const password = getInputValue("loginPassword");
  const remember = document.getElementById("rememberMe")?.checked;

  if (!email || !password) {
    showAlert("Please enter both email and password.");
    return;
  }

  const btnLabel = activeLoginRole === "admin" ? "Sign In as Administrator" : "Sign In to FreshMart";
  setButtonLoading("loginBtn", true, btnLabel);

  try {
    const data = await postJson("/login", { email, password });

    if (!data.success) {
      showAlert(data.message || "Invalid email or password.");
      setButtonLoading("loginBtn", false, btnLabel);
      return;
    }

    // Role check validation if logging in via Admin tab
    if (activeLoginRole === "admin" && data.user && data.user.role !== "admin") {
      showAlert("Access Denied: This account does not have Administrator privileges. Please sign in under the Customer tab.");
      setButtonLoading("loginBtn", false, btnLabel);
      return;
    }

    const isAdminUser = data.user && data.user.role === "admin";

    if (remember) {
      localStorage.setItem("freshmartRememberEmail", email);
    } else {
      localStorage.removeItem("freshmartRememberEmail");
    }

    // Separate session keys: Admin session vs Customer session
    if (isAdminUser) {
      localStorage.setItem("freshmartAdminToken", data.token || "");
      localStorage.setItem("freshmartAdminUser", JSON.stringify(data.user));
      showAlert("Admin access granted! Loading Command Center...", "success");
      setTimeout(() => {
        window.location.href = "admin.html";
      }, 700);
    } else {
      localStorage.setItem("freshmart_token", data.token);
      localStorage.setItem("freshmart_user", JSON.stringify(data.user));
      showAlert("Login successful! Welcome to FreshMart.", "success");
      setTimeout(() => {
        window.location.href = "index.html";
      }, 700);
    }
  } catch (error) {
    console.error("Login error:", error);
    showAlert(error.message || "Could not connect to FreshMart server. Ensure backend is running.");
    setButtonLoading("loginBtn", false, btnLabel);
  }
}

/* ─────────────────────────────────────────────────────────────
   Database Status Ping
   ───────────────────────────────────────────────────────────── */
async function checkBackendStatus() {
  const dot = document.querySelector(".db-status-dot");
  const text = document.getElementById("dbStatusText");
  if (!text) return;

  try {
    const res = await fetch(`${API_BASE_URL}/api/health`);
    const data = await res.json();
    if (data.success) {
      text.textContent = `Backend Live (${data.database})`;
      if (dot) {
        dot.style.background = "#10b981";
        dot.style.boxShadow = "0 0 8px #10b981";
      }
    }
  } catch (e) {
    text.textContent = "Backend Offline — Start with npm start";
    if (dot) {
      dot.style.background = "#ef4444";
      dot.style.boxShadow = "0 0 8px #ef4444";
    }
  }
}

// Auto-fill remembered email if available
document.addEventListener("DOMContentLoaded", () => {
  const rememberedEmail = localStorage.getItem("freshmartRememberEmail");
  const emailInput = document.getElementById("loginEmail");
  const rememberCheckbox = document.getElementById("rememberMe");

  if (rememberedEmail && emailInput) {
    emailInput.value = rememberedEmail;
    if (rememberCheckbox) rememberCheckbox.checked = true;
  }

  checkBackendStatus();
  switchLoginRole("user");
});
