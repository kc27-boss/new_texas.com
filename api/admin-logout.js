module.exports = async (req, res) => {

    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            message: "Method not allowed."
        });
    }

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
        `admin_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secureCookie}`
    );

    res.setHeader("Cache-Control", "no-store");

    return res.status(200).json({
        success: true,
        message: "Logged out successfully."
    });
};