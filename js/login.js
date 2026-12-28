function redirectToSignup() {
  window.location.href = "signup.html";
}

function redirectToLogin() {
  window.location.href = "login.html";
}

function logout() {
  localStorage.removeItem("freshmartUser");
  localStorage.removeItem("freshmartToken");
  sessionStorage.removeItem("freshmartGuest");
  window.location.href = "login.html";
}
