import { getFavorites, loadHeaderFooter, renderVehicleCards, } from "./utils.mjs";

loadHeaderFooter()

const favoritesList = document.querySelector("#favorites-list");
const statusElement = document.querySelector("#favorites-status");
const emptyMessage = document.querySelector("#favorites-empty");
const exportCsvButton = document.querySelector("#export-favorites-csv");
const exportJsonButton = document.querySelector("#export-favorites-json");

if (!favoritesList || !statusElement || !emptyMessage || !exportCsvButton || !exportJsonButton) {
    console.error("The Favorites page is missing required elements.");
} else {
    favoritesList.addEventListener("click", (event) => {
        if (event.target instanceof Element && event.target.closest(".favorite-toggle__button")) {
            renderFavorites();
        }
    });

    exportCsvButton.addEventListener("click", exportFavoritesAsCsv);
    exportJsonButton.addEventListener("click", exportFavoritesAsJson);
    renderFavorites();
}

function renderFavorites() {
    try {
        const favorites = getFavorites();
        const isEmpty = favorites.length === 0;

        renderVehicleCards(favorites, favoritesList);
        favoritesList.hidden = isEmpty;
        emptyMessage.hidden = !isEmpty;
        exportCsvButton.disabled = isEmpty;
        exportJsonButton.disabled = isEmpty;
        statusElement.textContent = isEmpty ? "" : `${favorites.length} favorite vehicle${favorites.length === 1 ? "" : "s"} saved.`;
    } catch (error) {
        statusElement.textContent = "Unable to load saved favorites.";
        console.error("Failed to load favorites:", error);
    }
}

function exportFavoritesAsCsv() {
    try {
        const favorites = getFavorites();

        if (favorites.length === 0) {
            statusElement.textContent = "There are no favorites to export.";
            return;
        }

        const headers = [
            "Vehicle ID",
            "Year",
            "Make",
            "Model",
            "Trim",
            "Body Style",
            "Engine Displacement (L)",
            "Cylinders",
            "Horsepower",
            "Transmission",
            "Drivetrain",
            "Fuel Type",
            "Details URL",
        ];

        const rows = favorites.map((vehicle) => [
            vehicle.id,
            vehicle.year,
            vehicle.make,
            vehicle.model,
            vehicle.trim,
            vehicle.body_class,
            vehicle.displacement_l,
            vehicle.cylinders,
            vehicle.horsepower,
            vehicle.transmission,
            vehicle.drive_type,
            vehicle.fuel_type,
            new URL(`/vehicle/index.html?id=${encodeURIComponent(vehicle.id)}`, window.location.origin, ).href,
        ]);

        const csv = [headers, ...rows]
            .map((row) => row.map(escapeCsvValue).join(","))
            .join("\r\n");

        downloadFile(
            `\uFEFF${csv}`,
            "mills-automotive-favorites.csv",
            "text/csv;charset=utf-8",
        );
    } catch (error) {
        statusElement.textContent = "Unable to export favorites as CSV.";
        console.error("Failed to export favorites as CSV:", error);
    }
}

function exportFavoritesAsJson() {
    try {
        const favorites = getFavorites();

        if (favorites.length === 0) {
            statusElement.textContent = "There are no favorites to export.";
            return;
        }

        downloadFile(
            JSON.stringify(favorites, null, 2),
            "mills-automotive-favorites.json",
            "application/json",
        );
    } catch (error) {
        statusElement.textContent = "Unable to export favorites as JSON.";
        console.error("Failed to export favorites as JSON:", error);
    }
}

function escapeCsvValue(value) {
    return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function downloadFile(content, filename, contentType) {
    const file = new Blob([content], { type: contentType });
    const downloadUrl = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = downloadUrl;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
}