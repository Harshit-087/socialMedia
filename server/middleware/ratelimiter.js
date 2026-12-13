// middlewares/rateLimiter.js

import { rateLimit, ipKeyGenerator } from "express-rate-limit"
import RedisStore from "rate-limit-redis"
import { redis } from "../config/connection.js"

export const apiLimiter = rateLimit({
  store: new RedisStore({
    prefix: "rl:api:", // Keeps apiLimiter hits separate from authLimiter in Redis
    sendCommand: (...args) => redis.call(...args),
  }),
  keyGenerator: (req) => {
    return req.user?.id || ipKeyGenerator(req.ip)
  },
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 1000,

  message: {
    msg: "Too many requests, please try again later",
  },

  standardHeaders: true,
  legacyHeaders: false,
})

export const authLimiter = rateLimit({
  store: new RedisStore({
    prefix: "rl:auth:", // Keeps authLimiter hits separate from apiLimiter in Redis
    sendCommand: (...args) => redis.call(...args),
  }),
  // No custom keyGenerator needed here since the default already uses ipKeyGenerator(req.ip)
  windowMs: 15 * 60 * 1000,
  limit: 100,

  message: {
    msg: "Too many login attempts, try later",
  },

  standardHeaders: true,
  legacyHeaders: false,
})
