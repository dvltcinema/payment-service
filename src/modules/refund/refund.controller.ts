import { Controller } from '@nestjs/common';
import { RefundService } from './refund.service';
import type {
  CreateRefundRequest,
  CreateRefundResponse,
  ProcessRefundEventRequest,
  ProcessRefundEventResponse
} from "@dvltcinema/contracts/gen/ts/refund";
import { GrpcMethod } from "@nestjs/microservices";

@Controller()
export class RefundController {
  constructor(private readonly refundService: RefundService) {
  }

  @GrpcMethod("RefundService", "CreateRefund")
  public createRefund(data: CreateRefundRequest): Promise<CreateRefundResponse> {
    return this.refundService.createRefund(data);
  }

  @GrpcMethod("RefundService", "ProcessRefundEvent")
  public processEvent(data:ProcessRefundEventRequest):Promise<ProcessRefundEventResponse> {
    return this.refundService.processEvent(data);
  }
}
