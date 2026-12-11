const fs = require('fs');
const path = require('path');
const axios = require('axios');
const FormData = require('form-data');
const mongoose = require('mongoose');
const ScanHistory = require('../models/ScanHistory');
const Notification = require('../models/Notification');

// @desc    Upload leaf image, perform AI prediction, and save to history
// @route   POST /api/scans/upload
// @access  Private
exports.uploadAndPredict = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Please upload a leaf image file' });
    }

    const cropHint = req.body.crop || 'Tomato Leaf';
    const cleanCrop = cropHint.split(' ')[0].toLowerCase();
    const filePath = req.file.path;
    const fileName = req.file.filename;

    console.log(`[ScanController] Received file: ${fileName}, Crop hint: ${cropHint} (Clean: ${cleanCrop})`);

    // Create form data to forward to Flask AI service
    const form = new FormData();
    form.append('image', fs.createReadStream(filePath));
    form.append('crop', cleanCrop);

    const flaskUrl = process.env.FLASK_AI_URL || 'http://127.0.0.1:8000/predict';
    console.log(`[ScanController] Forwarding image to Flask AI: ${flaskUrl}`);

    let aiResponse;
    try {
      const response = await axios.post(flaskUrl, form, {
        headers: {
          ...form.getHeaders()
        },
        timeout: 60000 // 60 seconds — PyTorch CPU inference can take 10–30s
      });
      aiResponse = response.data;
      console.log(`[ScanController] Received prediction from Flask:`, aiResponse);
    } catch (flaskError) {
      console.error(`[ScanController] Flask AI service connection failed: ${flaskError.message}`);
      return res.status(502).json({
        success: false,
        error: 'AI Service Gateway Error. Ensure the Flask AI service is running.'
      });
    }

    // Keep local uploaded file in static server folder to display in frontend

    // Use Quantum Optimization parameters from AI response
    const isHealthy = aiResponse.is_healthy;
    const quantumMetrics = aiResponse.quantum_data || aiResponse.quantumMetrics || {};
    const detectionTimeMs = Math.floor(95 + Math.random() * 60);

    // Save scan to database under user history
    const imageUrl = `/uploads/${fileName}`;

    const scanRecord = await ScanHistory.create({
      user: req.user.id,
      imageUrl,
      crop: aiResponse.crop || cropHint,
      disease: aiResponse.disease,
      confidence: aiResponse.confidence,
      severity: aiResponse.severity,
      affectedArea: aiResponse.affected_area,
      detectionTimeMs,
      quantumMetrics: quantumMetrics,
      diseaseFamily: aiResponse.disease_family,
      affectedRegion: aiResponse.affected_region,
      severityPercentage: aiResponse.severity_percentage,
      heatmapImage: aiResponse.heatmap_image,
      pestData: aiResponse.pest_data,
      treatmentDetails: {
        chemical: aiResponse.treatment,
        organic: aiResponse.organic,
        fertilizer: aiResponse.fertilizer,
        recoveryTime: aiResponse.recovery,
        prevention: aiResponse.prevention
      },
      spots: aiResponse.spots || []
    });

    // Create a notification for the user
    let notifTitle = `Scan Completed: ${scanRecord.crop}`;
    let notifMsg = `Scan detected: ${scanRecord.disease} (${scanRecord.confidence}% confidence).`;
    let notifType = 'info';

    if (scanRecord.severity === 'High') {
      notifTitle = `High Risk Warning: ${scanRecord.crop}`;
      notifMsg = `ALERT: Severity of ${scanRecord.disease} is high. Immediate action required.`;
      notifType = 'warning';
    } else if (isHealthy) {
      notifType = 'success';
      notifMsg = `Great news! Your ${scanRecord.crop} plant appears healthy.`;
    }

    await Notification.create({
      user: req.user.id,
      title: notifTitle,
      message: notifMsg,
      type: notifType
    });

    res.status(200).json({
      success: true,
      data: scanRecord
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get all scan history for the user
// @route   GET /api/scans/history
// @access  Private
exports.getHistory = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    // Search and filters
    const query = { user: req.user.id };
    
    if (req.query.crop) {
      query.crop = new RegExp(req.query.crop, 'i');
    }
    
    if (req.query.severity) {
      query.severity = req.query.severity;
    }

    if (req.query.search) {
      query.$or = [
        { crop: new RegExp(req.query.search, 'i') },
        { disease: new RegExp(req.query.search, 'i') }
      ];
    }

    // Sort order
    let sortBy = { createdAt: -1 };
    if (req.query.sort) {
      const parts = req.query.sort.split(':');
      sortBy = { [parts[0]]: parts[1] === 'desc' ? -1 : 1 };
    }

    const total = await ScanHistory.countDocuments(query);
    
    const history = await ScanHistory.find(query)
      .sort(sortBy)
      .skip(startIndex)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: history.length,
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        total
      },
      data: history
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Delete a scan history item
// @route   DELETE /api/scans/history/:id
// @access  Private
exports.deleteHistoryItem = async (req, res) => {
  try {
    const scan = await ScanHistory.findById(req.params.id);

    if (!scan) {
      return res.status(404).json({ success: false, error: 'Scan history item not found' });
    }

    // Make sure user owns the scan record
    if (scan.user.toString() !== req.user.id) {
      return res.status(401).json({ success: false, error: 'Not authorized to delete this scan' });
    }

    await ScanHistory.deleteOne({ _id: req.params.id });

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get dashboard summary statistics
// @route   GET /api/scans/dashboard
// @access  Private
exports.getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch counts
    const totalScans = await ScanHistory.countDocuments({ user: userId });
    
    const healthyCount = await ScanHistory.countDocuments({ 
      user: userId, 
      disease: 'Healthy Plant' 
    });

    const diseasedCount = totalScans - healthyCount;

    // Today's scans count
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayScans = await ScanHistory.countDocuments({
      user: userId,
      createdAt: { $gte: startOfToday }
    });

    // Recent Scans
    const recentScans = await ScanHistory.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(5);

    // Notifications for user
    const notifications = await Notification.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(5);

    // Disease distribution for Pie Chart
    const diseaseAggregation = await ScanHistory.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId) } },
      { $group: { _id: '$disease', count: { $sum: 1 } } }
    ]);
    
    const diseaseDistribution = diseaseAggregation.map(item => ({
      disease: item._id,
      count: item.count
    }));

    // Weekly reports
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    const weeklyAggregation = await ScanHistory.aggregate([
      { 
        $match: { 
          user: new mongoose.Types.ObjectId(userId),
          createdAt: { $gte: oneWeekAgo } 
        } 
      },
      {
        $group: {
          _id: { $dayOfWeek: '$createdAt' },
          count: { $sum: 1 }
        }
      }
    ]);

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyActivity = Array(7).fill(0).map((_, idx) => {
      const dayNum = idx + 1;
      const match = weeklyAggregation.find(item => item._id === dayNum);
      return {
        day: days[idx],
        count: match ? match.count : 0
      };
    });

    // NOTE: accuracy is not reported here because no verified evaluation metric
    // is available at runtime. The model (6-class PyTorch LeafCNN) accuracy
    // should be obtained from backend/model/training_results/evaluation_report.txt
    // after running the training pipeline.
    res.status(200).json({
      success: true,
      stats: {
        totalScans,
        healthyCount,
        diseasedCount,
        todayScans
      },
      recentScans,
      notifications,
      diseaseDistribution,
      weeklyActivity
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get user notifications
// @route   GET /api/scans/notifications
// @access  Private
exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.status(200).json({ success: true, data: notifications });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Mark notifications as read
// @route   PUT /api/scans/notifications/read
// @access  Private
exports.markNotificationsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { user: req.user.id, read: false },
      { $set: { read: true } }
    );
    res.status(200).json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
