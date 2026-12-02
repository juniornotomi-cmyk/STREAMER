import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StreamerService } from './streamer.service.js';
import { StreamerController } from './streamer.controller.js';
import { Streamer } from './streamer.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Streamer])
  ],
  providers: [StreamerService],
  controllers: [StreamerController]
})
export class StreamerModule {}
