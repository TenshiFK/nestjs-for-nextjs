import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { parseCorsWhitelist } from './common/utils/parse-cors-whitelist';

async function bootstrap() {
  //cria o app nest
  const app = await NestFactory.create(AppModule);

  //Permitir cross-origin - Ajuste do cabeçalho
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  const corsWhiteList = parseCorsWhitelist(process.env.CORS_WHITELIST ?? '');

  //Permitirá cross-origin
  app.enableCors({
    origin: (
      origin: string | undefined, //Isso é do navegador e para proteger o cliente
      callback: (...args: any[]) => void,
    ) => {
      //Requisição sem origin ou que inclui uma origem conhecida por corsWhitelist é permitida
      if (!origin || corsWhiteList.includes(origin)) {
        return callback(null, true); //Permitido
      }
      //Requisições com origin mas que não conhecemos - negamos.
      return callback(new Error('Not allowed by CORS'), false);
    },
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  await app.listen(process.env.APP_PORT ?? 3000);
}

void bootstrap();
