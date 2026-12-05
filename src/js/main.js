import ExternalServices from "./ExternalServices.mjs";
import { loadHeaderFooter, renderVehicleCards } from "./utils.mjs";

const externalServices = new ExternalServices();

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
        const searchResults = await externalServices.searchVehicles({
            make: "Toyota",
            model: "Tacoma",
            limit: 2
        });

        if (searchResults.length === 0) {
            statusElement.textContent = "No popular vehicles found.";
            return;
        }

        const vehicles = await Promise.all(
            searchResults.map((vehicle) =>
                externalServices.getVehicle(vehicle.id),
            ),
        );

        const vehicleCards = vehicles.renderVehicleCards((vehicles, container) => {
            const listItem = document.createElement("li");
            const article = document.createElement("article");
            const title = document.createElement("h3");
            const detailsLink = document.createElement("a");

            article.className = "vehicle-card";
            detailsLink.className = "vehicle-card__link";
            detailsLink.href = `/vehicle/index.html?id=${encodeURIComponent(vehicle.id)}`;

            if (vehicle.image_url) {
                const image = document.createElement("img");
                image.className = "vehicle-card__image";
                image.src = vehicle.image_url;
                image.alt = `Illustration of ${vehicle.year} ${vehicle.make} ${vehicle.model}`;
                image.loading = "lazy";
                detailsLink.append(image);
            }

            title.className = "vehicle-card__title";
            title.textContent = [vehicle.year, vehicle.make, vehicle.model].filter(Boolean).join(" ");
            detailsLink.append(title);
            article.append(detailsLink);
            listItem.append(article);
            return listItem;
        });

        container.replaceChildren(...vehicleCards);
        statusElement.textContent = "";
    } catch (error) {
        statusElement.textContent = "Unable to load vehicles at this time.";
        console.error("Failed to load popular vehicles:", error);
    }
}