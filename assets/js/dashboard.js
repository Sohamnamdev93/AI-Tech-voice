/**
 * AI-tech Voice — Phase 2 Dashboard Logic
 * Protects route, switches sections, populates user profile, and handles mobile sidebar.
 */

(function () {
  "use strict";

  const sectionTitles = {
    overview: "Overview",
    generator: "Voice Generator",
    history: "Voice History",
    plans: "Subscription / Plans",
    settings: "Account Settings",
    support: "Help & Support",
  };

  function switchSection(key) {
    document.querySelectorAll(".sidebar-link").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.section === key);
    });
    document.querySelectorAll(".dash-section").forEach((sec) => {
      sec.classList.toggle("active", sec.id === `section-${key}`);
    });
    const titleEl = document.getElementById("dashPageTitle");
    if (titleEl && sectionTitles[key]) titleEl.textContent = sectionTitles[key];

    // Close mobile sidebar after selection
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebarOverlay");
    if (sidebar) sidebar.classList.remove("open");
    if (overlay) overlay.classList.remove("open");
  }

  document.querySelectorAll(".sidebar-link").forEach((btn) => {
    btn.addEventListener("click", () => switchSection(btn.dataset.section));
  });

  document.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => switchSection(btn.dataset.jump));
  });

  // Mobile sidebar drawer
  const sidebarToggle = document.getElementById("sidebarToggle");
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebarOverlay");

  if (sidebarToggle && sidebar && overlay) {
    sidebarToggle.addEventListener("click", () => {
      sidebar.classList.add("open");
      overlay.classList.add("open");
    });
    overlay.addEventListener("click", () => {
      sidebar.classList.remove("open");
      overlay.classList.remove("open");
    });
  }

  // Logout
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => window.aiVoiceAuth.signOutUser());
  }

  // Auth Guard & User Data Loading
  async function initDashboard() {
    const authState = await window.aiVoiceAuth.requireAuth("login.html");

    if (authState.unconfigured) {
      const warning = document.getElementById("configWarning");
      if (warning) warning.hidden = false;
      document.getElementById("statName").textContent = "Demo Preview";
      document.getElementById("statEmail").textContent = "Configure js/supabase.js";
      document.getElementById("profileName").value = "Demo Preview";
      document.getElementById("profileEmail").value = "demo@example.com";
      return;
    }

    const user = authState.user;
    if (!user) return;

    const displayName = user.user_metadata?.full_name || user.email.split("@")[0];
    document.getElementById("statName").textContent = displayName;
    document.getElementById("statEmail").textContent = user.email;
    document.getElementById("profileName").value = displayName;
    document.getElementById("profileEmail").value = user.email;

    // Account profile save
    const profileForm = document.getElementById("profileForm");
    const saveBtn = document.getElementById("saveProfileBtn");
    if (profileForm) {
      profileForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const newName = document.getElementById("profileName").value.trim();
        if (newName.length < 2) {
          window.aiVoiceAuth.showToast("Name must be at least 2 characters.", "error");
          return;
        }
        window.aiVoiceAuth.setButtonLoading(saveBtn, true, "Saving...");
        const { error } = await window.supabaseClient.auth.updateUser({
          data: { full_name: newName },
        });
        window.aiVoiceAuth.setButtonLoading(saveBtn, false);

        if (error) {
          window.aiVoiceAuth.showToast(error.message || "Could not update profile.", "error");
          return;
        }
        document.getElementById("statName").textContent = newName;
        window.aiVoiceAuth.showToast("Profile updated!");
      });
    }
  }

  initDashboard();
})();