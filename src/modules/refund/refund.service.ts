import { Injectable } from '@nestjs/common';
import { RefundRepository } from "@/modules/refund/refund.repository";
import { CreateRefundRequest, ProcessRefundEventRequest } from "@dvltcinema/contracts/gen/ts/refund"
import { RpcException } from "@nestjs/microservices";
import { RpcStatus } from "@dvltcinema/common";
import { BookingClient } from "@/clients/booking.client";
import { lastValueFrom } from "rxjs";

@Injectable()
export class RefundService {
  constructor(private readonly refundRepository: RefundRepository,
              private readonly bookingClient: BookingClient ) {
  }

  async createRefund(data: CreateRefundRequest) {
    const { bookingId, userId } = data;

    const payment = await this.refundRepository.findPaymentByBookingId(bookingId);
    if (!payment || payment.userId !== userId)
      throw new RpcException({
        code: RpcStatus.NOT_FOUND,
        details: "Payment not found"
      })

    const refund = await this.refundRepository.createRefund({
      amount: payment.amount,
      payment: {
        connect: {
          id: payment.id
        }
      }
    })

    return { ok: true };

  }

  public async processEvent(data: ProcessRefundEventRequest) {
    const { event, providerRefundId, status } = data;

    const refund = await this.refundRepository.findRefundByProviderId(providerRefundId);
    if (!refund)
      throw new RpcException({
        code: RpcStatus.NOT_FOUND,
        details: "Refund not found"
      })

    if (event === 'refund.success') {
      try {
        await this.refundRepository.markRefundSuccess(refund.id);
        await lastValueFrom(this.bookingClient.cancelBooking({
          bookingId: refund.payment.bookingId,
          userId: refund.payment.userId
        }));
        return { ok: true };

      } catch (err) {
        throw new RpcException({
          code: RpcStatus.INTERNAL,
          details: "Failed to refund operation"
        })
      }
    }
    return { ok: true };
  }
}
