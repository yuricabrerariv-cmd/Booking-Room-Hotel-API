const { MongoClient } = require("mongodb");

const uri = "mongodb://localhost:27017";
const client = new MongoClient(uri);

let db;

async function connectToDatabase() {
  if (!db) {
    await client.connect();
    db = client.db("hotelAPI");
    console.log("Connected to MongoDB");
  }
  return db;
}

module.exports = { connectToDatabase };