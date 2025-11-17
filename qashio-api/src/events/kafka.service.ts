import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Kafka, Producer } from 'kafkajs';

@Injectable()
export class KafkaService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(KafkaService.name);
  private kafka?: Kafka;
  private producer?: Producer;
  private isEnabled = false;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit(): Promise<void> {
    const brokers = this.getBrokers();
    if (!brokers.length) {
      this.logger.warn('Kafka brokers not configured. Skipping Kafka producer setup.');
      return;
    }

    this.kafka = new Kafka({
      clientId: 'qashio-api',
      brokers,
    });

    this.producer = this.kafka.producer();

    try {
      await this.producer.connect();
      this.isEnabled = true;
      this.logger.log(`Kafka producer connected to brokers: ${brokers.join(', ')}`);
    } catch (error) {
      this.logger.error('Failed to connect Kafka producer', error as Error);
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.producer && this.isEnabled) {
      await this.producer.disconnect();
    }
  }

  async emit(topic: string, payload: unknown): Promise<void> {
    if (!this.isEnabled || !this.producer) {
      return;
    }

    try {
      await this.producer.send({
        topic,
        messages: [{ value: JSON.stringify(payload) }],
      });
    } catch (error) {
      this.logger.error(
        `Failed to publish Kafka message to topic "${topic}"`,
        error as Error,
      );
    }
  }

  private getBrokers(): string[] {
    const brokers =
      this.configService.get<string>('KAFKA_BROKER') ??
      this.configService.get<string>('KAFKA_BROKERS') ??
      '';

    return brokers
      .split(',')
      .map((broker) => broker.trim())
      .filter(Boolean);
  }
}

