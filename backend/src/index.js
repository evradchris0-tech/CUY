import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables
dotenv.config();

// Get current directory for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Create Express app and HTTP server
const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:8080', 'http://192.168.1.123:8080'],
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Middleware
app.use(cors({
  origin: ['http://localhost:8080', 'http://192.168.1.123:8080'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
app.use(helmet());
app.use(express.json({ limit: '10mb', strict: true }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Middleware pour forcer l'encodage UTF-8
app.use((req, res, next) => {
  req.setEncoding = req.setEncoding || (() => {});
  if (req.headers['content-type'] && req.headers['content-type'].includes('application/json')) {
    req.setEncoding('utf8');
  }
  next();
});

// Servir les fichiers statiques (uploads)
app.use('/uploads', express.static(join(__dirname, '../uploads')));

// Routes
import router from './routes/index.js';

app.get('/', (req, res) => {
  res.json({ message: 'Bienvenue sur l\'API CIY Taskmaster' });
});

app.use('/api', router);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    status: 'error',
    message: 'Une erreur est survenue sur le serveur'
  });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  // Rejoindre une collaboration
  socket.on('join-collaboration', (collaborationId) => {
    socket.join(`collaboration-${collaborationId}`);
  });

  // Quitter une collaboration
  socket.on('leave-collaboration', (collaborationId) => {
    socket.leave(`collaboration-${collaborationId}`);
  });

  // Gestion de la déconnexion
  socket.on('disconnect', () => {
    // User disconnected
  });
});

// Rendre io accessible dans les routes
app.set('io', io);

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT,'0.0.0.0', () => {
  // Server started
});

// Export io for use in other modules
export { io };

// Export getIO function for use in controllers
export const getIO = () => io;