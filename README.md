# BYU-Pathway Worldwide Online
# WDD 330 - Web Frontend Development II

# WDD330-FinalProject-MillsAutomotive

Trello Board: https://trello.com/b/oNC2SHHm/wdd330-final-project-mills-automotive
Render Live Site: https://wdd330-finalproject-loranmillsautomotive.onrender.com/index.html
Main Github Repo: https://github.com/lsmills24/WDD330-FinalProject-LoranMillsAutomotive

Loran Mills - lmills4@byupathway.edu 

# Mills Automotive

Mills Automotive is a vehicle research website built with HTML, CSS, and
JavaScript. Visitors can browse featured vehicles, search by make, model, or
year, view vehicle details, save favorites, and decode a VIN.

## Features

- Browse vehicles by make, model, and year.
- View vehicle details and available vehicle images.
- Save and remove favorites; export the list as CSV or JSON.
- Decode VINs using the free NHTSA vPIC API.
- Submit a demo inquiry form. It validates and displays a confirmation but
  does not send or store inquiries.

## Technology

- HTML, CSS, and vanilla JavaScript
- Vite for local development and production builds
- A small Node.js HTTP server that proxies vehicle API requests

CarVector provides vehicle search and detail data. CarSpecsAPI provides make
and model data. API keys are kept on the server and must not be added to
frontend code.

## Run locally

Requires Node.js and npm.
    npm install
    npm run start	    Start the Vite development server
    npm run api	        Start the local Node.js API proxy using src/.env
    npm run build	    Create the production build
    npm run preview	    Preview the production build locally
    npm test	        Run tests with Node.js's test runner

1. Install dependencies:

    ```bash