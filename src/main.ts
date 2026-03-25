import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from "@nestjs/config";
import { type MicroserviceOptions, Transport } from "@nestjs/microservices";
import { PROTO_PATHS } from "@dvltcinema/contracts";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  const host = config.getOrThrow("GRPC_HOST");
  const port = config.getOrThrow("GRPC_PORT");

  const url = `${host}:${port}`;

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: ['payment.v1', "refund.v1"],
      protoPath: [PROTO_PATHS.PAYMENT, PROTO_PATHS.REFUND],
      url: url,
      loader: {
        keepCase: false,
        longs: String,
        enums: String,
        defaults: true,
        oneofs: true
      }
    }
  });

  app.startAllMicroservices();
  app.init();
}

bootstrap();
