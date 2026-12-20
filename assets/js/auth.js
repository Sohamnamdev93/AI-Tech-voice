/**
 * AI-tech Voice — Authentication & Shared UI Helpers
 * Handles signup, login, logout, forgot/reset password, route guards, theme, and toasts.
 */

(function () {
  "use strict";

  const THEME_KEY = "aitech-voice-theme";

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
  }

  // Initialize theme immediately
  applyTheme(localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light");

  function showToast(message, type = "info") {
    let container = document.getElementById("toastContainer");
    if (!container) {
      container = document.createElement("div");
      container.id = "toastContainer";
      container.className = "toast-container";
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 3600);
  }

  function setButtonLoading(btn, isLoading, loadingText = "Please wait...") {
    if (!btn) return;
    if (isLoading) {
      btn.dataset.originalText = btn.textContent;
      btn.textContent = loadingText;
      btn.disabled = true;
    } else {
      btn.textContent = btn.dataset.originalText || btn.textContent;
      btn.disabled = false;
    }
  }

  function showBannerError(el, msg) {
    if (!el) return;
    el.textContent = msg;
    el.hidden = !msg;
  }

  function ensureClient(alertEl) {
    if (!window.supabaseClient) {
      showBannerError(
        alertEl,
        "Supabase is not configured yet. Add your project URL and anon key inside js/supabase.js."
      );
      return false;
    }
    return true;
  }

  async function getSession() {
    if (!window.supabaseClient) return null;
    const { data, error } = await window.supabaseClient.auth.getSession();
    if (error) return null;
    return data.session || null;
  }

  async function requireAuth(redirectTo = "login.html") {
    if (!window.supabaseClient) {
      return { user: null, session: null, unconfigured: true };
    }
    const session = await getSession();
    if (!session || !session.user) {
      window.location.replace(redirectTo);
      return { user: null, session: null, unconfigured: false };
    }
    return { user: session.user, session, unconfigured: false };
  }

  async function signOutUser() {
    if (!window.supabaseClient) {
      window.location.href = "login.html";
      return;
    }
    const { error } = await window.supabaseClient.auth.signOut();
    if (error) {
      showToast(error.message || "Could not sign out. Try again.", "error");
      return;
    }
    window.location.href = "login.html";
  }

  // Expose helpers globally for dashboard.js and future phases
  window.aiVoiceAuth = {
    showToast,
    applyTheme,
    toggleTheme: () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      return next;
    },
    getSession,
    requireAuth,
    signOutUser,
    setButtonLoading,
  };

  // Bind theme buttons on auth pages
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = window.aiVoiceAuth.toggleTheme();
      showToast(next === "dark" ? "Dark mode enabled" : "Light mode enabled");
    });
  });

  // -----------------------------
  // LOGIN FORM
  // -----------------------------
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    const alertEl = document.getElementById("authAlert");
    const submitBtn = document.getElementById("loginSubmitBtn");

    // Redirect if already signed in
    getSession().then((session) => {
      if (session) window.location.replace("dashboard.html");
    });

    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      showBannerError(alertEl, "");
      if (!ensureClient(alertEl)) return;

      const email = document.getElementById("loginEmail").value.trim();
      const password = document.getElementById("loginPassword").value;

      if (!email || !password) {
        showBannerError(alertEl, "Please enter both your email and password.");
        return;
      }

      setButtonLoading(submitBtn, true, "Signing in...");
      const { error } = await window.supabaseClient.auth.signInWithPassword({ email, password });
      setButtonLoading(submitBtn, false);

      if (error) {
        showBannerError(alertEl, error.message || "Invalid login credentials.");
        return;
      }

      showToast("Login successful! Redirecting...");
      window.location.href = "dashboard.html";
    });
  }

  // -----------------------------
  // SIGNUP FORM
  // -----------------------------
  const signupForm = document.getElementById("signupForm");
  if (signupForm) {
    const alertEl = document.getElementById("authAlert");
    const successEl = document.getElementById("authSuccess");
    const submitBtn = document.getElementById("signupSubmitBtn");

    signupForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      showBannerError(alertEl, "");
      if (successEl) successEl.hidden = true;
      if (!ensureClient(alertEl)) return;

      const fullName = document.getElementById("signupName").value.trim();
      const email = document.getElementById("signupEmail").value.trim();
      const password = document.getElementById("signupPassword").value;
      const confirmPassword = document.getElementById("signupConfirmPassword").value;

      if (fullName.length < 2) {
        showBannerError(alertEl, "Please enter your full name.");
        return;
      }
      if (!email.includes("@")) {
        showBannerError(alertEl, "Please enter a valid email address.");
        return;
      }
      if (password.length < 8) {
        showBannerError(alertEl, "Password must be at least 8 characters long.");
        return;
      }
      if (password !== confirmPassword) {
        showBannerError(alertEl, "Passwords do not match.");
        return;
      }

      setButtonLoading(submitBtn, true, "Creating account...");
      const { data, error } = await window.supabaseClient.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: `${window.location.origin}/login.html`,
        },
      });
      setButtonLoading(submitBtn, false);

      if (error) {
        showBannerError(alertEl, error.message || "Could not create account.");
        return;
      }

      if (data.session) {
        window.location.href = "dashboard.html";
      } else if (successEl) {
        successEl.textContent =
          "Account created! Please check your email inbox to verify your address before logging in.";
        successEl.hidden = false;
        signupForm.reset();
      }
    });
  }

  // -----------------------------
  // FORGOT PASSWORD FORM
  // -----------------------------
  const forgotForm = document.getElementById("forgotPasswordForm");
  if (forgotForm) {
    const alertEl = document.getElementById("authAlert");
    const successEl = document.getElementById("authSuccess");
    const submitBtn = document.getElementById("forgotSubmitBtn");

    forgotForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      showBannerError(alertEl, "");
      if (successEl) successEl.hidden = true;
      if (!ensureClient(alertEl)) return;

      const email = document.getElementById("forgotEmail").value.trim();
      if (!email) {
        showBannerError(alertEl, "Please enter your registered email address.");
        return;
      }

      setButtonLoading(submitBtn, true, "Sending link...");
      const { error } = await window.supabaseClient.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password.html`,
      });
      setButtonLoading(submitBtn, false);

      if (error) {
        showBannerError(alertEl, error.message || "Unable to send reset email.");
        return;
      }

      if (successEl) {
        successEl.textContent = "Password reset link sent! Check your email inbox.";
        successEl.hidden = false;
      }
      forgotForm.reset();
    });
  }

  // -----------------------------
  // RESET PASSWORD (NEW PASSWORD) FORM
  // -----------------------------
  const resetForm = document.getElementById("newPasswordForm");
  if (resetForm) {
    const alertEl = document.getElementById("authAlert");
    const successEl = document.getElementById("authSuccess");
    const submitBtn = document.getElementById("resetSubmitBtn");

    resetForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      showBannerError(alertEl, "");
      if (successEl) successEl.hidden = true;
      if (!ensureClient(alertEl)) return;

      const newPassword = document.getElementById("newPassword").value;
      const confirmNew = document.getElementById("confirmNewPassword").value;

      if (newPassword.length < 8) {
        showBannerError(alertEl, "New password must be at least 8 characters.");
        return;
      }
      if (newPassword !== confirmNew) {
        showBannerError(alertEl, "Passwords do not match.");
        return;
      }

      setButtonLoading(submitBtn, true, "Updating password...");
      const { error } = await window.supabaseClient.auth.updateUser({ password: newPassword });
      setButtonLoading(submitBtn, false);

      if (error) {
        showBannerError(alertEl, error.message || "Reset link may have expired. Request a new one.");
        return;
      }

      if (successEl) {
        successEl.textContent = "Password updated successfully! You can now log in.";
        successEl.hidden = false;
      }
      resetForm.reset();
    });
  }
})();