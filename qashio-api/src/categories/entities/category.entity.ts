import { Column, Entity, ManyToOne, OneToMany, JoinColumn, Index } from 'typeorm';

import { BaseEntity } from '../../common/entities/base.entity';
import { BudgetEntity } from '../../budgets/entities/budget.entity';
import { TransactionEntity } from '../../transactions/entities/transaction.entity';
import { UserEntity } from '../../users/entities/user.entity';
import { CategoryType } from '../category-type.enum';

@Entity({ name: 'categories' })
@Index(['user', 'name'], { unique: true })
export class CategoryEntity extends BaseEntity {
  @Column()
  name: string;

  @Column({ type: 'enum', enum: CategoryType })
  type: CategoryType;

  @Column({ nullable: true })
  description?: string;

  @ManyToOne(() => UserEntity, (user) => user.categories, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id', referencedColumnName: 'uuid' })
  user: UserEntity;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @OneToMany(() => TransactionEntity, (transaction) => transaction.category)
  transactions?: TransactionEntity[];

  @OneToMany(() => BudgetEntity, (budget) => budget.category)
  budgets?: BudgetEntity[];
}

