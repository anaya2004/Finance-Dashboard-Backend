const FinancialRecord = require('../models/FinancialRecord');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

const getRecords = asyncHandler(async (req, res) => {
  const { 
    page = 1, 
    limit = 10, 
    type, 
    category, 
    startDate, 
    endDate,
    minAmount,
    maxAmount,
    search,
    sortBy = 'date',
    sortOrder = 'desc'
  } = req.query;
  
  const query = {};
  
  if (type) query.type = type;
  if (category) query.category = { $regex: category, $options: 'i' };
  
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }
  
  if (minAmount || maxAmount) {
    query.amount = {};
    if (minAmount) query.amount.$gte = parseFloat(minAmount);
    if (maxAmount) query.amount.$lte = parseFloat(maxAmount);
  }
  
  if (search) {
    query.$or = [
      { category: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }
  
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };
  
  const total = await FinancialRecord.countDocuments(query);
  const records = await FinancialRecord.find(query)
    .populate('createdBy', 'username email')
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit));
  
  res.status(200).json({
    success: true,
    data: records,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    }
  });
});

const getRecord = asyncHandler(async (req, res, next) => {
  const record = await FinancialRecord.findById(req.params.id)
    .populate('createdBy', 'username email');
  
  if (!record) {
    return next(new AppError('Record not found', 404));
  }
  
  res.status(200).json({
    success: true,
    data: record
  });
});

const createRecord = asyncHandler(async (req, res) => {
  const { amount, type, category, date, description } = req.body;
  
  const record = await FinancialRecord.create({
    amount,
    type,
    category,
    date: date || Date.now(),
    description,
    createdBy: req.user._id
  });
  
  await record.populate('createdBy', 'username email');
  
  res.status(201).json({
    success: true,
    data: record
  });
});

const updateRecord = asyncHandler(async (req, res, next) => {
  const { amount, type, category, date, description } = req.body;
  
  const fieldsToUpdate = {};
  if (amount !== undefined) fieldsToUpdate.amount = amount;
  if (type) fieldsToUpdate.type = type;
  if (category) fieldsToUpdate.category = category;
  if (date) fieldsToUpdate.date = date;
  if (description !== undefined) fieldsToUpdate.description = description;
  
  const record = await FinancialRecord.findByIdAndUpdate(
    req.params.id,
    fieldsToUpdate,
    { new: true, runValidators: true }
  ).populate('createdBy', 'username email');
  
  if (!record) {
    return next(new AppError('Record not found', 404));
  }
  
  res.status(200).json({
    success: true,
    data: record
  });
});

const deleteRecord = asyncHandler(async (req, res, next) => {
  const { permanent } = req.query;
  
  const record = await FinancialRecord.findById(req.params.id);
  
  if (!record) {
    return next(new AppError('Record not found', 404));
  }
  
  if (permanent === 'true') {
    await FinancialRecord.findByIdAndDelete(req.params.id);
  } else {
    await record.softDelete();
  }
  
  res.status(200).json({
    success: true,
    message: 'Record deleted successfully'
  });
});

const getDeletedRecords = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  
  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  const total = await FinancialRecord.countDocuments({ isDeleted: true });
  const records = await FinancialRecord.find({ isDeleted: true })
    .populate('createdBy', 'username email')
    .sort({ deletedAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));
  
  res.status(200).json({
    success: true,
    data: records,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    }
  });
});

const restoreRecord = asyncHandler(async (req, res, next) => {
  const record = await FinancialRecord.findOneAndUpdate(
    { _id: req.params.id, isDeleted: true },
    { isDeleted: false, deletedAt: null },
    { new: true }
  ).populate('createdBy', 'username email');
  
  if (!record) {
    return next(new AppError('Deleted record not found', 404));
  }
  
  res.status(200).json({
    success: true,
    data: record
  });
});

module.exports = {
  getRecords,
  getRecord,
  createRecord,
  updateRecord,
  deleteRecord,
  getDeletedRecords,
  restoreRecord
};
