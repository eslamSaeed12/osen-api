import { BaseEntity } from "src/common/entities/base.entity";
import { Column, Entity } from "typeorm";

@Entity("categories")
export class CategoryEntity extends BaseEntity {
    @Column()
    category_ar_name: string;

    @Column()
    category_en_name: string;

    @Column({ nullable: true })
    description?: string;

    @Column({ nullable: true })
    image_url?: string;
}