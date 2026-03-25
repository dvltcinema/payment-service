import { Controller } from '@nestjs/common';
import { PaymentService } from './payment.service';
import type {
  CreatePaymentRequest,
  CreatePaymentResponse,
  ProcessPaymentEventRequest,
  ProcessPaymentEventResponse
} from "@dvltcinema/contracts/gen/ts/payment";
import { GrpcMethod } from "@nestjs/microservices";

@Controller()
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {
  }


  @GrpcMethod("PaymentService", "CreatePayment")
  public createPayment(data: CreatePaymentRequest): Promise<CreatePaymentResponse> {
    return this.paymentService.createPayment(data);
  }

  @GrpcMethod("PaymentService", "ProcessPaymentEvent")
  public processEvent(data: ProcessPaymentEventRequest): Promise<ProcessPaymentEventResponse> {
    return this.paymentService.processEvent(data);
  }
}
