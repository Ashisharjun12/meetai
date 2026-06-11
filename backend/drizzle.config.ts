
import{_config} from "./src/config/config"
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: "./src/postgres/schema.ts",  
  out: "./src/postgres/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: _config.DATABASE_URI!,
    ssl: { rejectUnauthorized: false },
  }

} )