export type WeaveCategory =
  | "katan-silk"
  | "organza"
  | "georgette"
  | "tissue"
  | "tanchoi"
  | "dress-material";

export type OccasionTag =
  | "Bridal"
  | "Festive"
  | "Reception"
  | "Heritage"
  | "Daytime";

export interface WeaveMeta {
  id: WeaveCategory;
  name: string;
  tagline: string;
  image: string;
}

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  category: WeaveCategory;
  productType: "Saree" | "Unstitched Suit Set";
  price: number;
  compareAtPrice?: number;
  stock: number;
  featured: boolean;
  bestseller?: boolean;
  images: string[];
  color: string;
  colorHex: string;
  shade: "red" | "pink" | "green" | "gold" | "blue" | "magenta";
  fabric: string;
  weaveType: string;
  zariType: string;
  loomHours: number;
  blouseIncluded: boolean;
  lengthMeters: number;
  occasion: OccasionTag[];
  weaverCluster: string;
  shortDescription: string;
  story: string;
  careInstructions: string[];
}

export interface CartItem {
  key: string;
  product: Product;
  quantity: number;
  fallPico: boolean;
  kuchuTassels: boolean;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  city: string;
  state: string;
  phoneDisplay: string;
  whatsappNumber: string;
  email: string;
  upiId: string;
  upiPayeeName: string;
  freeShippingThreshold: number;
  shippingFee: number;
  fallPicoFee: number;
  kuchuTasselsFee: number;
  dispatchDays: string;
}

export type PaymentStatus =
  | "PENDING_VERIFICATION"
  | "PAID"
  | "COD_DUE"
  | "AWAITING_PAYMENT"
  | "REFUNDED";

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  email?: string;
  city: string;
  pincode: string;
  address: string;
  paymentMethod: "UPI" | "COD" | "WHATSAPP";
  paymentStatus: PaymentStatus;
  upiUtr?: string;
  promoCode?: string;
  promoDiscount?: number;
  status: "CONFIRMED" | "WEAVER_CHECK" | "SHIPPED" | "DELIVERED";
  total: number;
  items: Array<{
    name: string;
    sku: string;
    price: number;
    quantity: number;
    fallPico: boolean;
    kuchuTassels: boolean;
    image: string;
  }>;
}
