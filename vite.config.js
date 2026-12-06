import { resolve } from "node:path";

const projectRoot = process.cwd();

export default {
    root: "src",
    build: {
        rollupOptions: {
            input: {
                home: resolve(projectRoot, "src/index.html"),
                make: resolve(projectRoot, "src/cat/make.html"),
                model: resolve(projectRoot, "src/cat/model.html"),
                year: resolve(projectRoot, "src/cat/year.html"),
                vehicle: resolve(projectRoot, "src/vehicle/index.html"),
                inquiry: resolve(projectRoot, "src/inquiry/index.html"),
                vin: resolve(projectRoot, "src/vin/index.html"),
                favorites: resolve(projectRoot, "src/favorites/index.html"),
            },
        },
    },
    server: {
        proxy: {
            "/api": {
                target: "http://localhost:3001",
                changeOrigin: true,
            },
        },
    },
};