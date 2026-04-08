import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { envs, PRODUCT_SERVICE } from 'src/config';
import { NatsModule } from 'src/transports/nats.module';

@Module({
  controllers: [OrdersController],
  providers: [OrdersService],
  imports: [
    //Conectar con el microservicio de ms-products
    /* ClientsModule.register([
      {
        name: PRODUCT_SERVICE,
        transport: Transport.TCP,
        options: {
          //host: envs.productsMicroserviceHost,
          //port: envs.productsMicroservicePort,
        }
      }
    ])  */
   NatsModule 
  ]
})
export class OrdersModule {}
