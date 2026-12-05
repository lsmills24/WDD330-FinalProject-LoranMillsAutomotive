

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

export function renderVehicleCards(vehicles, listElement) {
    if (!listElement) {
        throw new Error("Cannot render vehicle cards: target list element not found in the DOM.");
    }

    const cards = vehicles.map((vehicle) => {
        if (!vehicle || !vehicle.id) {
            throw new Error("Invalid vehicle data: missing 'id' property.");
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
        title.textContent = [vehicle.year, vehicle.make, vehicle.model].filter(Boolean).join(" ");
        link.append(title);
        article.append(link);
        listItem.append(article);
        return listItem;
    });

    listElement.replaceChildren(...cards);
}