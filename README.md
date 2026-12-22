# Stockroom — Online Product Management System

[**Open the live demo**](https://stockroom-jm-products.glassymalt8.chatgpt.site)

The public demo starts with six sample products. Changes stay in your browser and do not affect other visitors.

Stockroom is a React.js application for managing products. It starts with six products and saves each change to `data/products.json` through a local Node.js API.

## Run locally

Install Node.js 22.12 or later with npm. Clone this repository or extract its ZIP file, open a terminal in the folder containing `package.json` and run the following commands.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite, usually http://localhost:5173. The Vite server runs the API and the React client together. Keep the terminal open and press Ctrl+C to stop the server. The first installation needs an internet connection.

## Try the application

1. Select **Add product**. Enter a name, category, rupee price and whole-number stock quantity.
2. Search for a name or category. The filter selects items in stock (6 or more), low on stock (1–5), or out of stock (0). The summary always covers the full catalogue.
3. Select the pencil icon to edit a record. Change the price or quantity and select **Save changes**. Reload to see the saved record.
4. Select the bin icon and confirm **Delete product** to remove it.

## Check and build

```sh
npm test
npm run build
npm run preview
```

The API test uses a temporary copy of the catalogue. The preview command serves the compiled client and the API. Hosting the contents of `dist` alone will leave the API unavailable.

## Build the static demo

Run `npm run build:pages` to create a self-contained `docs/` site using relative URLs. It can be served from a repository subfolder. Check that `data/products.json` holds only sample data before building, since this file is copied into the site.

The demo fetches `products.json` on the first visit. Edits stay in this browser's local storage. Other visitors receive their own copies. Clearing site data resets the sample. The normal development and preview commands still use the Node.js API.

## Implementation

- `src/App.jsx` loads the catalogue with `useEffect`, dispatches successful API responses with `useReducer` and manages filters and dialogs with `useState`.
- `src/catalog.js` holds the reducer, search, stock classification and shared validation rules.
- `src/ProductDialog.jsx` handles form input and delete confirmation. `src/ProductTable.jsx` displays filtered rows.
- `vite.config.js` mounts `api.js` as middleware on Vite's development and preview servers.

| Method | Endpoint | Result |
| --- | --- | --- |
| GET | `/api/products` | All products |
| POST | `/api/products` | Created product with a new ID |
| PUT | `/api/products/:id` | Updated product with the same ID |
| DELETE | `/api/products/:id` | Deleted product |

Send `name`, `category`, `price` and `stock` in a JSON object for POST and PUT. The API validates the fields before replacing the data file.

Use one server process at a time. This local demonstration has no authentication or database and is intended for a single user. Keep a copy of the original JSON file if you want to restore the starting products.
