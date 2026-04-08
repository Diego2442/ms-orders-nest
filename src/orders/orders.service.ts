import { HttpStatus, Inject, Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { PrismaClient } from '../../generated/prisma/client'; 
import { PrismaPg } from '@prisma/adapter-pg';
import { envs, NATS_SERVICE, PRODUCT_SERVICE } from 'src/config';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { PaginationOrderDto } from './dto/pagination-order.dto';
import { ChangeOrderStatusDto } from './dto';
import { firstValueFrom } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable()
export class OrdersService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger('PrismaServiceDB')
  constructor(
    @Inject(/* PRODUCT_SERVICE */NATS_SERVICE) private readonly /* productsClient */ client: ClientProxy
  ) {

    const adapter = new PrismaPg({ connectionString: envs.databaseUrl! });
    super({ adapter, log: ['query', 'info', 'warn', 'error']})

  }

  async onModuleInit() { 
    try { 
      await this.$connect(); 
      this.logger.log('Database connected'); 
    } catch (error) { 
      this.logger.error('Failed to connect to database', error); throw error; 
    } 
  } 
  
  async onModuleDestroy() { 
    await this.$disconnect(); this.logger.log('Database disconnected'); 
  }

  async create(createOrderDto: CreateOrderDto) {
    
    try {

      // Confirmar los ids de los productos
      const productIds = createOrderDto.items.map( item => item.productId)
      const products = await firstValueFrom(
      this.client.send({ cmd: 'validate_products' }, productIds)
      )

      // Calculos de los valores 
      const totalAmount = createOrderDto.items.reduce( (acc, orderItem) => {
        const price = products.find( product => product.id === orderItem.productId).price;

        return acc + price * orderItem.quantity;
      }, 0);

      const totalItems = createOrderDto.items.reduce( (acc, orderItem) => {
        return acc + orderItem.quantity;
      }, 0)

      // Crear una transacción de base de datos, en este caso hay una relación en otro caso, se debe usar una transaction en caso de que haya error, hacer el rollback
      const order = await this.order.create({
        data: {
          totalAmount: totalAmount,
          totalItems: totalItems,
          OrderItem: {
            createMany: {
              data: createOrderDto.items.map( (orderItem) => ({
                price: products.find( product => product.id === orderItem.productId).price,
                productId: orderItem.productId,
                quantity: orderItem.quantity
              }))
            }
          }
        },
        include: {
          //OrderItem: true //devuelve todos los datos del OrderItem
          OrderItem: {
            select: {
              price: true,
              quantity: true,
              productId: true
            }
          }
        }
      })

      return {
        ...order,
        OrderItem: order.OrderItem.map((orderItem) => ({
          ...orderItem,
          name: products.find( product => product.id === orderItem.productId ).name
        }))
      };

    } catch (error) {
      throw new RpcException({
        status: HttpStatus.BAD_REQUEST,
        message: error.message || 'Check logs algo salió mal'
      })
    }

    /* return {
      service: 'Orders Microservice',
      createOrderDto: createOrderDto
    } */

    /* return this.order.create({
      data: createOrderDto
    }) */
  }

  async findAll(paginationOrderDto: PaginationOrderDto) {
    const totalPages = await this.order.count({
      where: {
        status: paginationOrderDto.status
      }
    })
  
    const currentPage = paginationOrderDto.page;
    const perPage = paginationOrderDto.limit;
    console.log(totalPages)
    console.log(currentPage)
    console.log(perPage)

    return {
      data: await this.order.findMany({
        skip: ( currentPage! - 1 ) * perPage!,
        take: perPage,
        where: {
          status: paginationOrderDto.status
        }
      }),
      meta: {
        total: totalPages,
        page: currentPage,
        lastPage: Math.ceil( totalPages / perPage! )
      }
    }
  }

  async findOne(id: string) {
    const order = await this.order.findFirst({
      where: { id },
      include: {
        OrderItem: {
          select: {
            price: true, 
            quantity: true, 
            productId: true
          }
        }
      }
    });

    if(!order) {
      throw new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: `Order with id ${id} not found`
      })
    }

    const productIds = order.OrderItem.map( orderItem => orderItem.productId );
    const products = await firstValueFrom(
      this.client.send({ cmd: 'validate_products' }, productIds)
    );

    return {
      ...order,
      OrderItem: order.OrderItem.map( orderItem => ({
        ...orderItem,
        name: products.find( product => product.id === orderItem.productId ).name
      }))
    }

    //return order;
  }

  update(id: number, updateOrderDto: UpdateOrderDto) {
    return `This action updates a #${id} order`;
  }

  remove(id: number) {
    return `This action removes a #${id} order`;
  }

  async changeStatus(changeOrderStatusDto: ChangeOrderStatusDto) {

    const { id, status } = changeOrderStatusDto;

    const order = await this.findOne(id);
    if(order.status === status) {
      return order;
    }

    return this.order.update({
      where: { id },
      data: { status: status }
    });

  }
}

