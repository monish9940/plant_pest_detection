const User = require('../models/User');
const ScanHistory = require('../models/ScanHistory');
const mongoose = require('mongoose');

// @desc    Get admin analytics and aggregate system stats
// @route   GET /api/admin/stats
// @access  Private/Admin
exports.getAdminStats = async (req, res) => {
  try {
    // 1. Core summaries
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalScans = await ScanHistory.countDocuments();
    
    const healthyCount = await ScanHistory.countDocuments({ disease: 'Healthy Plant' });
    const diseasedCount = totalScans - healthyCount;

    // 2. Most common disease
    const commonDiseaseAggregation = await ScanHistory.aggregate([
      { $match: { disease: { $ne: 'Healthy Plant' } } },
      { $group: { _id: '$disease', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 }
    ]);
    const mostCommonDisease = commonDiseaseAggregation.length > 0 
      ? commonDiseaseAggregation[0]._id 
      : 'N/A';

    // 3. User lists (sanitized details)
    const users = await User.find({ role: 'user' }).select('-password').sort({ createdAt: -1 });

    // 4. Crop distributions (Total scans per crop type)
    const cropAggregation = await ScanHistory.aggregate([
      { $group: { _id: '$crop', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    const cropDistribution = cropAggregation.map(item => ({
      crop: item._id,
      count: item.count
    }));

    // 5. Monthly Scan analysis (Last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const monthlyAggregation = await ScanHistory.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyAnalysis = monthlyAggregation.map(item => {
      return {
        month: `${monthNames[item._id.month - 1]} ${item._id.year}`,
        scans: item.count
      };
    });

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalScans,
        healthyCount,
        diseasedCount,
        mostCommonDisease
      },
      users,
      cropDistribution,
      monthlyAnalysis
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Delete a user from the system
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    // Delete user scans from history
    await ScanHistory.deleteMany({ user: req.params.id });
    
    // Delete user
    await User.deleteOne({ _id: req.params.id });

    res.status(200).json({
      success: true,
      message: 'User and associated scan history deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
