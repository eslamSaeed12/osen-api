import { BaseEntity } from "src/common/entities/base.entity";
import { Column, Entity, OneToMany, ManyToOne, JoinColumn } from "typeorm";
import { CategoryEntity } from "../category/category.entity";
import { ProductVariantEntity } from "./product-variant.entity";

@Entity("products")
export class ProductEntity extends BaseEntity {
    @Column()
    product_ar_name: string;

    @Column()
    product_en_name: string;

    @Column({ nullable: true })
    description?: string;

    @Column({ nullable: true })
    image_url?: string;

    @ManyToOne(() => CategoryEntity)
    @JoinColumn({ name: 'category_id' })
    category: CategoryEntity;

    @Column()
    category_id: number;

    @OneToMany(() => ProductVariantEntity, variant => variant.product, { cascade: true })
    variants: ProductVariantEntity[];
}