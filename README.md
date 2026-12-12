# FoodDash — Food Delivery System

A Database Management System project with an interactive HTML/CSS/JavaScript front-end and an Oracle SQL database design.

## Run the website

Run `npm install` once, then `npm start` and open `http://localhost:3000` in a browser. The app needs the server for its menu API and to serve photos from `photos/`; opening `index.html` directly will not load the menu. If Oracle is unavailable, the server starts in demo mode.

## Set up the Oracle database

1. Open Oracle SQL Developer and connect to your Oracle database.
2. Open and run `food_delivery_oracle.sql` as a script.
3. The script creates these normalized tables: `users`, `menu_items`, `delivery_agents`, `orders`, `order_items`, and `payments`.
   - `menu_items` now also stores `image_url`, so item photos from the `photos/` folder can be saved and served by the app.

## Run the app with Oracle backend

1. Install dependencies:
```bash
npm install
```
2. Set Oracle connection values in your environment or update `server.js` directly:
   - `ORACLE_USER` (default: `fooddash`)
   - `ORACLE_PASSWORD` (default: `V9soQCmAjz6D`)
   - `ORACLE_CONNECT` (for example `localhost/XEPDB1`)
3. Start the server:
```bash
npm start
```
4. Open `http://localhost:3000` in your browser.

### Sample accounts
- Customer: `user@fooddash.com` / `user123`
- Admin: `sayif242-15-171@diu.edu.bd` / `andaparateam`

## Database relationships

`User → Orders → Order Items → Menu Items ← Restaurants`  
`Orders → Delivery Agents`

The included SQL also contains sample records and four useful reporting queries for demonstration.
