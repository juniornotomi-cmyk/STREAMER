import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm'; 

import { Streamer } from './streamer/streamer.entity.js';
import { StreamerModule } from './streamer/streamer.module.js';

@Module({
  imports: [ 
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: '12345678',
      database: 'streamer_db',
      entities: [Streamer],
      synchronize: true,
      logging: true
    }),
    StreamerModule,
  ],
})
export class AppModule {}
