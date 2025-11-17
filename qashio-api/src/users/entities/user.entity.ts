import { Column, Entity, OneToMany } from 'typeorm';

import { BaseEntity } from '../../common/entities/base.entity';
import { TransactionEntity } from '../../transactions/entities/transaction.entity';
import { BudgetEntity } from '../../budgets/entities/budget.entity';
import { CategoryEntity } from '../../categories/entities/category.entity';

@Entity({ name: 'users' })
export class UserEntity extends BaseEntity {
  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @OneToMany(() => TransactionEntity, (transaction) => transaction.user)
  transactions?: TransactionEntity[];

  @OneToMany(() => BudgetEntity, (budget) => budget.user)
  budgets?: BudgetEntity[];

  @OneToMany(() => CategoryEntity, (category) => category.user)
  categories?: CategoryEntity[];
}

