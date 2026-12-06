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
        status.textContent =
            "Your entries are valid, but this demo did not send the inquiry.";
    });
}