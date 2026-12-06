import ExternalServices from "./ExternalServices.mjs";
import { loadHeaderFooter, renderVehicleCards } from "./utils.mjs";

const externalServices = new ExternalServices();

loadHeaderFooter().catch((error) => {
    console.error("Failed to load shared header/footer:", error);
});

const browserType = document.querySelector("[data-browser-type]")?.dataset.browserType;

if (browserType === "make") {
    initializeMakeBrowser();
} else if (browserType === "model") {
    initializeModelBrowser();
} else if (browserType === "year") {
    initializeYearBrowser();
}

function getResultsElements() {
    const status = document.querySelector("#vehicle-browser-status");
    const section = document.querySelector("#vehicle-results-section");
    const list = document.querySelector("#vehicle-results");

    if (!status || !section || !list) {
        console.error("The vehicle browser page is missing result elements.");
        return null;
    }

    return { status, section, list };
}

function createPlaceholder(text) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = text;
    return option;
}

async function populateMakes(select) {
    const makes = await externalServices.getMakes();
    const sortedMakes = [...makes].sort((a, b) => a.name.localeCompare(b.name));

    const options = sortedMakes.map((make) => {
        const option = document.createElement("option");
        option.value = make.name;
        option.textContent = make.name;
        option.dataset.makeId = make.id;
        return option;
    });

    select.replaceChildren(createPlaceholder("Select a make"), ...options);
    select.disabled = sortedMakes.length === 0;

    return sortedMakes;
}

async function searchAndRenderVehicles(filters, label, button, elements) {
    button.disabled = true;
    elements.section.hidden = false;
    elements.list.replaceChildren();
    elements.status.textContent = `Loading ${label} vehicles...`;

    try {
        const results = await externalServices.searchVehicles({
            ...filters,
            limit: 10,
        });

        if (results.length === 0) {
            elements.status.textContent = `No ${label} vehicles found.`;
            return;
        }

        const vehicles = await Promise.all(
            results.map((vehicle) => externalServices.getVehicle(vehicle.id)),
        );

        renderVehicleCards(vehicles, elements.list);
        elements.status.textContent = `Showing ${vehicles.length} ${label} vehicles.`;
    } catch (error) {
        elements.status.textContent = `Unable to load ${label} vehicles.`;
        console.error(`Failed to load ${label} vehicles:`, error);
    } finally {
        button.disabled = false;
    }
}

async function initializeMakeBrowser() {
    const form = document.querySelector("#make-filter-form");
    const makeSelect = document.querySelector("#make-select");
    const searchButton = document.querySelector("#make-search-button");
    const elements = getResultsElements();

    if (!form || !makeSelect || !searchButton || !elements) {
        console.error("The Make page is missing required elements.");
        return;
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        searchAndRenderVehicles(
            { make: makeSelect.value },
            makeSelect.value,
            searchButton,
            elements,
        );
    });

    elements.status.textContent = "Loading available makes...";

    try {
        const makes = await populateMakes(makeSelect);

        if (makes.length === 0) {
            elements.status.textContent = "No vehicle makes are available.";
            return;
        }

        searchButton.disabled = false;
        elements.status.textContent = "Select a make to see matching vehicles.";
    } catch (error) {
        elements.status.textContent = "Unable to load vehicle makes.";
        console.error("Failed to load vehicle makes:", error);
    }
}

async function initializeModelBrowser() {
    const form = document.querySelector("#model-filter-form");
    const makeSelect = document.querySelector("#make-select");
    const modelSelect = document.querySelector("#model-select");
    const searchButton = document.querySelector("#model-search-button");
    const elements = getResultsElements();

    if (!form || !makeSelect || !modelSelect || !searchButton || !elements) {
        console.error("The Model page is missing required elements.");
        return;
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        searchAndRenderVehicles(
            { make: makeSelect.value, model: modelSelect.value },
            `${makeSelect.value} ${modelSelect.value}`,
            searchButton,
            elements,
        );
    });

    makeSelect.addEventListener("change", async () => {
        const makeId = makeSelect.selectedOptions[0]?.dataset.makeId;

        modelSelect.disabled = true;
        modelSelect.replaceChildren(
            createPlaceholder(makeId ? "Loading models..." : "Select a make first"),
        );
        searchButton.disabled = true;
        elements.section.hidden = true;
        elements.list.replaceChildren();

        if (!makeId) {
            elements.status.textContent = "Select a make to load its models.";
            return;
        }

        elements.status.textContent = `Loading models for ${makeSelect.value}...`;

        try {
            const models = await externalServices.getModels(makeId);
            const sortedModels = [...models].sort((a, b) => a.name.localeCompare(b.name));

            if (sortedModels.length === 0) {
                modelSelect.replaceChildren(createPlaceholder("No models found"));
                elements.status.textContent = `No models found for ${makeSelect.value}.`;
                return;
            }

            const options = sortedModels.map((model) => {
                const option = document.createElement("option");
                option.value = model.name;
                option.textContent = model.name;
                option.dataset.modelId = model.id;
                return option;
            });

            modelSelect.replaceChildren(createPlaceholder("Select a model"), ...options);
            modelSelect.disabled = false;
            searchButton.disabled = false;
            elements.status.textContent = "Select a model, then find matching vehicles.";
        } catch (error) {
            modelSelect.replaceChildren(createPlaceholder("Unable to load models"));
            elements.status.textContent = "Unable to load models for this make.";
            console.error("Failed to load models:", error);
        }
    });

    elements.status.textContent = "Loading available makes...";

    try {
        const makes = await populateMakes(makeSelect);

        elements.status.textContent = makes.length
            ? "Select a make to load its models."
            : "No vehicle makes are available.";
    } catch (error) {
        elements.status.textContent = "Unable to load vehicle makes.";
        console.error("Failed to load vehicle makes:", error);
    }
}

function initializeYearBrowser() {
    const form = document.querySelector("#year-filter-form");
    const yearInput = document.querySelector("#year-input");
    const searchButton = document.querySelector("#year-search-button");
    const elements = getResultsElements();

    if (!form || !yearInput || !searchButton || !elements) {
        console.error("The Year page is missing required elements.");
        return;
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const year = Number(yearInput.value);
        searchAndRenderVehicles({ year }, String(year), searchButton, elements, );
    });
}