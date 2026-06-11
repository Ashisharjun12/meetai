import express,{ Application } from "express";
import { errorHandler } from "./shared/errors/apiHandler.js";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { httpLogger } from "./shared/middlewares/logger.middleware.js";





export class App{
    private app:Application;

    constructor(){
        this.app = express();
        this.app.set("trust proxy", 1);
        this.setupMiddleware();
        this.setupRoutes();
        this.setupErrorHandling();
    }

    private setupMiddleware() {
        const corsOption = {
            origin: ["http://localhost:5173"],
            methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
            credentials: true,
        };
         this.app.use(helmet());
        this.app.use(cors(corsOption));
        this.app.use(httpLogger);
        this.app.use(express.json());
        this.app.use(cookieParser());
        this.app.use(express.urlencoded({ extended: true }))

    }


    private setupRoutes() {
        // health route
        this.app.get("/health", (_req, res) => {
            res.status(200).json({ message: "Nero Backend is Live" })
        })

        // global ratelimter todo

        // route imports
        const prefix = "/api/v1"
    }

    private setupErrorHandling() {
        this.app.use(errorHandler);
    }

     public getApp() {
        return this.app;
    }



}


export default App;