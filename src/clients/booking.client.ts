import { Injectable, OnModuleInit, Inject } from "@nestjs/common";
import {
  BookingServiceClient,
  CreateReservationRequest,
  ConfirmBookingRequest,
  CancelBookingRequest
} from "@dvltcinema/contracts/gen/ts/booking";
import type { ClientGrpc } from "@nestjs/microservices";


@Injectable()
export class BookingClient implements OnModuleInit {
  private service: BookingServiceClient;

  public constructor(@Inject("BOOKING_PACKAGE") private readonly client: ClientGrpc) {
  }

  onModuleInit() {
    this.service = this.client.getService<BookingServiceClient>("BookingService");
  }

  public createReservation(req: CreateReservationRequest) {
    return this.service.createReservation(req);
  }

  public confirmBooking(req: ConfirmBookingRequest) {
    return this.service.confirmBooking(req);
  }

  public cancelBooking(req: CancelBookingRequest) {
    return this.service.cancelBooking(req);
  }


}