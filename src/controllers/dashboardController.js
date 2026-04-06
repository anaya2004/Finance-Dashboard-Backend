const FinancialRecord = require('../models/FinancialRecord');
const { asyncHandler } = require('../middleware/errorHandler');

const getSummary = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  
  const dateFilter = {};
  if (startDate || endDate) {
    dateFilter.date = {};
    if (startDate) dateFilter.date.$gte = new Date(startDate);
    if (endDate) dateFilter.date.$lte = new Date(endDate);
  }
  
  const [incomeResult, expenseResult] = await Promise.all([
    FinancialRecord.aggregate([
      { $match: { type: 'income', ...dateFilter } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]),
    FinancialRecord.aggregate([
      { $match: { type: 'expense', ...dateFilter } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ])
  ]);
  
  const totalIncome = incomeResult[0]?.total || 0;
  const totalExpenses = expenseResult[0]?.total || 0;
  const netBalance = totalIncome - totalExpenses;
  
  res.status(200).json({
    success: true,
    data: {
      totalIncome,
      totalExpenses,
      netBalance,
      savingsRate: totalIncome > 0 ? ((netBalance / totalIncome) * 100).toFixed(2) : 0
    }
  });
});

const getCategoryTotals = asyncHandler(async (req, res) => {
  const { type, startDate, endDate } = req.query;
  
  const matchFilter = {};
  if (type) matchFilter.type = type;
  if (startDate || endDate) {
    matchFilter.date = {};
    if (startDate) matchFilter.date.$gte = new Date(startDate);
    if (endDate) matchFilter.date.$lte = new Date(endDate);
  }
  
  const categoryTotals = await FinancialRecord.aggregate([
    { $match: matchFilter },
    {
      $group: {
        _id: { category: '$category', type: '$type' },
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    { $sort: { total: -1 } },
    {
      $project: {
        _id: 0,
        category: '$_id.category',
        type: '$_id.type',
        total: 1,
        count: 1
      }
    }
  ]);
  
  res.status(200).json({
    success: true,
    data: categoryTotals
  });
});

const getRecentActivity = asyncHandler(async (req, res) => {
  const { limit = 5 } = req.query;
  
  const records = await FinancialRecord.find()
    .sort({ date: -1, createdAt: -1 })
    .limit(parseInt(limit))
    .populate('createdBy', 'username');
  
  res.status(200).json({
    success: true,
    data: records
  });
});

const getMonthlyTrends = asyncHandler(async (req, res) => {
  const { year = new Date().getFullYear() } = req.query;
  
  const startDate = new Date(parseInt(year), 0, 1);
  const endDate = new Date(parseInt(year), 11, 31, 23, 59, 59);
  
  const trends = await FinancialRecord.aggregate([
    {
      $match: {
        date: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          type: '$type'
        },
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
    {
      $project: {
        _id: 0,
        year: '$_id.year',
        month: '$_id.month',
        type: '$_id.type',
        total: 1,
        count: 1
      }
    }
  ]);
  
  const monthlyData = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    year: parseInt(year),
    income: 0,
    expenses: 0,
    incomeCount: 0,
    expenseCount: 0
  }));
  
  trends.forEach(trend => {
    const monthIndex = trend.month - 1;
    if (trend.type === 'income') {
      monthlyData[monthIndex].income = trend.total;
      monthlyData[monthIndex].incomeCount = trend.count;
    } else {
      monthlyData[monthIndex].expenses = trend.total;
      monthlyData[monthIndex].expenseCount = trend.count;
    }
  });
  
  res.status(200).json({
    success: true,
    data: monthlyData
  });
});

const getWeeklyTrends = asyncHandler(async (req, res) => {
  const { weeks = 8 } = req.query;
  
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - (parseInt(weeks) * 7));
  
  const trends = await FinancialRecord.aggregate([
    {
      $match: {
        date: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $addFields: {
        weekNumber: {
          $week: '$date'
        },
        year: { $year: '$date' }
      }
    },
    {
      $group: {
        _id: {
          year: '$year',
          week: '$weekNumber',
          type: '$type'
        },
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.week': 1 } }
  ]);
  
  res.status(200).json({
    success: true,
    data: trends.map(t => ({
      year: t._id.year,
      week: t._id.week,
      type: t._id.type,
      total: t.total,
      count: t.count
    }))
  });
});

const getDashboard = asyncHandler(async (req, res) => {
  const currentYear = new Date().getFullYear();
  const yearStart = new Date(currentYear, 0, 1);
  const yearEnd = new Date(currentYear, 11, 31, 23, 59, 59);
  
  const [summary, categoryTotals, recentActivity, monthlyTrends] = await Promise.all([
    FinancialRecord.aggregate([
      { $match: { date: { $gte: yearStart, $lte: yearEnd } } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' }
        }
      }
    ]),
    FinancialRecord.aggregate([
      { $match: { date: { $gte: yearStart, $lte: yearEnd } } },
      {
        $group: {
          _id: { category: '$category', type: '$type' },
          total: { $sum: '$amount' }
        }
      },
      { $sort: { total: -1 } },
      { $limit: 10 }
    ]),
    FinancialRecord.find()
      .sort({ date: -1 })
      .limit(5)
      .populate('createdBy', 'username'),
    FinancialRecord.aggregate([
      { $match: { date: { $gte: yearStart, $lte: yearEnd } } },
      {
        $group: {
          _id: {
            month: { $month: '$date' },
            type: '$type'
          },
          total: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.month': 1 } }
    ])
  ]);
  
  const totalIncome = summary.find(s => s._id === 'income')?.total || 0;
  const totalExpenses = summary.find(s => s._id === 'expense')?.total || 0;
  
  const monthlyData = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    income: 0,
    expenses: 0
  }));
  
  monthlyTrends.forEach(t => {
    const monthIndex = t._id.month - 1;
    if (t._id.type === 'income') {
      monthlyData[monthIndex].income = t.total;
    } else {
      monthlyData[monthIndex].expenses = t.total;
    }
  });
  
  res.status(200).json({
    success: true,
    data: {
      summary: {
        totalIncome,
        totalExpenses,
        netBalance: totalIncome - totalExpenses,
        savingsRate: totalIncome > 0 
          ? (((totalIncome - totalExpenses) / totalIncome) * 100).toFixed(2) 
          : 0
      },
      categoryTotals: categoryTotals.map(c => ({
        category: c._id.category,
        type: c._id.type,
        total: c.total
      })),
      recentActivity,
      monthlyTrends: monthlyData
    }
  });
});

module.exports = {
  getSummary,
  getCategoryTotals,
  getRecentActivity,
  getMonthlyTrends,
  getWeeklyTrends,
  getDashboard
};
