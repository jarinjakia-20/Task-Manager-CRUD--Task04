const db = require("../db/connection");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.register = async (req, res) => {
    const { username, email, password, role } = req.body;

    if (!username || username.trim() === "") {
    return res.status(400).json({ 
        message: "Username is required" 
    });
    }

    if (!email || email.trim() === "") {
    return res.status(400).json({ 
        message: "Email is required" 
    });
    }

    if (!password || password.length < 6) {
    return res.status(400).json({ 
        message: "Password must be at least 6 characters" 
    });
    }

    try {
    const [existingUser] = await db.query(
        "SELECT id FROM users WHERE email = ? OR username = ?",
        [email.trim(), username.trim()]
    );

    if (existingUser.length > 0) {
        return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const userRole = role === 'admin' ? 'admin' : 'user';

    await db.query(
        "INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)",
        [username.trim(), email.trim(), hashedPassword, userRole]
    );

    res.status(201).json({
        message: "User registered successfully",
    });
    } catch (err) {
    res.status(500).json({ message: "Error registering user" });
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || email.trim() === "" || !password) {
    return res.status(400).json({
        message: "Email and password are required",
    });
    }

    try {
    const [users] = await db.query(
        "SELECT id, username, email, password_hash, role FROM users WHERE email = ?",
        [email.trim()]
    );

    if (users.length === 0) {
        return res.status(404).json({ message: "User not found" });
    }

    const user = users[0];

    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
        return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
        {
        id: user.id,
        role: user.role,
        },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );

    res.status(200).json({
        message: "Login successful",
        token,
    });
    } catch (err) {
    res.status(500).json({
        message: "Error during login",
    });
    }
};