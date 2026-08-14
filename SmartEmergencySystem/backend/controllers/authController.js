const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required', message: 'Email and password are required' });
        }

        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (rows.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password', message: 'Invalid email or password' });
        }

        const user = rows[0];
        
        // Support both hashed passwords and legacy plain-text passwords stored in the database
        let isMatch = false;
        if (user.password.startsWith('$2b$') || user.password.startsWith('$2a$')) {
            isMatch = await bcrypt.compare(password, user.password);
        } else {
            isMatch = (password === user.password);
        }

        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid email or password', message: 'Invalid email or password' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET || 'your-secret-key-must-be-at-least-256-bits-long',
            { expiresIn: '24h' }
        );

        res.json({ token, role: user.role, email: user.email });
    } catch (error) {
        console.error("Login Error:", error.message);
        res.status(500).json({ error: 'Server error: ' + error.message, message: 'Server error: ' + error.message });
    }
};

exports.register = async (req, res) => {
    try {
        console.log("Full Incoming Registration Payload:", req.body);

        const email = req.body.email || req.body.emailAddress;
        const password = req.body.password;
        const fullName = req.body.fullName || req.body.full_name || req.body.name;
        const phone = req.body.phone || req.body.phoneNumber;
        const nic = req.body.nic || req.body.nationalId;
        const address = req.body.address || req.body.physicalAddress;
        const role = req.body.role || req.body.accountRole;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password fields are required', message: 'Email and password fields are required' });
        }

        const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ error: 'Email is already registered', message: 'Email is already registered' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        
        let userRole = 'USER';
        if (role) {
            const cleanRole = String(role).toUpperCase();
            if (cleanRole.includes('ADMIN')) userRole = 'ADMIN';
            else if (cleanRole.includes('DRIVER')) userRole = 'DRIVER';
            else if (cleanRole.includes('HOSPITAL')) userRole = 'HOSPITAL';
            else userRole = 'USER';
        }

        await db.query(
            'INSERT INTO users (full_name, email, password, phone, role, nic, address) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [fullName || 'User', email, hashedPassword, phone || null, userRole, nic || null, address || null]
        );

        return res.status(201).json({ message: 'User registered successfully', success: true });
    } catch (error) {
        console.error("Database Registration Insertion Error Details:", error.message);
        return res.status(400).json({ error: error.message, message: error.message });
    }
};