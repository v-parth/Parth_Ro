// Dashboard navigation is handled by the folder links in index.html.
// This file is kept separate so you can add dashboard interactions later.
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".tool-card").forEach((card) => {
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        window.location.href = card.getAttribute("href");
      }
    });
  });
});
