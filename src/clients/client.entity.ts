import { BaseEntity } from "src/common/entities/base.entity";
import { Column, Entity } from "typeorm";


@Entity("clients")
export class ClientEntity extends BaseEntity {

    @Column()
    client_ar_name:string;

    @Column()
    client_en_name:string;

    @Column({nullable: true})
    client_logo_url: string ;
}