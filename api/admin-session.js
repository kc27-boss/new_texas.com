const verifyAdmin = require("./admin-auth");

module.exports = async (req, res) => {

    res.setHeader("Cache-Control", "no-store");

    if (req.method !== "GET") {
        return res.status(405).json({
            success: false,
            message: "Method not allowed."
        });
    }

    if (!verifyAdmin(req)) {
        return res.status(401).json({
            success: false,
            authenticated: false,
            message: "Please log in."
        });
    }

    return res.status(200).json({
        success: true,
        authenticated: true
    });

};