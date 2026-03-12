const { User, Book } = require('../models');

// @desc    Get user profile (Dashboard stats)
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id, {
            include: [{ model: Book, as: 'purchasedBooks' }]
        });

        if (user) {
            const userData = user.toJSON();
            res.json({
                ...userData
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getUserProfile };
