const { Pool } = require("pg");
const dotenv = require("dotenv");
const { text } = require("express");

//Loading env file
dotenv.config();

//create a connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

pool.connect((err, client, release) => {
  if (err) {
    console.log("Error acquiring client from the pool:", err.stack);
    return;
  }
  client.query("SELECT NOW()", (err, res) => {
    release();
    if (err) {
      console.log("Error executing the connection test query:", err.stack);
    } else {
      console.log("Successfully connected to Neon PostgreSQL!");
    }
  });
});

module.exports = {
    query: (text, params) => pool.query(text,params),
    pool,
};