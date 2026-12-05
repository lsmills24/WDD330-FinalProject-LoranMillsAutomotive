import ExternalServices from "./ExternalServices.mjs";
import { loadHeaderFooter, renderVehicleCards } from "./utils.mjs";

const externalServices = new ExternalServices();

loadHeaderFooter();

if (document.querySelector('[data-browser-type="make"]')) {
    initializeMakeBrowser();
}

async function initializeMakeBrowser() {
    const form = document.querySelector("#make-filter-form");
    const makeSelect = document.querySelector("#make-select");
    const searchButton = document.querySelector("#make-search-button");
    const statusElement = document.querySelector("#vehicle-browser-status");
    const resultsSection = document.querySelector("#vehicle-results-section");
    const resultsList = document.querySelector("#vehicle-results");

    if (!form || !makeSelect || !searchButton || !statusElement || !resultsSection || !resultsList) {
        console.error("Missing required elements for Make browser.");
        return;
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        searchVehiclesByMake(makeSelect.value, searchButton,statusElement, resultsSection, resultsList);
    });

    try {
        const makes = await externalServices.getMakes();
        const sortedMakes = [...makes].sort((a, b) => a.name.localeCompare(b.name));

        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Select a make";
        
        const makeOptions = sortedMakes.map((make) => {
            const option = document.createElement("option");
            option.value = make.name;
            option.textContent = make.name;
            option.dataset.makeId = make.id;
            return option;
        });

        makeSelect.replaceChildren(placeholder, ...makeOptions);
        makeSelect.disabled = false; 
        searchButton.disabled = false;
        statusElement.textContent = "Select a make to see matching vehicles.";
    } catch (error) {
        statusElement.textContent = "Error loading vehicle makes.";
        console.error("Failed to load vehicle makes:", error);
    }
}

async function searchVehiclesByMake(make, searchButton, statusElement, resultsSection, resultsList) {
    searchButton.disabled = true;
    resultsSection.hidden = false;
    resultsList.replaceChildren();
    statusElement.textContent = `Loading ${make} vehicles...`;

    try {
        const searchResults = await externalServices.searchVehicles({ make, limit: 10 });

        if (searchResults.length === 0) {
            statusElement.textContent = `No ${make} vehicles found.`;
            return;
        }

        const vehicles = await Promise.all(
            searchResults.map((vehicle) => externalServices.getVehicle(vehicle.id)),
        );

        renderVehicleCards(vehicles, resultsList);
        statusElement.textContent = `Showing ${vehicles.length} ${make} vehicles.`;
    } catch (error) {
        statusElement.textContent = "Unable to load vehicles for this make.";
        console.error("Failed to load vehicles by make:", error);
    } finally {
        searchButton.disabled = false;
    }
}