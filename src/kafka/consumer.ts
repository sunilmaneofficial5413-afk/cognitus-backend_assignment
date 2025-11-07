/**
 * Kafka consumer that listens to configured topics and forwards messages to SignalR
 * Topics: user-topic, order-topic (configurable by changing subscription)
 */

import { Kafka, EachMessagePayload } from 'kafkajs';
import dotenv from 'dotenv';
import { broadcastMessage } from '../signalr/broadcastMessage';
dotenv.config();

const kafka = new Kafka({
    brokers: [process.env.KAFKA_BROKER!],
    clientId: 'notification-service'
});

const groupId = process.env.KAFKA_GROUP_ID || 'notification-service-group';

export const startKafkaConsumer = async () => {
    const consumer = kafka.consumer({ groupId });
    await consumer.connect();

    // Subscribe to topics used by other microservices
    await consumer.subscribe({ topic: 'user-topic', fromBeginning: true });
    await consumer.subscribe({ topic: 'order-topic', fromBeginning: true });

    // Run the consumer
    await consumer.run({
        eachMessage: async ({ topic, partition, message }: EachMessagePayload) => {
            try {
                const value = message.value?.toString() || '';
                console.log(`📥 [consumer] received message on ${topic}:`, value);

                // Broadcast the raw message data to SignalR clients
                await broadcastMessage({
                    topic,
                    payload: JSON.parse(value || '{}')
                });
            } catch (err) {
                console.error('❌ Error processing message:', err);
            }
        }
    });

    // Graceful shutdown handling
    const shutdown = async () => {
        console.log('🛑 Shutting down Kafka consumer...');
        await consumer.disconnect();
        process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
};
