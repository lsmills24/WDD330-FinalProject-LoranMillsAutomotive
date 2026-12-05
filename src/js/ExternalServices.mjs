export default class ExternalServices {
    async searchVehicles({ year, make, model, limit, offset } = {}) {
        const params = new URLSearchParams();

        for (const [key, value] of Object.entries({ year, make, model, limit, offset })) {
            if (value !== undefined && value !== null && value !== "") {
                params.set(key, String(value));
            }
        }

        const query = params.toString();
        const response = await fetch(`/api/vehicles${query ? `?${query}` : ""}`,);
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
        const response = await fetch(`/api/vehicles/${encodeURIComponent(id)}`);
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
        const response = await fetch("/api/makes");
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
}