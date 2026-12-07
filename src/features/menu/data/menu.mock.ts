// Placeholder catalog for Phase 1. Fictional names, realistic COP prices.
// Only getMenu() reads this file; pages and components never import it.
import type {
  Category,
  Option,
  OptionGroup,
  Product,
} from "../types/menu.types";

export const mockCategories: Category[] = [
  { id: "cat-obleas", slug: "obleas", name: "Obleas", sortOrder: 1 },
  {
    id: "cat-fresas",
    slug: "fresas-con-crema",
    name: "Fresas con crema",
    sortOrder: 2,
  },
  {
    id: "cat-micheladas",
    slug: "micheladas",
    name: "Micheladas",
    sortOrder: 3,
  },
  { id: "cat-bebidas", slug: "bebidas", name: "Bebidas", sortOrder: 4 },
];

const option = (
  id: string,
  name: string,
  priceDelta: number,
  isAvailable = true,
): Option => ({ id, name, priceDelta, isAvailable });

const obleaToppings = (productId: string): OptionGroup => ({
  id: `${productId}-toppings`,
  name: "Toppings",
  selection: "multiple",
  required: false,
  maxSelections: 5,
  options: [
    option(`${productId}-top-arequipe`, "Arequipe", 0),
    option(`${productId}-top-queso`, "Queso rallado", 1500),
    option(`${productId}-top-crema`, "Crema de leche", 1500),
    option(`${productId}-top-mora`, "Mermelada de mora", 1500),
    option(`${productId}-top-chips`, "Chips de chocolate", 2000),
    option(`${productId}-top-fresas`, "Fresas", 2500),
    // Unavailable option to exercise the UI.
    option(`${productId}-top-nutella`, "Nutella", 3000, false),
  ],
});

const fresasSize = (productId: string): OptionGroup => ({
  id: `${productId}-size`,
  name: "Tamaño",
  selection: "single",
  required: true,
  maxSelections: null,
  options: [
    option(`${productId}-size-small`, "Pequeño (8 oz)", 0),
    option(`${productId}-size-medium`, "Mediano (12 oz)", 4000),
    option(`${productId}-size-large`, "Grande (16 oz)", 8000),
  ],
});

const fresasToppings = (productId: string): OptionGroup => ({
  id: `${productId}-toppings`,
  name: "Toppings",
  selection: "multiple",
  required: false,
  maxSelections: null,
  options: [
    option(`${productId}-top-leche`, "Leche condensada", 1000),
    option(`${productId}-top-galleta`, "Galleta triturada", 1500),
    option(`${productId}-top-chocolate`, "Salsa de chocolate", 1500),
    option(`${productId}-top-almendras`, "Almendras", 2500),
  ],
});

const drinkSize = (productId: string, largeDelta: number): OptionGroup => ({
  id: `${productId}-size`,
  name: "Tamaño",
  selection: "single",
  required: true,
  maxSelections: null,
  options: [
    option(`${productId}-size-regular`, "Regular", 0),
    option(`${productId}-size-large`, "Grande", largeDelta),
  ],
});

const micheladaRim = (productId: string): OptionGroup => ({
  id: `${productId}-rim`,
  name: "Escarchado",
  selection: "single",
  required: false,
  maxSelections: null,
  options: [
    option(`${productId}-rim-sal`, "Sal y limón", 0),
    option(`${productId}-rim-tajin`, "Tajín", 1000),
    option(`${productId}-rim-chamoy`, "Chamoy", 1500),
  ],
});

