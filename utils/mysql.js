import mysql2 from "mysql2/promise.js"

export async function initsqlDb(){
    const initConnection = await mysql2.createConnection({
    host: "localhost",
    user: "root",
    password: "root",
    port: 3306,
  });
  const CREATE_DB_QUERY = `CREATE DATABASE IF NOT EXISTS ecommerce;`;

  const USE_DB_QUERY = "USE ecommerce;";

  const CREATE_TABLE_QUERY = `CREATE TABLE IF NOT EXISTS orders (
                              id INT PRIMARY KEY AUTO_INCREMENT,
                              productId VARCHAR(24) NOT NULL,
                              quantity INT NOT NULL,
                              customerName VARCHAR(255) NOT NULL,
                              totalPrice DECIMAL(10,2) NOT NULL,
                              orderDate DATETIME DEFAULT CURRENT_TIMESTAMP
                              )`;

  await initConnection.query(CREATE_DB_QUERY);
  await initConnection.query(USE_DB_QUERY);
  await initConnection.query(CREATE_TABLE_QUERY);

  await initConnection.end();
}

let connSql = null;

export async function getMysqlConnection(){
  if (connSql) return connSql;
  else {
    const connSql = await mysql2.createConnection({
      host: "localhost",
      user: "root",
      password: "root",
      port: 3306,
      database: "ecommerce",
    });
    return connSql;
  }
}