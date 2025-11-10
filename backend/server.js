const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// NBA Fantasy API base URL
const NBA_API_BASE = 'https://en.nbafantasy.nba.com';

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'NBA Fantasy Scout Backend is running' });
});

// Create axios instance with cookie authentication
const createApiClient = () => {
  const cookie = process.env.NBA_COOKIE || process.env.VITE_NBA_COOKIE;
  const userAgent = process.env.USER_AGENT || process.env.VITE_USER_AGENT || 'Mozilla/5.0';

  if (!cookie) {
    throw new Error('NBA_COOKIE or VITE_NBA_COOKIE environment variable is not set');
  }

  return axios.create({
    baseURL: NBA_API_BASE,
    timeout: 15000,
    headers: {
      'Cookie': cookie,
      'User-Agent': userAgent,
    },
  });
};

// Proxy endpoint: /api/me/
app.get('/api/me', async (req, res) => {
  try {
    const apiClient = createApiClient();
    const response = await apiClient.get('/api/me/');
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching /api/me/:', error.message);
    res.status(error.response?.status || 500).json({
      error: 'Failed to fetch user data',
      message: error.message,
    });
  }
});

// Proxy endpoint: /api/my-team/:teamId
app.get('/api/my-team/:teamId', async (req, res) => {
  try {
    const { teamId } = req.params;
    const apiClient = createApiClient();
    const response = await apiClient.get(`/api/my-team/${teamId}/`);
    res.json(response.data);
  } catch (error) {
    console.error(`Error fetching /api/my-team/${req.params.teamId}/:`, error.message);
    res.status(error.response?.status || 500).json({
      error: 'Failed to fetch team data',
      message: error.message,
    });
  }
});

// Proxy endpoint: /api/bootstrap-static/
app.get('/api/bootstrap-static', async (req, res) => {
  try {
    const apiClient = createApiClient();
    const response = await apiClient.get('/api/bootstrap-static/');
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching /api/bootstrap-static/:', error.message);
    res.status(error.response?.status || 500).json({
      error: 'Failed to fetch bootstrap data',
      message: error.message,
    });
  }
});

// Proxy endpoint: /api/element-summary/:playerId
app.get('/api/element-summary/:playerId', async (req, res) => {
  try {
    const { playerId } = req.params;
    const apiClient = createApiClient();
    const response = await apiClient.get(`/api/element-summary/${playerId}/`);
    res.json(response.data);
  } catch (error) {
    console.error(`Error fetching /api/element-summary/${req.params.playerId}/:`, error.message);
    res.status(error.response?.status || 500).json({
      error: 'Failed to fetch player summary',
      message: error.message,
    });
  }
});

// Proxy endpoint: /api/fixtures/
app.get('/api/fixtures', async (req, res) => {
  try {
    const apiClient = createApiClient();
    const response = await apiClient.get('/api/fixtures/');
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching /api/fixtures/:', error.message);
    res.status(error.response?.status || 500).json({
      error: 'Failed to fetch fixtures',
      message: error.message,
    });
  }
});

// Verify cookie authentication on startup
async function verifyCookieOnStartup() {
  const cookie = process.env.NBA_COOKIE || process.env.VITE_NBA_COOKIE;

  if (!cookie) {
    console.warn('⚠️  WARNING: NBA_COOKIE or VITE_NBA_COOKIE environment variable is not set!');
    console.warn('⚠️  Please create a .env file with your NBA Fantasy cookie');
    return;
  }

  console.log('🔍 Verifying cookie authentication...');

  try {
    const apiClient = createApiClient();
    const response = await apiClient.get('/api/me/');

    if (response.data?.player?.entry) {
      const teamId = response.data.player.entry;
      const userName = response.data.player.first_name + ' ' + response.data.player.last_name;
      console.log('✅ Cookie is valid!');
      console.log(`👤 Authenticated as: ${userName}`);
      console.log(`🏀 Team ID: ${teamId}`);
    } else {
      console.warn('⚠️  Cookie verification: Unexpected response format');
      console.log('   Response:', JSON.stringify(response.data, null, 2));
    }
  } catch (error) {
    console.error('❌ Cookie verification failed!');
    if (error.response) {
      console.error(`   Status: ${error.response.status} ${error.response.statusText}`);
      if (error.response.status === 401 || error.response.status === 403) {
        console.error('   Cookie is invalid or expired. Please extract a new cookie.');
      }
    } else if (error.code === 'ECONNREFUSED') {
      console.error('   Could not connect to NBA Fantasy API');
    } else {
      console.error(`   Error: ${error.message}`);
    }
  }
}

// Start server
app.listen(PORT, async () => {
  console.log(`\n🚀 NBA Fantasy Scout Backend running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health\n`);

  // Verify cookie on startup
  await verifyCookieOnStartup();
  console.log('\n✨ Server is ready!\n');
});
