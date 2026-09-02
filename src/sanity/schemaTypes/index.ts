import { type SchemaTypeDefinition } from "sanity";
import { carSchema } from "./car";
import { motorbikeSchema } from "./motorbike";
import { tourSchema } from "./tour";
import { faq } from "./faq";
import { testimonial } from "./testimonial";
import { service } from "./services";
import { advantage } from "./advantage";
import { terms } from "./terms";
import { howToOrder } from "./howToOrder";


export const schema: { types: SchemaTypeDefinition[] } = {
  types: [carSchema, motorbikeSchema, tourSchema, faq, testimonial, service, advantage, terms, howToOrder],
};