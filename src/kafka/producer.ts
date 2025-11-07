import { Kafka } from 'kafkajs';
import dotenv from 'dotenv';
dotenv.config();

const kafka = new Kafka({ brokers: [process.env.KAFKA_BROKER!] });
const producer = kafka.producer();

/**
 * sendMessage - helper to publish to a kafka topic
 */
export const sendMessage = async (topic: string, payload: any) => {
  try {
    await producer.connect();
    await producer.send({
      topic,
      messages: [{ value: JSON.stringify(payload) }]
    });
    console.log(`✅ [notification-service] Produced to ${topic}`, payload);
    await producer.disconnect();
  } catch (err) {
    console.error('❌ [notification-service] Kafka produce error:', err);
  }
};
