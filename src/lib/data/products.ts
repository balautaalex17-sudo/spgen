// Shop items read from the live decathlon.ro product pages on 2026-12-04 (name, price, rating,
// review count, image and URL from each page's JSON-LD). Raw lines: docs/plan/decathlon-products.jsonl.
// "Cumpără" opens the product page; the 2Performant affiliate tracking ID still has to be added.
import type { EquipmentKey, ZoneKey } from "./catalog";

export type Product = {
  key: string;
  equipment: EquipmentKey;
  name: string;
  brand: string;
  priceLei: string;
  rating: number;
  reviews: number;
  url: string;
  image: string;
  zones: ZoneKey[];
  readAt: string;
};

export const PRODUCTS: Product[] = [
  {
    key: "band5",
    equipment: "banda",
    name: "Bandă elastică 5 kg, albastru",
    brand: "DOMYOS",
    priceLei: "19,99",
    rating: 4.86,
    reviews: 546,
    url: "https://www.decathlon.ro/p/banda-elastica-5-kg-albastru/359362/c406m8919795",
    image: "https://contents.mediadecathlon.com/p3043042/k$5b265eb1d34e16624bee0d67b5969f87/picture.jpg?format=auto&f=640x0",
    zones: ["genunchi", "umar"],
    readAt: "2026-12-04",
  },
  {
    key: "band10",
    equipment: "banda",
    name: "Bandă elastică 10 kg, verde",
    brand: "DOMYOS",
    priceLei: "29,99",
    rating: 4.82,
    reviews: 609,
    url: "https://www.decathlon.ro/p/banda-elastica-10-kg-verde/360366/c344c227m8928197",
    image: "https://contents.mediadecathlon.com/p3043095/k$da3cafa0080cec7ad519222a987c7b5a/picture.jpg?format=auto&f=640x0",
    zones: ["genunchi", "umar"],
    readAt: "2026-12-04",
  },
  {
    key: "miniband3",
    equipment: "banda",
    name: "Set 3 mini benzi elastice din cauciuc 100",
    brand: "DOMYOS",
    priceLei: "24,99",
    rating: 4.55,
    reviews: 4177,
    url: "https://www.decathlon.ro/p/set-3-mini-benzi-elastice-din-cauciuc-100/305336/c113c88c381m8528803",
    image: "https://contents.mediadecathlon.com/p1605054/k$710c5c182a71932c523a2359a4e675dd/picture.jpg?format=auto&f=640x0",
    zones: ["genunchi"],
    readAt: "2026-12-04",
  },
  {
    key: "mat",
    equipment: "saltea",
    name: "Saltea de fitness confortabilă și aderentă, negru",
    brand: "DOMYOS",
    priceLei: "19,99",
    rating: 4.41,
    reviews: 405,
    url: "https://www.decathlon.ro/p/saltea-de-fitness-confortabila-si-aderenta-negru/375933/m8975459",
    image: "https://contents.mediadecathlon.com/p2939705/k$d7a55bba314b240514ffe5e8d27cb8f1/picture.jpg?format=auto&f=640x0",
    zones: ["genunchi", "spate", "umar"],
    readAt: "2026-12-04",
  },
  {
    key: "roller",
    equipment: "rola",
    name: "Rulou de masaj neted",
    brand: "DECATHLON",
    priceLei: "54,99",
    rating: 4.78,
    reviews: 960,
    url: "https://www.decathlon.ro/p/rulou-de-masaj-neted/333699/c382m8647288",
    image: "https://contents.mediadecathlon.com/p2280130/k$df5cc8996287c5b81c9f580ec7ef5231/picture.jpg?format=auto&f=640x0",
    zones: ["genunchi", "spate"],
    readAt: "2026-12-04",
  },
  {
    key: "cushion",
    equipment: "disc",
    name: "Disc de echilibru 100, reversibil și modulabil, negru",
    brand: "DOMYOS",
    priceLei: "69,99",
    rating: 4.64,
    reviews: 638,
    url: "https://www.decathlon.ro/p/disc-echilibru-100-reversibil-si-modulabil-negru/357989/m8912826",
    image: "https://contents.mediadecathlon.com/p2097867/k$ff76020adc50b17d0dd99287d90ab3d3/picture.jpg?format=auto&f=640x0",
    zones: ["glezna", "genunchi"],
    readAt: "2026-12-04",
  },
];

export const productByKey = (key: string) => PRODUCTS.find((p) => p.key === key);
