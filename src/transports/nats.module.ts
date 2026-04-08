import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { envs, NATS_SERVICE } from 'src/config';

@Module({
    imports: [
        ClientsModule.register([
            {
                name: NATS_SERVICE, //PRODUCT_SERVICE, 
                transport: Transport.NATS,  //TCP,
                options: {
                    servers: envs.natsServers,
                    //host: envs.productMicroserviceHost,
                    //port: envs.productMicroservicePort,
                }
            },
        ]),
    ],
    exports: [
        ClientsModule.register([
            {
                name: NATS_SERVICE, //PRODUCT_SERVICE, 
                transport: Transport.NATS,  //TCP,
                options: {
                    servers: envs.natsServers,
                    //host: envs.productMicroserviceHost,
                    //port: envs.productMicroservicePort,
                }
            },
        ]),
    ]
})
export class NatsModule { }
