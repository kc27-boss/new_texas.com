
const db = require("./db");
const verifyAdmin = require("./admin-auth");

module.exports = async (req, res) => {

    if (req.method !== "GET") {
        return res.status(405).json({
            success: false,
            message: "Method not allowed."
        });
    }

    if (!verifyAdmin(req)) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized."
        });
    }

    try {
        const [orders] = await db.execute(`
            SELECT
                id,
                first_name,
                last_name,
                email,
                phone,
                address,
                city,
                country,
                payment_method,
                subtotal,
                status,
                created_at
            FROM orders
            ORDER BY created_at DESC
        `);

        return res.status(200).json({
            success: true,
            orders
        });

    } catch (error) {
        console.error("Admin orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load orders."
        });
    }
};
