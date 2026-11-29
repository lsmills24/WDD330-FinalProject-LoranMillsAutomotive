# BYU-Pathway Worldwide Online

# WDD 330 - Web Frontend Development II

# WDD330-FinalProject-MillsAutomotive

Trello Board: https://trello.com/b/oNC2SHHm/wdd330-final-project-mills-automotive 
Render Live Site: 
Main Github Repo: https://github.com/lsmills24/WDD330-FinalProject-LoranMillsAutomotive

Loran Mills - lmills4@byupathway.edu 


Common Workflow Commands

- npm run lint to run ESLint against your code to find errors.
- npm run format to run Prettier to automatically format your code.
- npm run start starts up a local server and updates on any JS or CSS/SCSS
- npm run build to build final files when you are ready to turn in.

Vehicle API Configuration

The Express proxy reads API keys from a root .env file. Copy .env.example 
to .env, then set CARSPECS_API_KEY and, when available, 
CARVECTOR_API_KEY. Keep .env private; API keys must not be added to 
frontend code or committed.

The VIN lookup page is available at /vin/ and uses the CarSpecsAPI VIN 
decoder. The VIN decoder endpoint requires a Starter plan or higher.