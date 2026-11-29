const mongoose = require("mongoose");
const dns = require("dns");

dns.setServers(["1.1.1.1", "8.8.8.8"]);

async function ConnectToDatabase() {
    await mongoose.connect(process.env.MONGO_URL);
    console.log("connected to mongodb");

}

module.exports = ConnectToDatabase;