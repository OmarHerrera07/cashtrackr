import { Table, Column, DataType, Model, HasMany, ForeignKey, BelongsTo } from "sequelize-typescript";
import Expenses from "./Expense";
import Expense from "./Expense";
import User from "./Usert";

@Table({
    tableName: 'budgets'
})
class Budget extends Model {

    @Column({
        type: DataType.STRING(100)
    })
    declare name: string

    @Column({
        type: DataType.DECIMAL
    })
    declare amount: number

    @HasMany(() => Expense, {
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
    })
    declare expenses: Expense[]

    @ForeignKey(() => User)
    declare userId: number

    @BelongsTo(() => User)
    declare user: User;
}

export default Budget;