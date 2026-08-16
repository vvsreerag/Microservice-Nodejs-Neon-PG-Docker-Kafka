import { config } from "dotenv";
import path, { resolve } from "path";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit, { MINUTE } from "express-rate-limit";

import { AppError, errorHandler, httpLogger, logger, successResponse } from "shared";
import { createProxyMiddleware } from "http-proxy-middleware";
import { gatewayAuth } from "./middleware/gatewayAuth";

config({ path: resolve(process.cwd(), ".env") });
config({ path: resolve(process.cwd(), "../../.env") });

const PORT = process.env.PORT || 3000;
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || "http://localhost:3001";

const app = express();

app.use(cors());
app.use(helmet());


app.use(rateLimit({
    windowMs: 15 * MINUTE,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false,


}))

app.use(httpLogger);

app.use("/health", (_req, res) => {
    successResponse(res, {
        service: "api-gateway",
    });
});

app.use("/auth", gatewayAuth, createProxyMiddleware({
    target: AUTH_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: (path) => `/auth${path}`
}))

app.use((_req, _res, next) => {
    next(new AppError(404, "Requested route not found"));
})

app.use(errorHandler);

app.listen(PORT, () => {
    logger.info(`API Gateway running on port ${PORT}`);
})