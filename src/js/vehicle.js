import ExternalServices from "./ExternalServices.mjs";
import { loadHeaderFooter, createFavoriteToggle } from "./utils.mjs";

const externalServices = new ExternalServices();
const statusElement = document.querySelector("#vehicle-status");
const detailElement = document.querySelector("#vehicle-detail-content");
const vehicleId = new URLSearchParams(window.location.search).get("id");

loadHeaderFooter();

if (!statusElement || !detailElement) {
    console.error("Missing vehicle status or detail element.");
} else if (!vehicleId) {
    statusElement.textContent = "Vehicle ID is missing.";
} else {
    loadVehicle(vehicleId);
}

async function loadVehicle(id) {
    statusElement.textContent = "Loading vehicle details...";

    try {
        const vehicle = await externalServices.getVehicle(id);
        renderVehicle(vehicle);
        statusElement.textContent = "";
        detailElement.hidden = false;
    } catch (error) {
        statusElement.textContent = "Error loading vehicle details.";
        console.error("Failed to load vehicle details:", error);
    }
}

function renderVehicle(vehicle) {
    const title = document.createElement("h1");
    title.textContent = [vehicle.year, vehicle.make, vehicle.model, vehicle.trim].filter(Boolean).join(" ");
    document.title = `Mills Automotive | ${title.textContent}`;
    const content = [title];

    if (vehicle.image_url) {
        const image = document.createElement("img");
        image.src = vehicle.image_url;
        image.alt = `Illustration of ${vehicle.year} ${vehicle.make} ${vehicle.model}`;
        image.loading = "lazy";
        content.push(image);
    }

    content.push(createFavoriteToggle(vehicle));

    const specsTitle = document.createElement("h2");
    specsTitle.textContent = "Specifications";
    content.push(specsTitle);

    const specs = document.createElement("dl");
    const specValues = [
        ["Trim", vehicle.trim],
        ["Doors", vehicle.doors],
        ["Body Style", vehicle.body_class],
        ["Engine Displacement", vehicle.displacement_l ? `${vehicle.displacement_l} L` : ""],
        ["Cylinders", vehicle.cylinders],
        ["Horsepower", vehicle.horsepower ? `${vehicle.horsepower} hp` : ""],
        ["Transmission", vehicle.transmission],
        ["Drivetrain", vehicle.drive_type],
        ["Fuel Type", vehicle.fuel_type],
    ];

    for (const [label, value] of specValues) {
        if (value === undefined || value === null || value === "") {
            continue;
        }
        const term = document.createElement("dt");
        const description = document.createElement("dd");
        term.textContent = label;
        description.textContent = String(value);
        specs.append(term, description);
    }

    content.push(specs);
    detailElement.replaceChildren(...content);
}