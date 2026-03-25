import { Module } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { PaymentRepository } from "@/modules/payment/payment.repository";
import { BookingClient } from "@/clients/booking.client";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { ConfigService } from "@nestjs/config";
import { PROTO_PATHS } from "@dvltcinema/contracts";

@Module({
  imports: [
    ClientsModule.registerAsync([{
        name: "BookingPackage",
        useFactory: (configService: ConfigService) => ({
          transport: Transport.GRPC,
          options: {
            package: 'booking.v1',
            protoPath: PROTO_PATHS.BOOKING,
            url: configService.getOrThrow<string>("BOOKING_GRPC_URL")
          },
          inject: [ConfigService]
        })
      }]
    ),
  ],
  controllers: [PaymentController],
  providers: [PaymentService, PaymentRepository, BookingClient],
})
export class PaymentModule {}
