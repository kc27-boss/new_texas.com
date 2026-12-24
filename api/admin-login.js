
const path = require("path");
const dotenv = require("dotenv");
const crypto = require("crypto");

// Load local environment variables
dotenv.config({
    path: path.join(process.cwd(), ".env.local")
});

const SESSION_DURATION = 8 * 60 * 60 * 1000;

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
    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            message: "Method not allowed."
        });
    }

    try {
        const adminPassword = process.env.ADMIN_PASSWORD;
        const sessionSecret = process.env.ADMIN_SESSION_SECRET;

        if (!adminPassword || !sessionSecret) {
            return res.status(500).json({
                success: false,
                message: "Admin authentication is not configured."
            });
        }

        // Read request body
        let body = req.body;

        if (typeof body === "string") {
            try {
                body = JSON.parse(body);
            } catch {
                body = {};
            }
        }

        const password = body?.password;

        if (typeof password !== "string" || password.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please enter your admin password."
            });
        }

        // Compare submitted and saved passwords
        const submitted = Buffer.from(password);
        const saved = Buffer.from(adminPassword);

        const passwordMatches =
            submitted.length === saved.length &&
            crypto.timingSafeEqual(submitted, saved);

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Incorrect admin password."
            });
        }

        // Generate session
        const token = createSession();

        const forwardedProtocol = (req.headers["x-forwarded-proto"] || "")
            .split(",")[0]
            .trim();
        const secureCookie =
            forwardedProtocol === "https" ||
            req.headers["x-forwarded-ssl"] === "on" ||
            req.socket?.encrypted
                ? "; Secure"
                : "";

        res.setHeader(
            "Set-Cookie",
            `admin_session=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=28800${secureCookie}`
        );

        return res.status(200).json({
            success: true,
            message: "Login successful."
        });

    } catch (error) {
        console.error("Admin login error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};
