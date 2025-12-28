import express from 'express';
import WhatsAppClient from './whatsapp.js';
import messageRoutes from './routes/message.js';
import groupRoutes from './routes/group.js';
import authRoutes from './routes/auth.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const whatsappClient = new WhatsAppClient();

app.use((req, res, next) => {
  req.whatsapp = whatsappClient;
  next();
});

app.get('/', (req, res) => {
  res.json({
    status: 'running',
    message: 'WhatsApp API Server',
    connected: whatsappClient.getConnectionStatus()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/groups', groupRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: err.message
  });
});

async function startServer() {
  try {
    console.log('Initializing WhatsApp connection...');
    await whatsappClient.initialize();
    
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`API endpoints available at http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
