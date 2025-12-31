import { initsqlDb,getMysqlConnection } from "./utils/mysql.js";
import { initMongoDb,getMongoDbConnection } from "./utils/mongodb.js";

import express from "express"
import products from "./routes/products.js"
import orders from "./routes/orders.js"
const app = express();
const PORT = process.env.PORT || 8000;
// Body parser
app.use(express.json());

// Attaches db connection to req object
app.use(async (req, res, next) => {
  req.mongoConn = await getMongoDbConnection();
  req.sqlConn = await getMysqlConnection()
  next();
});


app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});
app.use("/api/orders",orders)
app.use("/api/products", products);

app.listen(PORT, async () => {
  await initMongoDb();
  await initsqlDb();
  console.log(`Servers is running on port ${PORT}...`);
});




