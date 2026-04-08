import { Type } from "class-transformer";
import { ArrayMinSize, IsArray, ValidateNested } from 'class-validator';
import { ItemOrderDto } from "./item-order.dto";

export class CreateOrderDto {

    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({ each: true}) //hace validación interna de los elementos respecto al tipo
    @Type( () => ItemOrderDto)
    items: ItemOrderDto[]

//Dto Inicial
 /*    @IsNumber()
    @IsPositive()
    totalAmount: number;

    @IsNumber()
    @IsPositive()
    totalItems: number; 

    @IsEnum( OrderStatusList , { //También se puede usar directamente OrderStatus que genera el cliente de prisma
        message: `Posible status values are ${ OrderStatusList }`
    } )
    @IsOptional()
    status: OrderStatus = OrderStatus.PENDING;

    @IsBoolean()
    @IsOptional()
    paid: boolean = false; */
}
