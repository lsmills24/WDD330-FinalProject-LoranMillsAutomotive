import { loadHeaderFooter } from "./utils.mjs";

loadHeaderFooter().catch((error) => {
    console.error("Failed to load shared header/footer:", error);
});

const form = document.querySelector("#inquiry-form");
const status = document.querySelector("#inquiry-status");

if (!form || !status) {
    console.error("The Inquiry page is missing required elements.");
} else {
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        form.reset();
        status.textContent =
            "Thank you for submitting an inquiry. We'll get back to you soon! (This is just a demo and is not actually sent)";
    });
}