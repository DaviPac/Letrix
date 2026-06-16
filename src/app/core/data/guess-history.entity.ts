import { Column, Entity, PrimaryKey } from '@angular-mobile/orm'

@Entity()
export class GuessHistory {
    @PrimaryKey()
    public id!: number;
    @Column({ type: 'date' })
    public date!: Date;
    @Column({ type: 'text' })
    public guess!: string;
}