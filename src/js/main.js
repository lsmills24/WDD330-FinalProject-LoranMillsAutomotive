import ExternalServices from "./ExternalServices.mjs";
import { loadHeaderFooter, renderVehicleCards } from "./utils.mjs";

const externalServices = new ExternalServices();
const featuredSearches = [
    { make: "Toyota", model: "Tacoma", limit: 1 },
    // { make: "GMC", model: "Sierra 1500", limit: 1 },
    { make: "Ford", model: "Bronco", limit: 1 },
    { make: "Honda", model: "Accord", limit: 1 },
];

loadHeaderFooter();

const popularVehiclesList = document.querySelector("#popular-vehicles");

if (popularVehiclesList) {
    loadPopularVehicles(popularVehiclesList);
}

async function loadPopularVehicles(container) {
    const statusElement = document.querySelector("#popular-vehicles-status");

    if (!statusElement) {
        console.error("Missing popular vehicles status element");
        return;
    }

    statusElement.textContent = "Loading popular vehicles...";

    try {
        const searchResultGroups = await Promise.all(
            featuredSearches.map((filters) =>
                externalServices.searchVehicles(filters),
            ),
        );
        const searchResults = searchResultGroups.flat();

        if (searchResults.length === 0) {
            statusElement.textContent = "No popular vehicles found.";
            return;
        }

        const vehicles = await Promise.all(
            searchResults.map((vehicle) =>
                externalServices.getVehicle(vehicle.id),
            ),
        );

        renderVehicleCards(vehicles, container);
        statusElement.textContent = "";
    } catch (error) {
        statusElement.textContent = "Unable to load vehicles at this time.";
        console.error("Failed to load popular vehicles:", error);
    }
}