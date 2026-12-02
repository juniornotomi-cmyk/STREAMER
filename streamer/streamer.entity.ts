import {
    Entity,
    PrimaryGeneratedColumn,
    Column
} from 'typeorm';
 @Entity('streamer')
 export class Streamer {

    @PrimaryGeneratedColumn()
    id!: number;

    @Column({length: 255})
    descricao!: string;

    @Column({length: 255})
    meta!: string;
 }