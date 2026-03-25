import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from "@nestjs/config";
import { PaymentModule } from './modules/payment/payment.module';
import { PrismaModule } from "@/infra/prisma/prisma.module";
import { RefundModule } from './modules/refund/refund.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PaymentModule,
    PrismaModule,
    RefundModule,
    RefundModule],
})
export class AppModule {
}
