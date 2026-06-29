const db = require('../config/db');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM products ORDER BY id ASC');
        res.status(200).json({
            status: 'success',
            results: result.rows.length,
            data: result.rows
        });
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ status: 'error', message: 'Server Error' });
    }
};

// @desc    Get a single product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db.query('SELECT * FROM products WHERE id = $1', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: `Product with ID ${id} not found`
            });
        }

        res.status(200).json({
            status: 'success',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error fetching product:', error);
        res.status(500).json({ status: 'error', message: 'Server Error' });
    }
};

// @desc    Create a new product
// @route   POST /api/products
// @access  Public (Will protect later with Auth)
const createProduct = async (req, res) => {
    try {
        const { name, description, price, stock_quantity, image_url } = req.body;

        // Basic validation
        if (!name || !price) {
            return res.status(400).json({
                status: 'error',
                message: 'Please provide a product name and price.'
            });
        }

        const queryText = `
            INSERT INTO products (name, description, price, stock_quantity, image_url)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `;
        const values = [name, description, price, stock_quantity || 0, image_url || null];
        const result = await db.query(queryText, values);

        res.status(201).json({
            status: 'success',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({ status: 'error', message: 'Server Error' });
    }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Public (Will protect later with Auth)
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, price, stock_quantity, image_url } = req.body;

        // Verify the item exists first
        const checkExist = await db.query('SELECT * FROM products WHERE id = $1', [id]);
        if (checkExist.rows.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: `Product with ID ${id} not found`
            });
        }

        const queryText = `
            UPDATE products
            SET name = $1, description = $2, price = $3, stock_quantity = $4, image_url = $5, updated_at = CURRENT_TIMESTAMP
            WHERE id = $6
            RETURNING *
        `;
        const values = [
            name || checkExist.rows[0].name,
            description !== undefined ? description : checkExist.rows[0].description,
            price || checkExist.rows[0].price,
            stock_quantity !== undefined ? stock_quantity : checkExist.rows[0].stock_quantity,
            image_url !== undefined ? image_url : checkExist.rows[0].image_url,
            id
        ];

        const result = await db.query(queryText, values);

        res.status(200).json({
            status: 'success',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ status: 'error', message: 'Server Error' });
    }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Public (Will protect later with Auth)
const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db.query('DELETE FROM products WHERE id = $1 RETURNING *', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: `Product with ID ${id} not found`
            });
        }

        res.status(200).json({
            status: 'success',
            message: `Product with ID ${id} successfully deleted.`
        });
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ status: 'error', message: 'Server Error' });
    }
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
};