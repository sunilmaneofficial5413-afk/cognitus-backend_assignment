/**
 * Notification service index
 * - Starts an HTTP server for simple healthcheck/manual notifications
 * - Starts Kafka consumer that listens to user-topic and order-topic
 * - Broadcasts received Kafka messages to all SignalR clients
 */

import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { startKafkaConsumer } from './kafka/consumer';
import { sendDirectNotification } from './controllers/notificationController';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4003;

// Simple health check
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'notification' }));

// Allow manual notification via HTTP for testing
app.post('/notify', async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'message required' });

  try {
    await sendDirectNotification(message);
    return res.json({ message: 'notification sent' });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Start HTTP server and Kafka consumer
app.listen(PORT, async () => {
  console.log(`🚀 Notification Service running on port ${PORT}`);
  try {
    await startKafkaConsumer();
    console.log('✅ Kafka consumer started');
  } catch (err) {
    console.error('❌ Failed to start Kafka consumer:', err);
  }
});
