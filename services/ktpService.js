const axios = require('axios');

const KTP_API_URL = 'https://ktp.chasouluix.biz.id/api/ktp';

const ktpService = {
  /**
   * Verify if NIK exists in the KTP database
   * @param {string} nik - NIK to verify
   * @returns {Promise<Object>} KTP data if found, null if not found
   */
  async verifyNik(nik) {
    try {
      const response = await axios.get(`${KTP_API_URL}/nik/${nik}`);
      if (response.data && response.data.data) {
        return {
          isValid: true,
          data: response.data.data
        };
      }
      return { isValid: false, data: null };
    } catch (error) {
      if (error.response && error.response.status === 404) {
        return { isValid: false, data: null };
      }
      console.error('Error verifying NIK:', error.message);
      throw new Error('Gagal memverifikasi NIK. Silakan coba lagi nanti.');
    }
  },

  /**
   * Get all KTP data
   * @returns {Promise<Object>} Response from KTP API
   */
  async getAllKtp() {
    try {
      const response = await axios.get(`${KTP_API_URL}/all`);
      return response.data;
    } catch (error) {
      console.error('Error fetching KTP data:', error.message);
      throw new Error('Gagal mengambil data KTP');
    }
  },

  /**
   * Get KTP data by NIK
   * @param {string} nik - NIK to search for
   * @returns {Promise<Object>} KTP data
   */
  async getKtpByNik(nik) {
    try {
      const response = await axios.get(`${KTP_API_URL}/nik/${nik}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching KTP data for NIK ${nik}:`, error.message);
      throw new Error(`Gagal mengambil data KTP untuk NIK ${nik}`);
    }
  }
};

module.exports = ktpService;