export const mockProducts: Product[] = [
  // Obleas
  {
    id: "prod-oblea-clasica",
    categoryId: "cat-obleas",
    slug: "oblea-clasica",
    name: "Oblea clásica",
    description: "Dos obleas crujientes con arequipe.",
    basePrice: 5000,
    isAvailable: true,
    containsAlcohol: false,
    imageUrl: null,
    optionGroups: [obleaToppings("prod-oblea-clasica")],
  },
  {
    id: "prod-oblea-especial",
    categoryId: "cat-obleas",
    slug: "oblea-especial",
    name: "Oblea especial",
    description: "Arequipe, queso, crema de leche y mermelada de mora.",
    basePrice: 9000,
    isAvailable: true,
    containsAlcohol: false,
    imageUrl: null,
    optionGroups: [obleaToppings("prod-oblea-especial")],
  },
  {
    id: "prod-oblea-casa",
    categoryId: "cat-obleas",
    slug: "oblea-de-la-casa",
    name: "Oblea de la casa",
    description: "Nuestra oblea más cargada: fresas, chocolate y helado.",
    basePrice: 12000,
    // Sold-out product to exercise the UI.
    isAvailable: false,
    containsAlcohol: false,
    imageUrl: null,
    optionGroups: [obleaToppings("prod-oblea-casa")],
  },

  // Fresas con crema
  {
    id: "prod-fresas-clasicas",
    categoryId: "cat-fresas",
    slug: "fresas-clasicas",
    name: "Fresas clásicas",
    description: "Fresas frescas con crema batida de la casa.",
    basePrice: 8000,
    isAvailable: true,
    containsAlcohol: false,
    imageUrl: null,
    optionGroups: [
      fresasSize("prod-fresas-clasicas"),
      fresasToppings("prod-fresas-clasicas"),
    ],
  },
  {
    id: "prod-fresas-helado",
    categoryId: "cat-fresas",
    slug: "fresas-con-helado",
    name: "Fresas con helado",
    description: "Fresas con crema y una bola de helado de vainilla.",
    basePrice: 11000,
    isAvailable: true,
    containsAlcohol: false,
    imageUrl: null,
    optionGroups: [
      fresasSize("prod-fresas-helado"),
      fresasToppings("prod-fresas-helado"),
    ],
  },

  // Micheladas
  {
    id: "prod-michelada-clasica",
    categoryId: "cat-micheladas",
    slug: "michelada-clasica",
    name: "Michelada clásica",
    description: "Cerveza bien fría con limón y sal.",
    basePrice: 9000,
    isAvailable: true,
    containsAlcohol: true,
    imageUrl: null,
    optionGroups: [
      drinkSize("prod-michelada-clasica", 4000),
      micheladaRim("prod-michelada-clasica"),
    ],
  },
  {
    id: "prod-michelada-frutas",
    categoryId: "cat-micheladas",
    slug: "michelada-de-frutas",
    name: "Michelada de frutas",
    description: "Cerveza con mango, maracuyá y chamoy.",
    basePrice: 12000,
    isAvailable: true,
    containsAlcohol: true,
    imageUrl: null,
    optionGroups: [
      drinkSize("prod-michelada-frutas", 4000),
      micheladaRim("prod-michelada-frutas"),
    ],
  },
  {
    id: "prod-soda-michelada",
    categoryId: "cat-micheladas",
    slug: "soda-michelada",
    name: "Soda michelada",
    description: "Soda con limón y escarchado, sin alcohol.",
    basePrice: 7000,
    isAvailable: true,
    containsAlcohol: false,
    imageUrl: null,
    optionGroups: [
      drinkSize("prod-soda-michelada", 3000),
      micheladaRim("prod-soda-michelada"),
    ],
  },

  // Bebidas
  {
    id: "prod-malteada",
    categoryId: "cat-bebidas",
    slug: "malteada",
    name: "Malteada",
    description: "Malteada cremosa de vainilla, fresa o chocolate.",
    basePrice: 10000,
    isAvailable: true,
    containsAlcohol: false,
    imageUrl: null,
    optionGroups: [drinkSize("prod-malteada", 4000)],
  },
  {
    id: "prod-limonada",
    categoryId: "cat-bebidas",
    slug: "limonada",
    name: "Limonada",
    description: "Limonada natural, de coco o cerezada.",
    basePrice: 6000,
    isAvailable: true,
    containsAlcohol: false,
    imageUrl: null,
    optionGroups: [drinkSize("prod-limonada", 3000)],
  },
];
