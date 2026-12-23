const path = require("path");
const dotenv = require("dotenv");

dotenv.config({
    path: path.join(process.cwd(), ".env.local")
});

const crypto = require("crypto");

const SESSION_DURATION = 8 * 60 * 60 * 1000;

// Create a secure session token
function createSession() {
    const payload = {
        admin: true,
        expires: Date.now() + SESSION_DURATION
    };

    const encodedPayload = Buffer
        .from(JSON.stringify(payload))
        .toString("base64url");

    const signature = crypto
        .createHmac("sha256", process.env.ADMIN_SESSION_SECRET)
        .update(encodedPayload)
        .digest("base64url");

    return `${encodedPayload}.${signature}`;
}

module.exports = async (req, res) => {

    // Only allow POST requests
    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            message: "Method not allowed."
        });
    }

    const adminPassword = process.env.ADMIN_PASSWORD;
    const sessionSecret = process.env.ADMIN_SESSION_SECRET;

    // Check server configuration
    if (!adminPassword || !sessionSecret || sessionSecret.length < 64) {
        return res.status(500).json({
            success: false,
            message: "Admin authentication is not configured."
        });
    }

    const { password } = req.body || {};

    if (typeof password !== "string" || !password) {
        return res.status(400).json({
            success: false,
            message: "Please enter your admin password."
        });
    }

    // Compare passwords safely
    const submittedPassword = Buffer.from(password);
    const savedPassword = Buffer.from(adminPassword);

    const passwordMatches =
        submittedPassword.length === savedPassword.length &&
        crypto.timingSafeEqual(submittedPassword, savedPassword);

    if (!passwordMatches) {
        return res.status(401).json({
            success: false,
            message: "Incorrect admin password."
        });
    }

    // Create authenticated session
    const token = createSession();

    const secureCookie = process.env.NODE_ENV === "production"
        ? "; Secure"
        : "";

    res.setHeader(
        "Set-Cookie",
        `admin_session=${token}; HttpOnly; Path=/api; SameSite=Strict; Max-Age=28800${secureCookie}`
    );

    return res.status(200).json({
        success: true,
        message: "Admin login successful."
    });
};