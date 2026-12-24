const crypto = require("crypto");
const path = require("path");
const dotenv = require("dotenv");

dotenv.config({
    path: path.join(process.cwd(), ".env.local")
});

function verifyAdmin(req) {
    try {
        const secret = process.env.ADMIN_SESSION_SECRET;

        if (!secret || secret.length < 64) {
            return false;
        }

        // Read the session cookie
        const cookies = (req.headers.cookie || "")
            .split(";")
            .reduce((result, cookie) => {
                const separator = cookie.indexOf("=");

                if (separator === -1) return result;

                const name = cookie.slice(0, separator).trim();
                const value = cookie.slice(separator + 1).trim();

                result[name] = value;
                return result;
            }, {});

        const token = cookies.admin_session;

        if (!token) return false;

        const parts = token.split(".");

        if (parts.length !== 2) return false;

        const [payload, signature] = parts;

        // Recreate the signature
        const expectedSignature = crypto
            .createHmac("sha256", secret)
            .update(payload)
            .digest("base64url");

        const received = Buffer.from(signature);
        const expected = Buffer.from(expectedSignature);

        if (
            received.length !== expected.length ||
            !crypto.timingSafeEqual(received, expected)
        ) {
            return false;
        }

        // Verify session information
        const session = JSON.parse(
            Buffer.from(payload, "base64url").toString("utf8")
        );

        return session.admin === true &&
            Number.isFinite(session.expires) &&
            session.expires > Date.now();

    } catch (error) {
        return false;
    }
}

module.exports = verifyAdmin;