import DbFactory from "../adapter/database/db.factory.js";
import { logger } from "../utils/logger.js";

export const db = async () => {
  try {
    // postgres
    const postgresProvider = DbFactory.getPostgres();
    await postgresProvider.connect();

    logger.info("Database connections PostgreSQL established through factory.");

// redis
   //redis for rate limiting and session management
    const redisProvider = DbFactory.getRedis();
    await redisProvider.connect();
    logger.info("Redis connected successfully");

    //bullmq queue redis
    const queueRedisProvider = DbFactory.getQueueRedis();
    await queueRedisProvider.connect();
    logger.info("Redis queue connected successfully");

  } catch (error) {
    logger.error(error, "Failed to connect to the database");
    process.exit(1);
  }
};
