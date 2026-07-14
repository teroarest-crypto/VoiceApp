import express from 'express';
import cors from 'cors';
import { AccessToken } from 'livekit-server-sdk';

const app = express();
app.use(cors());

const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY || 'YOUR_LK_API_KEY';
const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET || 'YOUR_LK_API_SECRET';
const PORT = process.env.PORT || 3000;

app.get('/api/token', (req, res) => {
  const { room, identity } = req.query;
  if (!room || !identity) {
    return res.status(400).json({ error: 'missing params: room and identity are required' });
  }

  const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
    identity: identity as string,
  });
  at.addGrant({ roomJoin: true, room: room as string, canPublish: true, canSubscribe: true });

  res.json({ token: at.toJwt() });
});

app.listen(PORT, () => console.log(`✅ Token server on :${PORT}`));
