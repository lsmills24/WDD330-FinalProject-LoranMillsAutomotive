const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");

function apiUrl(path) {
    return `${API_BASE_URL}${path}`;
}

export default class ExternalServices {
    async searchVehicles({ year, make, model, limit, offset } = {}) {
        const params = new URLSearchParams();

        for (const [key, value] of Object.entries({ year, make, model, limit, offset })) {
            if (value !== undefined && value !== null && value !== "") {
                params.set(key, String(value));
            }
        }

        const query = params.toString();
        const response = await fetch(
            apiUrl(`/api/vehicles${query ? `?${query}` : ""}`),
        );
        const data = await response.json();

        if (!response.ok) {
            const apiError = data?.error;
            const message = typeof apiError === "string" ? apiError : apiError?.message ?? `Vehicle search failed (${response.status})`;
            throw new Error(message);
        }

        if (!Array.isArray(data?.results)) {
            throw new Error("CarVector returned an unexpected vehicle response.");
        }

        return data.results;
    }

    async getVehicle(id) {
        const response = await fetch(
            apiUrl(`/api/vehicles/${encodeURIComponent(id)}`),
        );
        const data = await response.json();

        if (!response.ok) {
            const apiError = data?.error;
            const message = typeof apiError === "string"
                ? apiError
                : apiError?.message ??
                  `Vehicle detail request failed (${response.status})`;
            throw new Error(message);
        }

        if (!data || data.id !== id) {
            throw new Error("CarVector returned unexpected vehicle details.");
        }

        return data;
    }

    async getMakes() {
        const response = await fetch(apiUrl("/api/makes"));
        const data = await response.json();

        if (!response.ok) {
            const apiError = data?.error;
            const message = typeof apiError === "string"
                ? apiError
                : apiError?.message ?? `Vehicle makes request failed (${response.status})`;
            throw new Error(message);
        }

        if (data?.success !== true || !Array.isArray(data.data)) {
            throw new Error("CarSpecsAPI returned unexpected vehicle makes response.");
        }

        return data.data;
    }

    async getModels(makeId) {
        const response = await fetch(
            apiUrl(`/api/makes/${encodeURIComponent(makeId)}/models`),
        );
        const data = await response.json();

        if (!response.ok) {
            const apiError = data?.error;
            const message = typeof apiError === "string"
                ? apiError
                : apiError?.message ?? `Vehicle models request failed (${response.status})`;
            throw new Error(message);
        }

        if (data?.success !== true || !Array.isArray(data.data)) {
            throw new Error("CarSpecsAPI returned an unexpected vehicle models response.");
        }

        return data.data;
    }

    async decodeVin(vin) {
        const response = await fetch(
            apiUrl(`/api/vin/${encodeURIComponent(vin)}`),
        );
        const data = await response.json();

        if (!response.ok) {
            const apiError = data?.error;
            const message = typeof apiError === "string"
                ? apiError
                : apiError?.message ?? `VIN decode failed (${response.status})`;
            throw new Error(message);
        }

        const vehicle = data?.Results?.[0];

        if (!vehicle) {
            throw new Error("NHTSA returned no decoded vehicle data.");
        }

        return vehicle;
    }
}