/**
 * AI-tech Voice — Phase 1 Landing Page Interactions
 * Handles theme switching, mobile navigation, studio preview controls,
 * guest auth-gate modal, FAQ accordion, toasts, and scroll reveal.
 */

(function () {
  "use strict";

  const THEME_KEY = "aitech-voice-theme";

  // -----------------------------
  // Toast Helper
  // -----------------------------
  function showToast(message) {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 3000);
  }

  // -----------------------------
  // Theme Toggle (Light Default / Solid Black Dark)
  // -----------------------------
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");

  function applyTheme(theme) {
    htmlEl.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
  }

  const savedTheme = localStorage.getItem(THEME_KEY);
  applyTheme(savedTheme === "dark" ? "dark" : "light");

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = htmlEl.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      showToast(next === "dark" ? "Dark mode enabled" : "Light mode enabled");
    });
  }

  // -----------------------------
  // Mobile Navigation Drawer
  // -----------------------------
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // -----------------------------
  // Studio Preview Controls
  // -----------------------------
  const previewText = document.getElementById("previewText");
  const charCounter = document.getElementById("charCounter");
  const speedSlider = document.getElementById("speedSlider");
  const speedValue = document.getElementById("speedValue");
  const pitchSlider = document.getElementById("pitchSlider");
  const pitchValue = document.getElementById("pitchValue");
  const volumeSlider = document.getElementById("volumeSlider");
  const volumeValue = document.getElementById("volumeValue");
  const previewResetBtn = document.getElementById("previewResetBtn");
  const previewVoice = document.getElementById("previewVoice");
  const previewLanguage = document.getElementById("previewLanguage");

  function updateCharCount() {
    if (!previewText || !charCounter) return;
    const len = previewText.value.length;
    const max = previewText.getAttribute("maxlength") || "2000";
    charCounter.textContent = `${len} / ${max} characters`;
  }

  function updateSliders() {
    if (speedSlider && speedValue) speedValue.textContent = `${Number(speedSlider.value).toFixed(1)}x`;
    if (pitchSlider && pitchValue) pitchValue.textContent = `${Number(pitchSlider.value) > 0 ? "+" : ""}${pitchSlider.value}`;
    if (volumeSlider && volumeValue) volumeValue.textContent = `${volumeSlider.value}%`;
  }

  if (previewText) {
    previewText.addEventListener("input", updateCharCount);
    updateCharCount();
  }

  [speedSlider, pitchSlider, volumeSlider].forEach((slider) => {
    if (slider) slider.addEventListener("input", updateSliders);
  });
  updateSliders();

  if (previewResetBtn) {
    previewResetBtn.addEventListener("click", () => {
      if (previewVoice) previewVoice.value = "voice-5";
      if (previewLanguage) previewLanguage.value = "hi-IN";
      if (speedSlider) speedSlider.value = "1.0";
      if (pitchSlider) pitchSlider.value = "0";
      if (volumeSlider) volumeSlider.value = "100";
      updateSliders();
      showToast("Voice settings reset to default");
    });
  }

  // -----------------------------
  // Auth Gate Modal (Blocks Guest Voice Generation)
  // -----------------------------
  const previewGenerateBtn = document.getElementById("previewGenerateBtn");
  const authModal = document.getElementById("authModal");
  const closeAuthModal = document.getElementById("closeAuthModal");

  function openModal() {
    if (!authModal) return;
    authModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    if (!authModal) return;
    authModal.hidden = true;
    document.body.style.overflow = "";
  }

  if (previewGenerateBtn) {
    previewGenerateBtn.addEventListener("click", () => {
      if (previewText && previewText.value.trim().length === 0) {
        showToast("Please enter some text first");
        previewText.focus();
        return;
      }
      openModal();
    });
  }

  if (closeAuthModal) {
    closeAuthModal.addEventListener("click", closeModal);
  }

  if (authModal) {
    authModal.addEventListener("click", (event) => {
      if (event.target === authModal) closeModal();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && authModal && !authModal.hidden) {
      closeModal();
    }
  });

  // -----------------------------
  // FAQ Accordion
  // -----------------------------
  const faqItems = document.querySelectorAll(".faq-item");

  faqItems.forEach((item) => {
    const questionBtn = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");
    if (!questionBtn || !answer) return;

    questionBtn.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");

      faqItems.forEach((other) => {
        other.classList.remove("open");
        const otherBtn = other.querySelector(".faq-question");
        const otherAns = other.querySelector(".faq-answer");
        if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
        if (otherAns) otherAns.style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add("open");
        questionBtn.setAttribute("aria-expanded", "true");
        answer.style.maxHeight = `${answer.scrollHeight}px`;
      }
    });
  });

  // -----------------------------
  // Footer Year
  // -----------------------------
  const yearEl = document.getElementById("currentYear");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // -----------------------------
  // Subtle Scroll Reveal
  // -----------------------------
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }
})();