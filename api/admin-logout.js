module.exports = async (req, res) => {

    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            message: "Method not allowed."
        });
    }

    const secureCookie = process.env.NODE_ENV === "production"
        ? "; Secure"
        : "";

    res.setHeader(
        "Set-Cookie",
        `admin_session=; HttpOnly; Path=/api; SameSite=Strict; Max-Age=0${secureCookie}`
    );

    res.setHeader("Cache-Control", "no-store");

    return res.status(200).json({
        success: true,
        message: "Logged out successfully."
    });
};