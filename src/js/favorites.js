import { getFavorites, loadHeaderFooter, renderVehicleCards, } from "./utils.mjs";

loadHeaderFooter()

const favoritesList = document.querySelector("#favorites-list");
const statusElement = document.querySelector("#favorites-status");
const emptyMessage = document.querySelector("#favorites-empty");
const exportButton = document.querySelector("#export-favorites");

if (!favoritesList || !statusElement || !emptyMessage || !exportButton) {
    console.error("The Favorites page is missing required elements.");
} else {
    favoritesList.addEventListener("click", (event) => {
        if (
            event.target instanceof Element &&
            event.target.closest(".favorite-toggle__button")
        ) {
            renderFavorites();
        }
    });

    exportButton.addEventListener("click", exportFavorites);
    renderFavorites();
}

function renderFavorites() {
    try {
        const favorites = getFavorites();
        const isEmpty = favorites.length === 0;

        renderVehicleCards(favorites, favoritesList);
        favoritesList.hidden = isEmpty;
        emptyMessage.hidden = !isEmpty;
        exportButton.disabled = isEmpty;
        statusElement.textContent = isEmpty
            ? ""
            : `${favorites.length} favorite vehicle${favorites.length === 1 ? "" : "s"} saved.`;
    } catch (error) {
        statusElement.textContent = "Unable to load saved favorites.";
        console.error("Failed to load favorites:", error);
    }
}

function exportFavorites() {
    try {
        const favorites = getFavorites();

        if (favorites.length === 0) {
            statusElement.textContent = "There are no favorites to export.";
            return;
        }

        const file = new Blob(
            [JSON.stringify(favorites, null, 2)],
            { type: "application/json" },
        );
        const downloadUrl = URL.createObjectURL(file);
        const link = document.createElement("a");

        link.href = downloadUrl;
        link.download = "mills-automotive-favorites.json";
        document.body.append(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
    } catch (error) {
        statusElement.textContent = "Unable to export favorites.";
        console.error("Failed to export favorites:", error);
    }
}