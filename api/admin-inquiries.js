const db = require("./db");
const verifyAdmin = require("./admin-auth");

module.exports = async (req, res) => {

    // Only allow GET requests
    if (req.method !== "GET") {
        return res.status(405).json({
            success: false,
            message: "Method not allowed."
        });
    }

    // Check whether the administrator is logged in
    if (!verifyAdmin(req)) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized. Please log in."
        });
    }

    // Prevent private customer data from being cached
    res.setHeader("Cache-Control", "no-store");

    try {

        const [inquiries] = await db.execute(
            `SELECT
                id,
                name,
                email,
                phone,
                subject,
                city,
                country,
                message
             FROM inquiries
             ORDER BY id DESC`
        );

        return res.status(200).json({
            success: true,
            total: inquiries.length,
            inquiries: inquiries
        });

    } catch (error) {

        console.error("Admin inquiries error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve customer inquiries."
        });

    }
};