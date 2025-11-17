import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  RelationId,
} from 'typeorm';

import { BaseEntity } from '../../common/entities/base.entity';
import { CategoryEntity } from '../../categories/entities/category.entity';
import { UserEntity } from '../../users/entities/user.entity';

@Entity({ name: 'budgets' })
export class BudgetEntity extends BaseEntity {
  @Column({ type: 'numeric', precision: 12, scale: 2, name: 'limit_amount' })
  limitAmount: number;

  @Column({ type: 'timestamptz', name: 'period_start' })
  periodStart: Date;

  @Column({ type: 'timestamptz', name: 'period_end' })
  periodEnd: Date;

  @Column({ nullable: true })
  description?: string;

  @ManyToOne(() => CategoryEntity, (category) => category.budgets, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'category_id', referencedColumnName: 'uuid' })
  category: CategoryEntity;

  @Column({ name: 'category_id', type: 'uuid' })
  categoryId: string;

  @ManyToOne(() => UserEntity, (user) => user.budgets, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id', referencedColumnName: 'uuid' })
  user: UserEntity;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;
}

