export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
}

export interface ProductColor {
  name: string;
  hex: string;
  imageIndex?: number;
}

export interface ProductGalleryImage {
  url: string;
  angleLabel: string;
  objectPosition?: string;
}

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  comment: string;
}

export type ProductStatus = 'Active' | 'Draft' | 'Out of Stock';

export interface Product {
  id: string;
  name: string;
  brand: string;
  sku: string;
  slug: string;
  category: string;
  shoeType: string;
  price: number;
  originalPrice: number;
  salePrice?: number;
  discountPercent: number;
  description: string;
  material: string;
  soleMaterial: string;
  weight: string;
  features: string[];
  deliveryInfo: string;
  returnInfo: string;
  rating: number;
  reviewCount: number;
  reviews: ProductReview[];
  images: string[];
  gallery: ProductGalleryImage[];
  sizes: string[];
  colors: ProductColor[];
  stock: number;
  status: ProductStatus;
  featured: boolean;
  newArrival: boolean;
  bestSeller: boolean;
  salesCount: number;
  createdAt: string;
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  brand: string;
  price: number;
  image: string;
  size: string;
  color: string;
  quantity: number;
}

export type PaymentMethod =
  | 'Cash on Delivery'
  | 'Bank Transfer'
  | 'Easypaisa'
  | 'JazzCash';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  whatsapp: string;
  city: string;
  address: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  orderedVia: 'WhatsApp' | 'Standard Checkout';
  createdAt: string;
  notes?: string;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  whatsapp: string;
  city: string;
  address: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}

export interface CustomFaq {
  id: string;
  keywords: string[];
  questionLabel: string;
  answer: string;
}

export interface ChatbotSettings {
  enabled: boolean;
  botName: string;
  welcomeMessage: string;
  deliveryInfo: string;
  returnPolicy: string;
  paymentInfo: string;
  whatsappSupportNumber: string;
  customFaqs: CustomFaq[];
}

export interface StoreSettings {
  brandName: string;
  tagline: string;
  whatsappOrderNumber: string;
  supportEmail: string;
  atelierAddress: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
  announcementEnabled: boolean;
  announcementText: string;
}

export interface AuthState {
  customer: CustomerProfile | null;
  isAdminDemo: boolean;
  adminEmail: string | null;
}

export type PageRoute =
  | 'home'
  | 'shop'
  | 'product'
  | 'wishlist'
  | 'checkout'
  | 'auth'
  | 'admin';

export interface ToastMessage {
  id: string;
  title: string;
  type: 'success' | 'info' | 'error';
}
