# CricHeroes - Backend API

Complete backend for a school cricket tournament management system with real-time scoring.

## 🚀 Tech Stack

- **Node.js** with **Express.js**
- **MongoDB** with **Mongoose**
- **Socket.IO** for real-time updates
- **ES Modules** syntax

## 📁 Project Structure

```
backend/
├── models/           # Mongoose schemas
│   ├── Tournament.js
│   ├── Team.js
│   ├── Player.js
│   └── Match.js
├── controllers/      # Business logic
│   ├── tournament.controller.js
│   ├── team.controller.js
│   └── match.controller.js
├── routes/          # API routes
│   ├── tournament.routes.js
│   ├── team.routes.js
│   └── match.routes.js
├── socket/          # Socket.IO handlers
│   └── score.socket.js
├── config/          # Configuration
│   └── db.js
├── server.js        # Entry point
├── .env             # Environment variables
└── package.json
```

## 🔧 Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Setup MongoDB

Make sure MongoDB is installed and running:

```bash
# macOS (with Homebrew)
brew services start mongodb-community

# Or use MongoDB Atlas (cloud)
# Update MONGODB_URI in .env with your Atlas connection string
```

### 3. Configure Environment Variables

Update `.env` file:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/cricheross
JWT_SECRET=your_jwt_secret_key_change_in_production
NODE_ENV=development
```

### 4. Start the Server

```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

Server will run on `http://localhost:5000`

## 📡 API Endpoints

### Tournament APIs

- `POST /api/tournament` - Create tournament
- `GET /api/tournament` - Get all tournaments
- `GET /api/tournament/:id` - Get single tournament
- `PUT /api/tournament/:id` - Update tournament
- `DELETE /api/tournament/:id` - Delete tournament

### Team APIs

- `POST /api/team` - Create team
- `GET /api/team/tournament/:tournamentId` - Get teams by tournament
- `GET /api/team/:id` - Get single team
- `POST /api/team/:id/player` - Add player to team
- `PUT /api/team/:id/stats` - Update team stats
- `DELETE /api/team/:id` - Delete team

### Match APIs

- `POST /api/match` - Create match
- `GET /api/match/tournament/:tournamentId` - Get matches by tournament
- `GET /api/match/:id` - Get single match
- `POST /api/match/:id/start` - Start match (set toss)
- `POST /api/match/:id/ball` - Add ball (also available via Socket.IO)
- `DELETE /api/match/:id` - Delete match

### Health Check

- `GET /api/health` - Server health status

## 🔌 Socket.IO Events

### Client → Server

- `join-match` - Join a match room
  ```js
  socket.emit('join-match', matchId);
  ```

- `add-ball` - Add a ball to match
  ```js
  socket.emit('add-ball', {
    matchId,
    runs,
    isWicket,
    isExtra,
    extraType,
    batsmanId,
    bowlerId
  });
  ```

- `leave-match` - Leave match room
  ```js
  socket.emit('leave-match', matchId);
  ```

### Server → Client

- `score-update` - Real-time score update
  ```js
  socket.on('score-update', (data) => {
    console.log(data.match);
    console.log(data.ball);
  });
  ```

- `innings-change` - Innings completed
  ```js
  socket.on('innings-change', (data) => {
    console.log(data.message);
  });
  ```

- `match-end` - Match completed
  ```js
  socket.on('match-end', (data) => {
    console.log(data.match);
  });
  ```

- `error` - Error occurred
  ```js
  socket.on('error', (data) => {
    console.log(data.message);
  });
  ```

## 📊 Data Models

### Tournament
```json
{
  "name": "Inter-School Cricket 2026",
  "overs": 10,
  "teams": ["teamId1", "teamId2"],
  "matches": ["matchId1"],
  "status": "ongoing"
}
```

### Team
```json
{
  "name": "St. Mary's School",
  "tournament": "tournamentId",
  "players": ["playerId1", "playerId2"],
  "matchesPlayed": 5,
  "wins": 3,
  "losses": 2,
  "points": 6,
  "runsScored": 450,
  "oversPlayed": 47.3,
  "runsConceded": 420,
  "oversBowled": 48.5,
  "nrr": 0.625
}
```

### Player
```json
{
  "name": "John Doe",
  "team": "teamId",
  "runs": 125,
  "balls": 98,
  "wickets": 8,
  "overs": 15.4
}
```

### Match
```json
{
  "tournament": "tournamentId",
  "teamA": "teamId1",
  "teamB": "teamId2",
  "overs": 10,
  "tossWinner": "teamId1",
  "tossDecision": "bat",
  "innings": [...],
  "currentInnings": 0,
  "status": "live",
  "winner": null
}
```

## 🧮 NRR Calculation

Net Run Rate formula:
```
NRR = (Runs Scored / Overs Faced) - (Runs Conceded / Overs Bowled)
```

Automatically calculated and updated after each match completion.

## 🎯 Features

✅ Complete CRUD for tournaments, teams, and matches  
✅ Real-time ball-by-ball scoring with Socket.IO  
✅ Automatic winner determination  
✅ Auto-update points table and NRR  
✅ Innings management (2 innings per match)  
✅ Extras handling (wide, no-ball, bye, leg-bye)  
✅ Over calculation (6 balls = 1 over)  
✅ Match status tracking (scheduled, live, completed)  

## 🐛 Troubleshooting

### MongoDB Connection Error
- Check if MongoDB is running: `brew services list`
- Verify connection string in `.env`
- For Atlas: check network access and credentials

### Port Already in Use
- Change PORT in `.env` to different port
- Or kill process: `lsof -ti:5000 | xargs kill`

### Socket.IO Not Working
- Check CORS configuration in `server.js`
- Verify client is connecting to correct URL
- Check firewall settings

## 📝 Notes

- Winning team gets 2 points
- Tie gives 1 point to each team
- NRR is calculated with 3 decimal precision
- Match automatically ends when:
  - All overs completed
  - 10 wickets fallen
  - Chasing team surpasses target

## 🚀 Production Deployment

1. Set `NODE_ENV=production` in `.env`
2. Use MongoDB Atlas for cloud database
3. Update JWT_SECRET with strong key
4. Configure proper CORS origins
5. Use process manager like PM2:
   ```bash
   npm install -g pm2
   pm2 start server.js --name cricheross-backend
   ```

## 📞 Support

For issues or questions, check the code comments or console logs.
