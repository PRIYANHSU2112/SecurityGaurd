/**
 * services/example.service.js — Example Business Logic
 */

export const getTestData = async () => {
  return {
    id: 1,
    name: 'Boilerplate Example',
    description: 'This is a test response from the example service.',
    timestamp: new Date().toISOString()
  };
};

export const createTestData = async (data) => {
  // In a real app, you would save to a database here
  return {
    message: 'Data received and processed',
    received: data
  };
};
