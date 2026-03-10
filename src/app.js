import express from 'express';
import authRoute from './routes/auth.routes.js';
import accountRoute from './routes/account.routes.js';
import transactionRoute from './routes/transaction.routes.js';
import cors from 'cors';
import cookieParser from 'cookie-parser';


const app = express();


app.use(cors());
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRoute);
app.use("/api/accounts", accountRoute);
app.use("/api/transactions", transactionRoute);


export default app;