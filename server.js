import { createServer } from "node:http";

const port = Number(process.env.PORT) || 3001;
const allowedParams = ["year", "make", "model", "limit", "offset"];

function sendJson(response, status, data) {
    response.writeHead(status, { "content-type": "application/json; charset=utf-8", });
    response.end(JSON.stringify(data));
}

const server = createServer(async (request, response) => {
    const requestUrl = new URL(request.url ?? "/", "http://localhost");
    const isSearchRequest = requestUrl.pathname === "/api/vehicles";
    const isMakesRequest = requestUrl.pathname === "/api/makes";
    const vehicleMatch = requestUrl.pathname.match(/^\/api\/vehicles\/([a-zA-Z0-9_-]+)$/, );
    const modelsMatch = requestUrl.pathname.match(/^\/api\/makes\/([a-zA-Z0-9_-]+)\/models$/, );
    const vinMatch = requestUrl.pathname.match(/^\/api\/vin\/([A-HJ-NPR-Z0-9]{17})$/i, );
    const allowedOrigin = process.env.FRONTEND_ORIGIN;
    const origin = request.headers.origin;

    if (origin && origin === allowedOrigin) {
        response.setHeader("Access-Control-Allow-Origin", origin);
        response.setHeader("Vary", "Origin");
    }

    if (request.method !== "GET" || (!isSearchRequest && !isMakesRequest && !vehicleMatch && !modelsMatch && !vinMatch)) {
        sendJson(response, 404, { error: "Not found" });
        return;
    }

    if (vinMatch) {
        try {
            const upstreamUrl = new URL(
                `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValuesExtended/${encodeURIComponent(vinMatch[1])}`,
            );
            upstreamUrl.searchParams.set("format", "json");

            const upstreamResponse = await fetch(upstreamUrl);
            response.writeHead(upstreamResponse.status, {
                "content-type": upstreamResponse.headers.get("content-type")
                    ?? "application/json; charset=utf-8",
            });
            response.end(await upstreamResponse.text());
        } catch (error) {
            console.error("NHTSA VIN proxy request failed:", error);
            sendJson(response, 502, { error: "Unable to reach NHTSA VIN decoder" });
        }
        return;
    }

    const apiName = isMakesRequest || modelsMatch ? "CarSpecsAPI" : "CarVector API";
    const apiBase = isMakesRequest || modelsMatch ? process.env.CARSPECS_API_BASE_URL :process.env.CARVECTOR_API_BASE_URL;
    const apiKey = isMakesRequest || modelsMatch ? process.env.CARSPECS_API_KEY : process.env.CARVECTOR_API_KEY;

    if (!apiBase || !apiKey) {
        sendJson(response, 500, { error: `Missing ${apiName} configuration` });
        return;
    }

    try {
        const upstreamPath = isMakesRequest
            ? "/cars/makes"
            : modelsMatch
            ? `/cars/makes/${encodeURIComponent(modelsMatch[1])}/models`
            : vehicleMatch
            ? `/vehicles/${encodeURIComponent(vehicleMatch[1])}`
            : "/vehicles";
        const upstreamUrl = new URL(
            `${apiBase.replace(/\/+$/, "")}${upstreamPath}`,
        );

        if (isSearchRequest) {
            for (const param of allowedParams) {
                const value = requestUrl.searchParams.get(param);
                if (value) {
                    upstreamUrl.searchParams.set(param, value);
                }
            }
        }

        const headers = isMakesRequest || modelsMatch
            ? { "X-Api-Key": apiKey }
            : { Authorization: `Bearer ${apiKey}` };
        const upstreamResponse = await fetch(upstreamUrl, { headers });

        response.writeHead(upstreamResponse.status, { "content-type": upstreamResponse.headers.get("content-type") ?? "application/json; charset=utf-8", });
        response.end(await upstreamResponse.text());
    } catch (error) {
        console.error(`${apiName} proxy request failed:`, error);
        sendJson(response, 502, { error: `Unable to reach ${apiName}` });
    }
});

server.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});