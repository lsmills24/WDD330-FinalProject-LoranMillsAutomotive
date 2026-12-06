import ExternalServices from "./ExternalServices.mjs";
import { loadHeaderFooter } from "./utils.mjs";

const externalServices = new ExternalServices();

loadHeaderFooter().catch((error) => {
    console.error("Failed to load shared header/footer:", error);
});

const form = document.querySelector("#vin-form");
const vinInput = document.querySelector("#vin-input");
const decodeButton = document.querySelector("#vin-decode-button");
const statusElement = document.querySelector("#vin-status");
const resultSection = document.querySelector("#vin-result-section");
const resultList = document.querySelector("#vin-result-list");

if (!form || !vinInput || !decodeButton || !statusElement || !resultSection || !resultList) {
    console.error("The VIN page is missing required elements.");
} else {
    vinInput.addEventListener("input", () => {
        vinInput.value = vinInput.value.toUpperCase();
    });

    form.addEventListener("submit", decodeVin);
}

async function decodeVin(event) {
    event.preventDefault();

    const vin = vinInput.value.trim().toUpperCase();
    decodeButton.disabled = true;
    resultSection.hidden = true;
    resultList.replaceChildren();
    statusElement.textContent = "Decoding VIN...";

    try {
        const vehicle = await externalServices.decodeVin(vin);
        renderVinResults(vehicle);

        if (resultList.childElementCount === 0) {
            statusElement.textContent = "NHTSA returned no usable vehicle details.";
        } else if (vehicle.ErrorCode && vehicle.ErrorCode !== "0") {
            statusElement.textContent =
                vehicle.ErrorText || "VIN decoded with warnings.";
        } else {
            statusElement.textContent = "VIN decoded successfully.";
        }
    } catch (error) {
        statusElement.textContent = "Unable to decode this VIN.";
        console.error("VIN decode failed:", error);
    } finally {
        decodeButton.disabled = false;
    }
}

function renderVinResults(vehicle) {
    const fields = [
        ["Year", vehicle.ModelYear],
        ["Make", vehicle.Make],
        ["Model", vehicle.Model],
        ["Trim", vehicle.Trim],
        ["Body class", vehicle.BodyClass],
        ["Vehicle type", vehicle.VehicleType],
        ["Engine", vehicle.EngineModel],
        ["Cylinders", vehicle.EngineCylinders],
        ["Displacement (L)", vehicle.DisplacementL],
        ["Fuel type", vehicle.FuelTypePrimary],
        ["Drive type", vehicle.DriveType],
        ["Transmission", vehicle.TransmissionStyle],
        ["Manufacturer", vehicle.Manufacturer],
        ["Plant country", vehicle.PlantCountry],
    ].filter(([, value]) => value && value !== "Not Applicable");

    for (const [label, value] of fields) {
        const term = document.createElement("dt");
        const description = document.createElement("dd");
        term.textContent = label;
        description.textContent = value;
        resultList.append(term, description);
    }

    resultSection.hidden = fields.length === 0;
}