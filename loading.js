const modal = document.querySelector(".loading-modal");
const textEl = document.querySelector(".loading-modal-text");

function showLoading(message = "Loading...") {
    if (textEl) textEl.textContent = message;
    if (modal) modal.classList.remove("is-hidden");
}

function hideLoading() {
    if (modal) modal.classList.add("is-hidden");
}

document.addEventListener("submit", (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (!form.hasAttribute("data-loading-text")) return;
    if (!form.checkValidity()) return;

    const message = form.getAttribute("data-loading-text") || "Loading...";
    showLoading(message);
});

window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
        hideLoading();
    }
});

const submitForms = document.querySelectorAll('.submit-form');

submitForms.forEach(submitForm => {
    submitForm.addEventListener('submit', (event) => {
        if (submitForm.dataset.submitting === 'true') {
            event.preventDefault();
            return;
        }

        submitForm.dataset.submitting = 'true';

        submitForm.querySelectorAll('button[type="submit"], input[type="submit"]').forEach((btn) => {
            btn.disabled = true;
        });
    });
})