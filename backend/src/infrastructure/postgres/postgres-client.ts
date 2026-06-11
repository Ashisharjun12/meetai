import DbFactory from "../../adapter/database/db.factory.js";

export const db = DbFactory.getPostgres().db;
