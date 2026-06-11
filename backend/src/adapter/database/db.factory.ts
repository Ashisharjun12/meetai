import { _config } from "../../config/config.js";
import { PostgresSingleton } from "./provider/postgres.singleton.js";
import RedisSingleton, { REDIS_USAGE } from "./provider/redis.singleton.js";

class DbFactory {
  // postgres
  static getPostgres() {
    return PostgresSingleton.getInstance();
  }

// redis
  static getRedis() {
    return RedisSingleton.getConnection(REDIS_USAGE.RATE_LIMIT, _config.REDIS_URI as string);
  }

  //queue redis
  static getQueueRedis() {
    return RedisSingleton.getConnection(REDIS_USAGE.QUEUE, _config.REDIS_QUEUE_URI as string);
  }

}

export default DbFactory;
