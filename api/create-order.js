
const db = require("./db");

// Trusted product catalogue from SHOP.HTML.
// Never use prices submitted by the customer's browser.
const PRODUCTS = {
    laptop001: { name: "HP EliteBook Laptop", price: 1850000 },
    laptop002: { name: "Business Laptop", price: 1650000 },
    laptop003: { name: "Razer Gaming Laptop", price: 1700000 },

    phone001: { name: "Samsung Galaxy Smartphone", price: 950000 },
    phone002: { name: "Camera Smartphone", price: 1050000 },
    phone003: { name: "Samsung Smartphone Pro", price: 900000 },

    tv001: { name: "Smart LED Television", price: 1200000 },
    tv002: { name: "Display Monitor", price: 800000 },
    tv003: { name: "Home Entertainment TV", price: 1350000 },

    printer001: { name: "Office Printer", price: 450000 },
    printer002: { name: "Laser Printer", price: 500000 },
    printer003: { name: "Large Format Plotter", price: 2500000 },

    accessory001: { name: "Wireless Headphones", price: 120000 },
    accessory002: { name: "Portable Speaker", price: 180000 },
    accessory003: { name: "Studio Headphones", price: 140000 },

    gaming001: { name: "Gaming Monitor", price: 650000 },
    gaming002: { name: "Camera Drone", price: 1400000 },
    gaming003: { name: "PlayStation 5", price: 1975000 }
};

module.exports = async (req, res) => {

    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            message: "Method not allowed."
        });
    }

    const {
        firstName,
        lastName,
        email,
        phone,
        address,
        city,
        country,
        paymentMethod,
        orderNotes,
        items
    } = req.body || {};

    const requiredFields = {
        firstName, lastName, email,
        phone, address, city, country, paymentMethod
    };

    for (const [field, value] of Object.entries(requiredFields)) {
        if (typeof value !== "string" || !value.trim()) {
            return res.status(400).json({
                success: false,
                message: `Please provide a valid ${field}.`
            });
        }
    }

    const clean = value => value.trim();

    const cleanEmail = clean(email);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid email address."
        });
    }

    if (!["Mobile Money", "Cash on Delivery", "Bank Transfer"].includes(paymentMethod)) {
        return res.status(400).json({
            success: false,
            message: "Invalid payment method."
        });
    }

    if (
        typeof orderNotes !== "undefined" &&
        typeof orderNotes !== "string"
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid order notes."
        });
    }

    if (
        !Array.isArray(items) ||
        items.length === 0 ||
        items.length > 18
    ) {
        return res.status(400).json({
            success: false,
            message: "Your cart is empty or invalid."
        });
    }

    const seenIds = new Set();
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {

        if (
            !item ||
            typeof item.id !== "string" ||
            !Number.isInteger(item.quantity) ||
            item.quantity < 1 ||
            item.quantity > 20 ||
            seenIds.has(item.id) ||
            !PRODUCTS[item.id]
        ) {
            return res.status(400).json({
                success: false,
                message: "One or more cart items are invalid."
            });
        }

        seenIds.add(item.id);

        const product = PRODUCTS[item.id];
        const itemTotal = product.price * item.quantity;

        subtotal += itemTotal;

        orderItems.push({
            name: product.name,
            quantity: item.quantity,
            price: product.price,
            total: itemTotal
        });
    }

    const connection = await db.getConnection();

    try {

        await connection.beginTransaction();

        const [orderResult] = await connection.execute(
            `INSERT INTO orders
            (
                first_name, last_name, email, phone,
                address, city, country, payment_method,
                order_notes, subtotal
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                clean(firstName),
                clean(lastName),
                cleanEmail,
                clean(phone),
                clean(address),
                clean(city),
                clean(country),
                paymentMethod,
                orderNotes ? clean(orderNotes) : null,
                subtotal
            ]
        );

        const orderId = orderResult.insertId;

        for (const item of orderItems) {

            await connection.execute(
                `INSERT INTO order_items
                (
                    order_id, product_name, quantity,
                    unit_price, item_total
                )
                VALUES (?, ?, ?, ?, ?)`,
                [
                    orderId,
                    item.name,
                    item.quantity,
                    item.price,
                    item.total
                ]
            );
        }

        await connection.commit();

        return res.status(201).json({
            success: true,
            message: "Order saved successfully!",
            orderId,
            subtotal
        });

    } catch (error) {

        await connection.rollback();

        console.error("Create order error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to save your order. Please try again."
        });

    } finally {
        connection.release();
    }
};
