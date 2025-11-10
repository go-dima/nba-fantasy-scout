# NBA Fantasy Scout

Advanced player analysis tool for NBA Fantasy Basketball. Get detailed statistics, performance insights, and make data-driven decisions for your fantasy team.

## Features

- 🔐 Cookie-based authentication with NBA Fantasy API
- 📊 Real-time player statistics and analysis
- 🏀 Team roster management
- 📈 Performance tracking and insights
- 🎯 Data-driven decision support

## Architecture

```
┌─────────────┐         ┌─────────────┐         ┌──────────────────┐
│   Browser   │ ──────> │   Backend   │ ──────> │  NBA Fantasy API │
│ (React App) │ <────── │   (Proxy)   │ <────── │                  │
│ :5173       │         │ :3001       │         │                  │
└─────────────┘         └─────────────┘         └──────────────────┘
```

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Express.js proxy server (handles CORS and authentication)
- **API**: NBA Fantasy Basketball official API

## Prerequisites

- Node.js 18+ and npm
- NBA Fantasy Basketball account
- Web browser (Chrome, Firefox, Safari, or Edge)

## Quick Start

### 1. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd nba-fantasy-scout

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Extract Your NBA Fantasy Cookie

You need to extract your authentication cookie from your browser:

1. **Login to NBA Fantasy**: Navigate to https://en.nbafantasy.nba.com/ and sign in
2. **Open DevTools**: Press `F12` or `Cmd+Option+I` (Mac) / `Ctrl+Shift+I` (Windows)
3. **Go to Network Tab**: Click on the Network tab
4. **Refresh the Page**: Press `Cmd+R` or `F5`
5. **Find the Request**: Type `me` in the filter box and click on the `/api/me/` request
6. **Copy Cookie**: In the Headers section, find the `Cookie:` header under Request Headers
7. **Copy the Value**: Select and copy the entire cookie value (everything after `Cookie: `)

### 3. Configure Backend

```bash
cd backend

# Create .env file from example
cp .env.example .env

# Edit .env and paste your cookie
# Use your preferred editor: nano, vim, or code
nano .env
```

Your `.env` file should look like:

```env
NBA_COOKIE=sessionid=abc123...; csrftoken=xyz789...; other_cookie=value...
USER_AGENT=Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36
PORT=3001
```

