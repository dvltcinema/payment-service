import { Injectable } from '@nestjs/common';
import { PaymentRepository } from "@/modules/payment/payment.repository";
import { CreatePaymentRequest, ProcessPaymentEventRequest } from "@dvltcinema/contracts/gen/ts/payment"
import { RpcException } from "@nestjs/microservices";
import { PaymentMethod, PaymentMethodStatus } from "@prisma/generated/client";
import { RpcStatus } from "@dvltcinema/common";
import { BookingClient } from "@/clients/booking.client";
import { lastValueFrom } from "rxjs";

@Injectable()
export class PaymentService {

  constructor(private readonly paymentRepository: PaymentRepository,
              private readonly booking: BookingClient) {
  }

  public async createPayment(data: CreatePaymentRequest) {
    const { userId, paymentMethodId, savePaymentMethod, seats, screeningId } = data;

    const reservation = await lastValueFrom(this.booking.createReservation({ userId, screeningId, seats }));

    const transaction = await this.paymentRepository.createPayment({
      amount: reservation.amount,
      userId,
      bookingId: reservation.orderId
    });
    let paymentMethod: PaymentMethod | null = null;
    if (paymentMethodId) {
      paymentMethod = await this.paymentRepository.findPaymentByMethodId(paymentMethodId);
      if (!paymentMethod)
        throw new RpcException({
          code: RpcStatus.NOT_FOUND,
          details: "Payment method not found"
        })
    }

    return { url: "https://soon.com" };

  }

  public async processEvent(data: ProcessPaymentEventRequest) {
    const {
      event,
      paymentId,
      savePaymentMethod,
      userId, providerPaymentId,
      cardLast4,
      cardFirst6,
      bookingId
    } = data;
    const payment = await this.paymentRepository.findPaymentById(paymentId);

    if (!payment)
      throw new RpcException({
        code: RpcStatus.NOT_FOUND,
        details: "Payment method not found"
      })

    if (event === "payment.succeeded") {
      await this.paymentRepository.markPaymentSucceeded(paymentId);

      if (savePaymentMethod && providerPaymentId) {
        const existing = await this.paymentRepository.findActivePaymentMethod(userId, providerPaymentId);
        if (existing) {
          return { ok: true };
        }
        try {
          await this.paymentRepository.createPaymentMethod({
            type: "BANK_CARD",
            providerId: providerPaymentId,
            userId,
            status: PaymentMethodStatus.ACTIVE,
            first6: cardFirst6,
            last4: cardLast4,

          })
        } catch (err) {
          console.error("Failed to save payment method: ", err);
        }

      }
      try {
        await this.booking.confirmBooking({bookingId, userId});

      } catch (err) {
        console.error("Failed to save payment method", err);
        throw err;

      }
    } else if (event === "payment.canceled") {
      await this.paymentRepository.markPaymentFailed(paymentId);
    }

    return { ok: true };


  }


}
