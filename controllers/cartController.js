const pool = require('../config/db');

// Add item to cart (or increment quantity if it already exists)
const addToCart = async (req, res) => {
    const { product_id, quantity = 1 } = req.body;
    const user_id = req.user.id; // Comes from your authMiddleware

    try {
        const query = `
            INSERT INTO cart_items (user_id, product_id, quantity)
            VALUES ($1, $2, $3)
            ON CONFLICT (user_id, product_id)
            DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity
            RETURNING *;
        `;
        const result = await pool.query(query, [user_id, product_id, quantity]);
        res.status(200).json({ success: true, cartItem: result.rows[0] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get the logged-in user's cart items
const getCart = async (req, res) => {
    const user_id = req.user.id;
    try {
        const query = `
            SELECT c.id, c.quantity, p.id AS product_id, p.name, p.price, p.stock_quantity 
            FROM cart_items c
            JOIN products p ON c.product_id = p.id
            WHERE c.user_id = $1;
        `;
        const result = await pool.query(query, [user_id]);
        res.status(200).json({ success: true, cart: result.rows });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { addToCart, getCart };