const mongoose = require('mongoose');

const financialRecordSchema = new mongoose.Schema(
    {
        type: {
            type: String,
            required: [true, 'Type is required'],
            enum: {
                values: ['income', 'expense'],
                message: 'Type must be either income or expense',
            },
        },
        amount: {
            type: Number,
            required: [true, 'Amount is required'],
            min: [0.01, 'Amount must be greater than 0'],
        },
        category: {
            type: String,
            required: [true, 'Category is required'],
            trim: true,
            maxlength: [50, 'Category cannot exceed 50 characters'],
        },
        date: {
            type: Date,
            required: [true, 'Date is required'],
            default: Date.now,
        },
        description: {
            type: String,
            trim: true,
            maxlength: [500, 'Description cannot exceed 500 characters'],
            default: '',
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'CreatedBy is required'],
        },
        deletedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
        toJSON: {
            transform(doc, ret) {
                delete ret.__v;
                return ret;
            },
        },
    }
);

// Compound indexes for common query patterns
financialRecordSchema.index({ type: 1, category: 1 });
financialRecordSchema.index({ date: -1 });
financialRecordSchema.index({ createdBy: 1 });
financialRecordSchema.index({ deletedAt: 1 });

module.exports = mongoose.model('FinancialRecord', financialRecordSchema);
