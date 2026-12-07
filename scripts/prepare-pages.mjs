import { copyFileSync } from "node:fs";

// GitHub Pages serves 404.html for client-side routes like /renta/admin.
// Copying the built index keeps React Router working on refresh.
copyFileSync("dist/index.html", "dist/404.html");
