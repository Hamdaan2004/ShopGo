const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const pool = require('../config/db');

const createCheckoutSession = async (req, res) => {
    const user_id = req.user.id;

    try {
        // 1. Fetch current cart items from DB
        const cartQuery = `
            SELECT c.quantity, p.name, p.price, p.id AS product_id
            FROM cart_items c
            JOIN products p ON c.product_id = p.id
            WHERE c.user_id = $1;
        `;
        const cartResult = await pool.query(cartQuery, [user_id]);
        const cartItems = cartResult.rows;

        if (cartItems.length === 0) {
            return res.status(400).json({ error: "Your cart is empty." });
        }

        // 2. Format cart items into the shape Stripe expects
        const lineItems = cartItems.map(item => ({
            price_data: {
                currency: 'usd',
                product_data: { name: item.name },
                unit_amount: Math.round(item.price * 100), // Stripe expects amounts in cents
            },
            quantity: item.quantity,
        }));

        // 3. Create the Stripe Checkout Session
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: lineItems,
            mode: 'payment',
            success_url: `http://localhost:5000/api/payments/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `http://localhost:5000/api/payments/cancel`,
            metadata: { user_id: user_id.toString() } // Store user ID so we know who bought this later
        });

        // 4. Create a tracking order row in our DB with status 'pending'
        const totalAmount = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        await pool.query(
            `INSERT INTO orders (user_id, stripe_session_id, total_amount, status) VALUES ($1, $2, $3, 'pending')`,
            [user_id, session.id, totalAmount]
        );

        // Send the URL back to the client so they can redirect
        res.status(200).json({ url: session.url });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { createCheckoutSession };