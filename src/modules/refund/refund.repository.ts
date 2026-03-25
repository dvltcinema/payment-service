import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/infra/prisma/prisma.service";
import { RefundCreateInput, RefundUpdateInput } from "@prisma/generated/models/Refund";
import { RefundStatus } from "@prisma/generated/enums";


@Injectable()
export class RefundRepository {
  public constructor(private readonly prismaService: PrismaService) {
  }

  public findRefundByProviderId(providerId: string) {
    return this.prismaService.refund.findFirst({
      where: {
        providerId
      },
      include: {
        payment: true
      }
    })
  }

  public findPaymentByBookingId(bookingId: string) {
    return this.prismaService.payment.findFirst({
      where: {
        bookingId
      }
    })
  }

  public createRefund(data: RefundCreateInput) {
    return this.prismaService.refund.create({
      data
    })
  }

  public updateRefund(id: string, data: RefundUpdateInput) {
    return this.prismaService.refund.update({
      where: {
        id
      },
      data
    })
  }

  public markRefundSuccess(id: string) {
    return this.prismaService.refund.update({
      where: {
        id
      },
      data: {
        status: RefundStatus.SUCCESS
      }
    })
  }

}