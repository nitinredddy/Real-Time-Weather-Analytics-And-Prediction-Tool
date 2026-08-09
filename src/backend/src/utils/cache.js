import NodeCache from "node-cache";

export const weatherCache = new NodeCache({ stdTTL: 3600 }); // 1 hour TTL
