(() => {
  "use strict";

  // Bootstrap client-side form validation
  const forms = document.querySelectorAll(".needs-validation");
  Array.from(forms).forEach((form) => {
    form.addEventListener(
      "submit",
      (event) => {
        if (!form.checkValidity()) {
          event.preventDefault();
          event.stopPropagation();
        }
        form.classList.add("was-validated");
      },
      false
    );
  });

  // Navbar subtle elevation on scroll
  const navbar = document.querySelector(".navbar");
  if (navbar) {
    window.addEventListener("scroll", () => {
      navbar.classList.toggle("scrolled", window.scrollY > 12);
    });
  }

  // Auto-dismiss flash alerts smoothly after 4.5s using Bootstrap 5 native Alert API
  const alerts = document.querySelectorAll(".wl-alert");
  alerts.forEach((el) => {
    setTimeout(() => {
      if (window.bootstrap && window.bootstrap.Alert) {
        const instance = window.bootstrap.Alert.getOrCreateInstance(el);
        instance.close();
      }
    }, 4500);
  });

  // Password visibility toggles
  document.querySelectorAll("[data-toggle-password]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-toggle-password");
      const input = document.getElementById(targetId);
      if (!input) return;
      const isPassword = input.type === "password";
      input.type = isPassword ? "text" : "password";
      const icon = btn.querySelector("i");
      if (icon) {
        icon.className = isPassword ? "fa-regular fa-eye-slash" : "fa-regular fa-eye";
      }
    });
  });

  // Wishlist heart persistence in localStorage
  const STORAGE_KEY = "wanderlust_favorites";
  const getFavorites = () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  };
  const saveFavorites = (ids) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  };

  const updateSavedUI = () => {
    const favs = new Set(getFavorites());
    document.querySelectorAll(".wishlist-btn").forEach((btn) => {
      const id = btn.dataset.listingId;
      const icon = btn.querySelector("i");
      const isSaved = favs.has(id);
      btn.classList.toggle("saved", isSaved);
      if (icon) {
        icon.className = isSaved ? "fa-solid fa-heart" : "fa-regular fa-heart";
      }
    });
    const countBadge = document.getElementById("savedCountBadge");
    if (countBadge) {
      countBadge.textContent = favs.size;
    }
  };

  document.querySelectorAll(".wishlist-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const id = btn.dataset.listingId;
      const favs = new Set(getFavorites());
      if (favs.has(id)) {
        favs.delete(id);
      } else {
        favs.add(id);
      }
      saveFavorites(Array.from(favs));
      updateSavedUI();
    });
  });

  updateSavedUI();

  // Saved Stays filter toggle on Explore page
  const savedToggleBtn = document.getElementById("savedToggleBtn");
  if (savedToggleBtn) {
    let showingSavedOnly = false;
    savedToggleBtn.addEventListener("click", () => {
      showingSavedOnly = !showingSavedOnly;
      savedToggleBtn.classList.toggle("active", showingSavedOnly);
      const favs = new Set(getFavorites());
      let visibleCount = 0;
      document.querySelectorAll(".listing-col").forEach((col) => {
        const id = col.dataset.listingId;
        const show = !showingSavedOnly || favs.has(id);
        col.style.display = show ? "" : "none";
        if (show) visibleCount++;
      });
      const emptySaved = document.getElementById("emptySavedState");
      if (emptySaved) {
        emptySaved.style.display = showingSavedOnly && visibleCount === 0 ? "block" : "none";
      }
    });
  }
})();
