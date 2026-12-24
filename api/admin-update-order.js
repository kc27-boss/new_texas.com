
const db = require("./db");
const verifyAdmin = require("./admin-auth");

module.exports = async (req, res) => {

    if (req.method !== "PATCH") {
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

    const id = Number(req.query.id);
    const { status } = req.body || {};

    const allowedStatuses = [
        "Pending",
        "Confirmed",
        "Processing",
        "Shipped",
        "Delivered",
        "Cancelled"
    ];

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid order ID."
        });
    }

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid order status."
        });
    }

    try {
        const [result] = await db.execute(
            "UPDATE orders SET status = ? WHERE id = ?",
            [status, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully."
        });

    } catch (error) {
        console.error("Update order error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update order."
        });
    }
};
