const express = require("express");
const session = require("express-session");
const https = require("https");
const fs = require("fs");

const crypto = require("crypto");

const {
    getAccount,
    transfer,
    transactions
} = require("../shared/database");


const app = express();

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// ==========================================
// SESSION CONFIGURATION
// ==========================================

app.use(
    session({
        name: "bank.sid",
        secret: "csrf-lab-secret-change-me",
        resave: false,
        saveUninitialized: false,

        cookie: {
            httpOnly: true,
            secure: true,
            sameSite: "none",
            maxAge: 15* 60 * 1000
        }
    })
);

// ==========================================
// AUTHENTICATION
// ==========================================

app.post("/login", (req, res) => {
    const { username, password } = req.body;

    const account = getAccount(username);

    if (!account || account.password !== password) {
        return res.status(401).send("Invalid credentials");
    }

    req.session.regenerate((err) => {
        if (err) {
            return res.status(500).send("Session error");
        }

        req.session.user = account.username;

        req.session.save((err) => {
            if (err) {
                return res.status(500).send("Session save error");
            }

            return res.send("Authenticated successfully!");
        });
    });
});

// ==========================================
// ACCOUNT INFORMATION
// ==========================================

app.get("/balance", (req, res) => {
    if (!req.session.user){
        return res.status(401).json({
            error: "Unauthenticated"
        });
    };

    const account = getAccount(req.session.user);

    res.json({
        username: account.username,
        balance: account.balance,
    });
});

app.get("/transactions", (req, res) => {
    if (!req.session.user){
        return res.status(401).json({
            error: "Unauthenticated"
        });
    };

    res.json(transactions);
})

// ==========================================
// CSRF VULNERABLE ENDPOINT
// ==========================================
app.post("/transfer/vulnerable", (req, res) => {
    if (!req.session.user){
        return res.status(401).json({
            error: "Unauthenticated"
        });
    };

    try {
        const {recipient, amount} = req.body;
        const transaction = transfer(
            req.session.user,
            recipient,
            Number(amount),
        );

        res.json({
            message: "Tranfer Completed",
            transaction
        });
    }   catch (error){
        res.status(400).json({
            error: error.message
        });
    }
});
// ==========================================
// CSRF TOKEN GENERATION
// ==========================================

app.get("/csrf-token", (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            error: "Unauthenticated"
        });
    }

    if (!req.session.csrfToken) {
        req.session.csrfToken = crypto
            .randomBytes(32)
            .toString("hex");
    }

    res.json({
        csrfToken: req.session.csrfToken
    });
})

// ==========================================
// CSRF PROTECTION MIDDLEWARE
// ==========================================

function csrfProtection(req, res, next) {
    const sessionToken = req.session.csrfToken;
    const requestToken = req.get("X-CSRF-TOKEN");

    if (!sessionToken || !requestToken) {
        return res.status(403).json({
            error: "CSRF token missing"
        });
    }

    const sessionBuffer = Buffer.from(sessionToken);
    const requestBuffer = Buffer.from(requestToken);

    if (
        sessionBuffer.length !== requestBuffer.length ||
        !crypto.timingSafeEqual(sessionBuffer, requestBuffer)
    ) {
        return res.status(403).json({
            error: "Invalid CSRF token"
        });
    }

    next();
}

// ==========================================
// CSRF PROTECTED ENDPOINT
// ==========================================
app.post(
    "/transfer/protected", 
    
    (req, res, next) => {
        if (!req.session.user) {
            return res.status(401).json({
                error: "Unauthenticated"
            });
        }

        next();
    },
        csrfProtection,

        (req, res) => {
            try{
                    
                const {recipient, amount} = req.body;
                const transaction = transfer(
                    req.session.user,
                    recipient,
                    Number(amount),
                );

                res.json({
                    message: "Tranfer Completed",
                    transaction
                });
            }   catch (error){
                res.status(400).json({
                    error: error.message
                });
            }
});

// ==========================================
// BANK INTERFACE
// ==========================================
app.get("/", (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <title>Experimental Bank</title>
        </head>
        <body>
            <h1>Experimental Bank</h1>

            <form method="POST" action="/login">
                <input name="username" value="carlos">
                <input
                    name="password"
                    value="carlos123"
                    type="password"
                >
                <button type="submit">Login</button>
            </form>
        </body>
        </html>
    `);
});

// ==========================================
// HTTPS SERVER
// ==========================================

const options = {
    key: fs.readFileSync("certs/localhost-key.pem"),
    cert: fs.readFileSync("certs/localhost.pem")
};

https.createServer(options, app).listen(3000, () => {
  console.log("Vulnerable bank: https://bank.test:3000");
});