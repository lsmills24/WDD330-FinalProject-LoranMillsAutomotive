const FAVORITES_STORAGE_KEY = "mills-automotive-favorites";

export function getFavorites() {
    const savedFavorites = localStorage.getItem(FAVORITES_STORAGE_KEY);

    if (!savedFavorites) {
        return [];
    }

    const favorites = JSON.parse(savedFavorites);

    if (!Array.isArray(favorites)) {
        throw new Error("Saved favorites data is not a list.");
    }

    return favorites;
}

export function isFavorite(vehicleId) {
    return getFavorites().some(
        (vehicle) => String(vehicle.id) === String(vehicleId),
    );
}

export function addFavorite(vehicle) {
    if (!vehicle || vehicle.id === undefined || vehicle.id === null) {
        throw new Error("Cannot favorite a vehicle without an ID.");
    }

    const favorites = getFavorites();
    const alreadySaved = favorites.some(
        (savedVehicle) => String(savedVehicle.id) === String(vehicle.id),
    );

    if (alreadySaved) {
        return;
    }

    favorites.push(vehicle);
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
}

export function removeFavorite(vehicleId) {
    const favorites = getFavorites().filter(
        (vehicle) => String(vehicle.id) !== String(vehicleId),
    );

    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
}

export function renderListWithTemplate(template, parentElement, list, position = "afterbegin", clear = false) {
  const htmlStrings = list.map(template);
  // if clear is true we need to clear out the contents of the parent.
  if (clear) {
    parentElement.innerHTML = "";
  }
  parentElement.insertAdjacentHTML(position, htmlStrings.join(""));
}

export function renderWithTemplate(template, parentElement, data, callback) {
    if (!parentElement) {
        throw new Error("Cannot render template: target element not found in the DOM.");
    }
    parentElement.innerHTML = template;
    if (typeof callback === "function") {
        callback(data);
  }
}

async function loadTemplate(path) {
    const res = await fetch(path);

    if (!res.ok) {
        throw new Error(`Failed to load template from ${path}: ${res.status} ${res.statusText}`);
    }
    return res.text();
}

export async function loadHeaderFooter() {
    // load the header & footer paths
    const headerTemplate = await loadTemplate("/partials/header.html");
    const footerTemplate = await loadTemplate("/partials/footer.html");
    // const [headerTemplate, footerTemplate] = await Promise.all([
    //     loadTemplate("/partials/header.html"),
    //     loadTemplate("/partials/footer.html")
    // ]);

    // load the header and footer elements from the DOM
    const headerElement = document.querySelector("#main-header");
    const footerElement = document.querySelector("#main-footer");
    // render the header and footer templates into the DOM
    renderWithTemplate(headerTemplate, headerElement);
    renderWithTemplate(footerTemplate, footerElement);
}

export function createFavoriteToggle(vehicle, { compact = false } = {}) {
    const wrapper = document.createElement("div");
    wrapper.className = compact
        ? "favorite-toggle favorite-toggle--compact"
        : "favorite-toggle";

    const button = document.createElement("button");
    button.type = "button";
    button.className = "favorite-toggle__button";

    const status = document.createElement("span");
    status.className = "favorite-toggle__status";
    status.setAttribute("role", "status");

    const vehicleName = [vehicle.year, vehicle.make, vehicle.model]
        .filter(Boolean)
        .join(" ");

    function updateButton(saved) {
        button.textContent = compact
            ? saved ? "★" : "☆"
            : saved ? "★ Remove from Favorites" : "☆ Add to Favorites";

        button.setAttribute(
            "aria-label",
            `${saved ? "Remove" : "Add"} ${vehicleName} ${saved ? "from" : "to"} favorites`,
        );
        button.setAttribute("aria-pressed", String(saved));
    }

    try {
        updateButton(isFavorite(vehicle.id));
    } catch (error) {
        button.disabled = true;
        status.textContent = "Unable to read favorites from this browser.";
        console.error("Failed to read favorites:", error);
    }

    button.addEventListener("click", () => {
        try {
            const saved = isFavorite(vehicle.id);

            if (saved) {
                removeFavorite(vehicle.id);
            } else {
                addFavorite(vehicle);
            }

            updateButton(!saved);
            status.textContent = "";
        } catch (error) {
            status.textContent = "Unable to update favorites.";
            console.error("Failed to update favorites:", error);
        }
    });

    wrapper.append(button, status);
    return wrapper;
}

export function renderVehicleCards(vehicles, listElement) {
    if (!listElement) {
        throw new Error("Cannot render vehicle cards: target list element not found.");
    }

    const cards = vehicles.map((vehicle) => {
        if (!vehicle || vehicle.id === undefined || vehicle.id === null) {
            throw new Error("Invalid vehicle data: missing vehicle ID.");
        }

        const listItem = document.createElement("li");
        const article = document.createElement("article");
        const link = document.createElement("a");
        const title = document.createElement("h3");

        article.className = "vehicle-card";
        link.className = "vehicle-card__link";
        link.href = `/vehicle/index.html?id=${encodeURIComponent(vehicle.id)}`;

        if (vehicle.image_url) {
            const image = document.createElement("img");
            image.className = "vehicle-card__image";
            image.src = vehicle.image_url;
            image.alt = `Illustration of ${vehicle.year} ${vehicle.make} ${vehicle.model}`;
            image.loading = "lazy";
            link.append(image);
        }

        title.className = "vehicle-card__title";
        title.textContent = [vehicle.year, vehicle.make, vehicle.model]
            .filter(Boolean)
            .join(" ");
        link.append(title);

        article.append(link, createFavoriteToggle(vehicle, { compact: true }));
        listItem.append(article);
        return listItem;
    });

    listElement.replaceChildren(...cards);
}
