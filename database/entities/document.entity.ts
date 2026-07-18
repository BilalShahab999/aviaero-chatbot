import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('documents')
export class DocumentEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  filename!: string;

  @Column({ nullable: true })
  mimetype!: string;

  @Column('text')
  content!: string;

  @Column({ type: 'text', nullable: true })
  embedding!: string; // store JSON vector

  @CreateDateColumn()
  createdAt!: Date;
}