**Important**:
- Keep the entire cookie on one line
- Do NOT add quotes around it
- Do NOT commit this file (it's in .gitignore)

### 4. Start the Application

You need **two terminal windows** running simultaneously:

**Terminal 1 - Backend Server:**
```bash
cd backend
npm start
```

You should see:
```
🚀 NBA Fantasy Scout Backend running on http://localhost:3001
📊 Health check: http://localhost:3001/health

🔍 Verifying cookie authentication...
✅ Cookie is valid!
👤 Authenticated as: [Your Name]
🏀 Team ID: [Your Team ID]

✨ Server is ready!
```

The backend automatically verifies your cookie on startup, so you'll know immediately if your authentication is working!

**Terminal 2 - Frontend Development Server:**
```bash
cd frontend
npm run dev
```

You should see:
```
VITE v7.2.2  ready in 500 ms
➜  Local:   http://localhost:5173/
```

### 5. Open the Application

Navigate to http://localhost:5173 in your browser.

You should see:
- ✓ **Authenticated** with your Team ID displayed - Success! 🎉
- ⚠️ **Backend not running** - Start the backend server
- ❌ **Cookie invalid or expired** - Extract a new cookie

## Development

### Project Structure

```
nba-fantasy-scout/
├── backend/                    # Express.js proxy server
│   ├── server.js               # Main server file
│   ├── package.json
│   ├── .env                    # Your NBA cookie (git ignored)
│   └── .env.example            # Template
│
├── frontend/                   # React application
│   ├── src/
│   │   ├── config/
│   │   │   └── nba.config.ts   # API configuration
│   │   ├── types/
│   │   │   └── nba.types.ts    # TypeScript interfaces
│   │   ├── services/
│   │   │   └── nba-api.service.ts  # API client
│   │   ├── App.tsx             # Main application component
│   │   └── index.css           # Global styles
│   ├── package.json
│   └── tailwind.config.js
│
└── docs/                       # Documentation
    └── steps/                  # Implementation guides
        ├── 001-app-skeleton.md
        └── 002-client-and-auth.md
```

### Available Scripts

**Backend:**
- `npm start` - Start the Express proxy server

**Frontend:**
- `npm run dev` - Start Vite development server with HMR
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Environment Variables

**Backend (`backend/.env`):**
```env
NBA_COOKIE=<your-cookie-here>          # Required - NBA Fantasy auth cookie
USER_AGENT=<your-browser-user-agent>  # Optional - defaults to Mozilla/5.0
PORT=3001                               # Optional - defaults to 3001
```

**Frontend:**
No environment variables required - all configuration is in [nba.config.ts](frontend/src/config/nba.config.ts)

## Troubleshooting

### Authentication Issues

**"Backend not running or cookie not configured"**
- Verify backend server is running: `cd backend && npm start`
- Check `backend/.env` file exists with your cookie
- Ensure cookie is set as `NBA_COOKIE=...` (not `VITE_NBA_COOKIE`)
- Try restarting the backend server

**"Cookie invalid or expired"**
- Extract a fresh cookie from your browser (see step 2)
- Make sure you're still logged in to NBA Fantasy
- Update `backend/.env` with the new cookie
- Restart backend server: `Ctrl+C` then `npm start`

### Connection Issues

**Connection refused errors:**
- Ensure backend is running on port 3001
- Check no other service is using port 3001
- Verify frontend config points to `http://localhost:3001`

**CORS errors:**
- Should not happen with proxy setup
- If you see CORS errors, verify backend is properly forwarding requests
- Check backend console for error messages

### Development Issues

**Frontend not updating:**
- Vite HMR should auto-reload, but if not, refresh browser
- Clear Vite cache: `rm -rf node_modules/.vite`
- Restart dev server

**TypeScript errors:**
- Run `npm run build` to check for compilation errors
- Ensure all imports use correct paths
- Check type definitions match API responses

**Backend errors:**
```bash
# Check backend logs in the terminal where you ran `npm start`
# Common issues:
# - Cookie not set: Check .env file
# - Port already in use: Kill other process or change PORT in .env
# - Network errors: Check NBA API is accessible
```

## Cookie Lifetime

NBA Fantasy cookies typically last:
- **Several days to weeks** for active sessions
- May expire sooner if you log out or clear browser data
- You'll see "Cookie invalid or expired" when it needs refreshing

Simply extract a new cookie when needed (takes 2 minutes).

## Security Notes

- **Never commit** your `.env` file (it's in `.gitignore`)
- **Never share** your NBA Fantasy cookie
- **Never push** authentication tokens to version control
- Cookies are stored only in backend, not exposed to frontend
- Use HTTPS in production deployments

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Axios
- **Backend**: Node.js, Express.js, Axios, CORS, dotenv
- **Development**: ESLint, PostCSS, Hot Module Replacement

## Next Steps

See [docs/steps/](docs/steps/) for detailed implementation guides:
- ✅ [Step 001: App Skeleton](docs/steps/001-app-skeleton.md)
- ✅ [Step 002: Client & Auth](docs/steps/002-client-and-auth.md)
- 🔄 Step 003: Calculation Utilities (coming soon)
- 🔄 Step 004: Roster Display (coming soon)

## Contributing

1. Follow the step-by-step guides in `docs/steps/`
2. Use meaningful commit messages
3. Test authentication before committing
4. Update documentation when adding features

## License

[Add your license here]

## Support

For issues or questions:
- Check the troubleshooting section above
- Review detailed guides in `docs/steps/`
- Check console logs for error messages

---

**Happy Fantasy Basketball! 🏀**
