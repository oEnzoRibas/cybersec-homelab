const express = require("express");
const https = require("https");
const fs = require("fs");
const path = require("path");

const app = express();

app.use(express.static(path.join(__dirname, "public")));

const options = {
    key: fs.readFileSync("certs/localhost-key.pem"),
    cert: fs.readFileSync("certs/localhost.pem")
};

https.createServer(options, app).listen(4000, () => {
    console.log("Attacker: https://attacker.test:4000");
});