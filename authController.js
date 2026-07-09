const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Signup
exports.signup = async (req, res) => {
    try {

        const { fullName, email, phone, password } = req.body;

        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({
                success: false,
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
    fullName,
    email: email.toLowerCase(),
    phone,
    password: hashedPassword
});

        const userResponse = {
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role
};

res.status(201).json({
    success: true,
    message: "Account Created Successfully",
    user: userResponse
});

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

// Login
exports.login = async (req, res) => {

    try {

        const { email, password } = req.body;

        const user = await User.findOne({
    email: email.toLowerCase()
});

        if (!user) {

            return res.status(404).json({
                success: false,
                message: "User Not Found"
            });

        }

        const match = await bcrypt.compare(password, user.password);

        if (!match) {

            return res.status(400).json({
                success: false,
                message: "Wrong Password"
            });

        }

        const token = jwt.sign(
            {
                id: user._id
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        const userResponse = {
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role
};

res.json({
    success: true,
    token,
    user: userResponse
});

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

};