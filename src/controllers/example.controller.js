
import { asyncHandler } from '../utils/asyncHandler.util.js';
import { sendSuccess } from '../utils/response.util.js';
import * as exampleService from '../services/example.service.js';

export const getTest = asyncHandler(async (req, res) => {
  const data = await exampleService.getTestData();
  sendSuccess(res, data, 'Example data fetched successfully');
});

export const postTest = asyncHandler(async (req, res) => {
  const result = await exampleService.createTestData(req.body);
  sendSuccess(res, result, 'Example data created successfully');
});
