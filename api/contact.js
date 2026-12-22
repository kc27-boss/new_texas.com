
const db = require("./db");

module.exports = async (req, res) => {

    // Only allow POST requests
    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            message: "Method not allowed."
        });
    }

    const {
        name,
        email,
        phone,
        subject,
        city,
        country,
        message
    } = req.body || {};

    // Check required fields
    const requiredFields = {
        name,
        email,
        subject,
        city,
        country,
        message
    };

    for (const [field, value] of Object.entries(requiredFields)) {
        if (typeof value !== "string" || !value.trim()) {
            return res.status(400).json({
                success: false,
                message: `Please provide a valid ${field}.`
            });
        }
    }

    // Check optional phone field
    if (phone !== undefined && typeof phone !== "string") {
        return res.status(400).json({
            success: false,
            message: "Please provide a valid phone number."
        });
    }

    // Clean the submitted values
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanPhone = typeof phone === "string" ? phone.trim() : "";
    const cleanSubject = subject.trim();
    const cleanCity = city.trim();
    const cleanCountry = country.trim();
    const cleanMessage = message.trim();

    // Validate email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid email address."
        });
    }

    // Validate message length
    if (cleanMessage.length < 10) {
        return res.status(400).json({
            success: false,
            message: "Your message must be at least 10 characters long."
        });
    }

    try {

        // Save inquiry in TiDB
        const [result] = await db.execute(
            `INSERT INTO inquiries
            (name, email, phone, subject, city, country, message)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                cleanName,
                cleanEmail,
                cleanPhone || null,
                cleanSubject,
                cleanCity,
                cleanCountry,
                cleanMessage
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Your inquiry was saved successfully!",
            inquiryId: result.insertId
        });

    } catch (error) {

        console.error("Contact database error:", error);

        return res.status(500).json({
            success: false,
            message: "We couldn't save your inquiry. Please try again later."
        });
    }
};
