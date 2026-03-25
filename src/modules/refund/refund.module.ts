import { Module } from '@nestjs/common';
import { RefundService } from './refund.service';
import { RefundController } from './refund.controller';
import { RefundRepository } from "@/modules/refund/refund.repository";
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
  controllers: [RefundController],
  providers: [RefundService, RefundRepository, BookingClient],
})
export class RefundModule {
}
