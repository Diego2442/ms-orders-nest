import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { envs } from './config';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const logger = new Logger('Main-Orders')

  //const app = await NestFactory.create(AppModule);
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule, 
    {
      transport: Transport.NATS, //Se cambió TCP a NATS
      options: {
        //port: envs.port //Esto es con TCP
        servers: envs.natsServers
      }
    }    
  );

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true, 
    })
  )

  await app.listen();
  logger.log(`Orders Microservice running on port ${envs.port}`)

  //await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
