const express = require('express');
const router = express.Router();
const ktpService = require('../services/ktpService');

/**
 * @route   GET /api/ktp
 * @desc    Get all KTP data
 * @access  Public
 */
router.get('/', async (req, res) => {
  try {
    const ktpData = await ktpService.getAllKtp();
    res.json(ktpData);
  } catch (error) {
    console.error('Error in KTP route:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

/**
 * @route   GET /api/ktp/nik/:nik
 * @desc    Get KTP data by NIK
 * @access  Public
 */
router.get('/nik/:nik', async (req, res) => {
  try {
    const { nik } = req.params;
    const ktpData = await ktpService.getKtpByNik(nik);
    res.json(ktpData);
  } catch (error) {
    console.error(`Error fetching KTP data for NIK ${req.params.nik}:`, error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

module.exports = router;
