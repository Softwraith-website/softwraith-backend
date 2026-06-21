import morgan from "morgan";

// JSON-structured request logger
const jsonFormat = (tokens, req, res) =>
  JSON.stringify({
    method: tokens.method(req, res),
    url: tokens.url(req, res),
    status: Number(tokens.status(req, res)),
    responseTime: `${tokens["response-time"](req, res)} ms`,
    contentLength: tokens.res(req, res, "content-length") || 0,
    remoteAddr: tokens["remote-addr"](req, res),
    userAgent: tokens["user-agent"](req, res),
    timestamp: new Date().toISOString(),
  });

export const requestLogger = morgan(jsonFormat, {
  skip: (req) => req.url === "/api/health",
});
