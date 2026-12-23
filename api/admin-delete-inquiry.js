const db = require("./db");
const verifyAdmin = require("./admin-auth");

module.exports = async (req, res) => {
    if (req.method !== "DELETE") {
        return res.status(405).json({
            success: false,
            message: "Method not allowed."
        });
    }

    if (!verifyAdmin(req)) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized. Please log in."
        });
    }

    const id = Number(req.query.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid inquiry ID."
        });
    }

    try {
        const [result] = await db.execute(
            "DELETE FROM inquiries WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Inquiry not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Inquiry deleted successfully."
        });

    } catch (error) {
        console.error("Delete inquiry error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete inquiry."
        });
    }
};