import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    type: { type: String, enum: ['deposit', 'withdraw', 'stake', 'unstake', 'swap', 'reward', 'send', 'receive'], required: true },
    amount: { type: Number, required: true },
    token: { type: String, required: true },
    txHash: { type: String },
    status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
}, { timestamps: true });

const Transaction = mongoose.model('Transaction', transactionSchema);
export default Transaction;
