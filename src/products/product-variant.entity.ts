import { BaseEntity } from "src/common/entities/base.entity";
import { Column, Entity, ManyToOne, JoinColumn } from "typeorm";
import { ProductEntity } from "./product.entity";

@Entity("product_variants")
export class ProductVariantEntity extends BaseEntity {
    @Column({ nullable: true })
    variantKey?: string;

    @Column({ nullable: true })
    variantValue?: string;
    
    @Column({ nullable: true })
    variant_image_url?: string;

    @ManyToOne(() => ProductEntity, product => product.variants, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'product_id' })
    product: ProductEntity;

    @Column()
    product_id: number;
}