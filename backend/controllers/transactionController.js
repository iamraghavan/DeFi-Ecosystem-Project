import Transaction from '../models/Transaction.js';

export const logTransaction = async (req, res, next) => {
    try {
        const { type, amount, token, txHash, status } = req.body;
        
        const transaction = await Transaction.create({
            user: req.user._id,
            type,
            amount,
            token,
            txHash,
            status
        });

        res.status(201).json(transaction);
    } catch (error) {
        next(error);
    }
};

export const getUserTransactions = async (req, res, next) => {
    try {
        const transactions = await Transaction.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(transactions);
    } catch (error) {
        next(error);
    }
};
