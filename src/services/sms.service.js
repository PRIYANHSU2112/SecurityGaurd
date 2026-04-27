/**
 * services/sms.service.js — MSG91 SMS Integration
 * ─────────────────────────────────────────────────
 * Handles sending OTPs via MSG91 Flow API.
 */

import axios from 'axios';
import config from '../config/index.js';

/**
 * Sends an OTP to a specific phone number using a pre-configured MSG91 Flow.
 * @param {string} phoneNumber - Recipient's phone number (with country code, no '+')
 * @param {string} otp         - The 6-digit OTP code
 */
export const sendSmsOtp = async (phoneNumber, otp) => {
  const { authKey, flowId } = config.msg91;

  if (!authKey || !flowId) {
    console.warn('⚠️  MSG91 credentials missing. SMS will not be sent.');
    return;
  }

  const payload = {
    flow_id: flowId,
    mobiles: phoneNumber,
    otp:     otp, // Assuming the flow variable is named 'otp'
  };

  const options = {
    headers: {
      authkey: authKey,
      'content-type': 'application/json',
    },
  };

  try {
    const response = await axios.post('https://api.msg91.com/api/v5/flow/', payload, options);
    return response.data;
  } catch (err) {
    console.error('❌ MSG91 SMS Error:', err.response?.data || err.message);
    throw new Error('Failed to send SMS OTP');
  }
};
