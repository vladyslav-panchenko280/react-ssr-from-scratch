import fastify from "fastify";
import fastifyStatic from "@fastify/static";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path, { dirname } from "node:path";
import { renderToString } from "react-dom/server";
import { createElement as h } from "react";
import App from "../components/App.js";

// Configuration
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || "development";
const ROOT_PLACEHOLDER = "<!--ROOT-->";

// Setup paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = path.join(__dirname, "..");
const distPath = path.join(projectRoot, "dist");
const htmlTemplatePath = path.join(distPath, "index.html");

// Validate build exists
if (!existsSync(htmlTemplatePath)) {
  console.error(
    'Error: Build directory not found. Please run "npm run build" first.',
  );
  process.exit(1);
}

// Load HTML template
let htmlTemplate;
try {
  htmlTemplate = readFileSync(htmlTemplatePath, "utf8");
} catch (error) {
  console.error("Error reading HTML template:", error.message);
  process.exit(1);
}

const [htmlStart, htmlEnd] = htmlTemplate.split(ROOT_PLACEHOLDER);

if (!htmlEnd) {
  console.error(
    `Error: HTML template must contain ${ROOT_PLACEHOLDER} placeholder`,
  );
  process.exit(1);
}

// Initialize and start server
async function startServer() {
  const app = fastify({
    logger: NODE_ENV === "development",
  });

  try {
    await app.register(fastifyStatic, {
      root: distPath,
      prefix: "/",
    });
  } catch (error) {
    app.log.error("Error registering static file plugin:", error);
    process.exit(1);
  }

  // SSR route
  app.get("/", async (req, reply) => {
    try {
      reply.type("text/html");

      const reactAppHtml = renderToString(h(App));
      const fullHtml = htmlStart + reactAppHtml + htmlEnd;

      return fullHtml;
    } catch (error) {
      req.log.error("Error rendering React app:", error);
      reply.code(500).send("Internal Server Error");
    }
  });

  // Start server
  try {
    await app.listen({ port: PORT, host: "0.0.0.0" });
    console.log(`Server listening on http://localhost:${PORT}`);
  } catch (error) {
    app.log.error("Error starting server:", error);
    process.exit(1);
  }
}

startServer();
