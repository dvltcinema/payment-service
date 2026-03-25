import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/infra/prisma/prisma.service";
import { PaymentCreateInput, PaymentUpdateInput } from "@prisma/generated/models/Payment";
import { PaymentMethodStatus, PaymentStatus } from "@prisma/generated/enums";
import { PaymentMethodCreateInput, PaymentMethodUpdateInput } from "@prisma/generated/models/PaymentMethod";

@Injectable()
export class PaymentRepository {

  constructor(private readonly prismaService: PrismaService) {
  }

  public findPaymentById(id: string) {
    return this.prismaService.payment.findUnique({ where: { id } });
  }

  public createPayment(data: PaymentCreateInput) {
    return this.prismaService.payment.create({ data });
  }

  public updatePayment(id: string, data: PaymentUpdateInput) {
    return this.prismaService.payment.update({
      where: { id },
      data
    })
  }

  public markPaymentFailed(id: string) {
    return this.prismaService.payment.update({
      where: {
        id
      },
      data: {
        status: PaymentStatus.FAILED
      }
    })
  }

  public markPaymentSucceeded(id: string){
    return this.prismaService.payment.update({
      where:{
        id
      },
      data: {
        status: PaymentStatus.SUCCESS
      }
    })
  }

  public findPaymentByMethodId(id: string) {
    return this.prismaService.paymentMethod.findUnique({ where: { id } });
  }

  public findUserPaymentMethods(userId: string) {
    return this.prismaService.paymentMethod.findMany({
      where: {
        userId,
        status: PaymentMethodStatus.ACTIVE
      },
      orderBy: {
        createdAt: "desc"
      }
    })
  }

  public findActivePaymentMethod(userId: string, providerId: string) {
    return this.prismaService.paymentMethod.findFirst({
      where: {
        userId,
        providerId,
        status: PaymentMethodStatus.PANDING
      }
    })
  }

  public createPaymentMethod(data: PaymentMethodCreateInput) {
    return this.prismaService.paymentMethod.create({ data });
  }

  public updatePaymentMethod(id: string, data: PaymentMethodUpdateInput) {
    return this.prismaService.paymentMethod.update({
      where: { id },
      data
    })
  }

  public deletePaymentMethod(id: string) {
    return this.prismaService.paymentMethod.delete({
      where: { id }
    })
  }

}