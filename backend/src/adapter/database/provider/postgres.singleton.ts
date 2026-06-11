import { _config } from '../../../config/config.js';
import { drizzle } from "drizzle-orm/node-postgres";
import {Pool} from "pg";
import * as schema from "../../../infrastructure/postgres/schema.js";
import { logger } from '../../../utils/logger.js';
import { IDbProvider } from '../db.interface.js';

export class PostgresSingleton implements IDbProvider {
    private static instance: PostgresSingleton;
    private pool: Pool;
    public db: ReturnType<typeof drizzle>;
    private connected = false;

    private constructor() {
        this.pool = new Pool({
            connectionString: _config.DATABASE_URI,
            ssl: { rejectUnauthorized: false }
        });
        this.db = drizzle(this.pool, { schema });
    }

    // singleton instance
    static getInstance(): PostgresSingleton {
        if (!PostgresSingleton.instance) {
            PostgresSingleton.instance = new PostgresSingleton();
        }
        return PostgresSingleton.instance;
    }


    // connect to the database
    async connect(): Promise<void> {
        if (this.connected) return;

        try {
            const client = await this.pool.connect();
            this.connected = true;
            logger.info("Successfully connected to the PostgreSQL database");
            client.release();
        } catch (error) {
            logger.fatal(error, "PostgreSQL Database connection failed");
            process.exit(1);
        }
    }

    // disconnect from the database

    async disconnect(): Promise<void> {
        if (this.connected) {
            await this.pool.end();
            this.connected = false;
            logger.info("PostgreSQL database disconnected");
        }
    }

    // get the database connection

    getConnection() {
        if (!this.connected) {
            throw new Error("PostgreSQL not connected");
        }
        return this.db;
    }
}
