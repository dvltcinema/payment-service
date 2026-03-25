import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from "@prisma/generated/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor(private readonly configService: ConfigService) {
    const adapter = new PrismaPg({
      user: configService.getOrThrow("DATABASE_USER"),
      password: configService.getOrThrow("DATABASE_PASSWORD"),
      host: configService.getOrThrow("DATABASE_HOST"),
      port: configService.getOrThrow("DATABASE_PORT"),
      database: configService.getOrThrow("DATABASE_NAME"),
    });
    super({ adapter });
  }


  async onModuleDestroy() {
    this.logger.log("✂️ Disconnecting from database...");

    try {
      await this.$disconnect();


      this.logger.log(`🪤 Database connection closed`);

    } catch (error) {
      this.logger.error(`🚫 Failed to disconnect from database: `, error);
      throw error;
    }
  }

  async onModuleInit() {
    const start = Date.now();
    this.logger.log(`🚀 Connecting to database...`);
    try {
      await this.$connect();

      const ms = Date.now() - start;

      this.logger.log(`✅ Database connection established (time = ${ms}ms)`);

    } catch (error) {
      this.logger.error(`🚫 Failed to connect to database: `, error);
      throw error;
    }
  }

}
