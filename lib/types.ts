/** Shapes returned by the STAKA API (see api/openapi.json). */

export type Role = "USER" | "ADMIN";

export interface User {
  brands?: BrandMembership[];
  id: string;
  email: string | null;
  phone: string | null;
  phoneVerified: boolean;
  hasPassword?: boolean;
  name: string;
  role: Role;
  emailVerified: boolean;
}

export type BrandStatus = "PENDING" | "ACTIVE" | "REJECTED" | "SUSPENDED";
export interface BrandMembership { id: string; name: string; status: BrandStatus; role: "OWNER" | "MEMBER"; logoUrl?: string | null; websiteUrl?: string | null; }
export interface BrandApplication { id: string; name: string; status: BrandStatus; reviewReason: string | null; createdAt: string; updatedAt?: string; }
export interface BrandProfile extends BrandApplication { description: string | null; contactName: string | null; contactEmail: string | null; contactPhone: string | null; websiteUrl: string | null; }
export interface BrandMember { id: string; userId: string; role: "OWNER" | "MEMBER"; createdAt: string; user: { name: string }; }

export interface Brand {
  id: string;
  name: string;
  description?: string;
  logoUrl?: string;
}

export interface BrandSummary extends Brand {
  productCount: number;
  createdAt: string;
}

export interface SustainabilityInfo {
  carbonScoreGrams: number;
  recyclabilityPercent: number;
  verified: boolean;
  verifiedAt?: string;
  certifierName?: string;
  /** The brand uploaded the certifier's certificate. */
  hasCertificate?: boolean;
}

export type ProductCategory =
  | "TOPS"
  | "BOTTOMS"
  | "DRESSES"
  | "OUTERWEAR"
  | "KNITWEAR"
  | "ACTIVEWEAR"
  | "INNERWEAR"
  | "FOOTWEAR"
  | "BAGS"
  | "ACCESSORIES"
  | "OTHER";

/** Another shop's code for a variant. */
export interface SkuAlias {
  id: string;
  code: string;
  source?: string;
}

/** One size/colour of a product, with its own barcode and SKU. */
export interface ProductVariant {
  id: string;
  gtin: string;
  sku: string;
  size?: string;
  colour?: string;
  isPrimary: boolean;
  aliases: SkuAlias[];
}

export interface Product {
  id: string;
  /** The primary variant's GTIN (14 digits). */
  gtin: string;
  sku: string;
  name: string;
  description?: string;
  imageUrl?: string;
  category?: ProductCategory;
  styleCode?: string;
  brand: Brand;
  /** Hidden by a STAKA admin: scans and search don't find it. */
  hidden?: boolean;
  /** Every size/colour, primary first. */
  variants: ProductVariant[];
  sustainabilityInfo?: SustainabilityInfo;
  createdAt: string;
  updatedAt: string;
}

/** A barcode lookup: the product plus the variant that barcode belongs to. */
export interface ProductLookup extends Product {
  matchedVariant?: ProductVariant;
}

/** Body of a 409 when a code belongs to another product. */
export interface CodeConflict {
  message: string;
  /** e.g. `variants.2.sku` */
  field: string;
  code: string;
}

export interface ProductPage {
  items: Product[];
  total: number;
  page: number;
  limit: number;
}

export type OwnershipStatus = "UNVERIFIED" | "PENDING" | "REJECTED" | "BLOCKED" | "VERIFIED";
export type ClaimMethod = "ORDER_MATCH" | "RECEIPT";
export type ClaimStatus = "PENDING" | "APPROVED" | "REJECTED";

/** Who made the latest decision: SYSTEM (order match), BRAND, or ADMIN (STAKA). */
export type ClaimDecider = "SYSTEM" | "BRAND" | "ADMIN";
export type DisputeStatus = "OPEN" | "UPHELD" | "OVERTURNED";

export interface ClaimDispute {
  id: string;
  status: DisputeStatus;
  message: string;
  createdAt: string;
  resolutionNote?: string;
  resolvedAt?: string;
}

export interface Ownership {
  status: OwnershipStatus;
  method?: ClaimMethod;
  verifiedAt?: string;
  pendingSince?: string;
  lastRejectionReason?: string;
  receiptAttemptsUsed: number;
  receiptAttemptsLeft: number;
  /** The brand that checks receipts for this piece. */
  brandName?: string;
  decidedBy?: ClaimDecider;
  dispute?: ClaimDispute;
  /** The brand rejected the latest receipt and STAKA hasn't been asked yet. */
  canDispute: boolean;
}

export interface DigitalCard {
  id: string;
  createdAt: string;
  user: { id: string; name: string };
  product: Product;
  /** The size/colour that was scanned. */
  variant?: ProductVariant;
  ownership: Ownership;
  /** Whether a verified piece shows in the public wardrobe. */
  showInWardrobe: boolean;
  /** Present while the tag is publicly shared. */
  share?: ShareLink;
}

export interface ShareLink {
  slug: string;
  createdAt: string;
}

/** A shared tag as anyone with the link sees it. */
export interface PublicTag {
  slug: string;
  product: Product;
  ownerFirstName: string;
  verifiedAt: string;
  verifiedBy?: ClaimMethod;
  sharedAt: string;
  /** The size/colour the owner has. */
  variant?: ProductVariant;
  /** The brand's website, for a "Shop" link. */
  brandUrl?: string;
}

export interface WardrobeShareStatus {
  /** Present while the wardrobe is shared. */
  share?: ShareLink;
  /** False until at least one piece is verified. */
  canShare: boolean;
  verifiedPieces: number;
  visiblePieces: number;
}

export interface PublicWardrobePiece {
  product: Product;
  variant?: ProductVariant;
  verifiedAt: string;
  verifiedBy?: ClaimMethod;
  /** The piece's own public tag, when the owner shares it too. */
  tagSlug?: string;
  brandUrl?: string;
}

/** A shared wardrobe as anyone with the link sees it. */
export interface PublicWardrobe {
  slug: string;
  ownerFirstName: string;
  sharingSince: string;
  totals: { pieces: number; brands: number; verifiedFigures: number };
  pieces: PublicWardrobePiece[];
}

export interface Claim {
  id: string;
  method: ClaimMethod;
  status: ClaimStatus;
  createdAt: string;
  reviewedAt?: string;
  rejectionReason?: string;
  reviewedByName?: string;
  orderId?: string;
  hasReceipt: boolean;
  receiptMimeType?: string;
  receiptAttempt?: number;
  /** Brands never get the email. */
  user: { id: string; name: string; email?: string };
  product: {
    id: string;
    name: string;
    gtin: string;
    sku: string;
    brandName: string;
    imageUrl?: string;
    size?: string;
    colour?: string;
  };
  brandId?: string;
  decidedBy?: ClaimDecider;
  dispute?: ClaimDispute;
  /** The automatic receipt check (receipt claims only). */
  analysisStatus?: ReceiptAnalysisStatus;
  /** 0-100; higher is more convincing. */
  score?: number;
  /** The same receipt file was used by another shopper. */
  isDuplicate?: boolean;
}

export type ReceiptAnalysisStatus = "PENDING" | "DONE" | "UNREADABLE" | "FAILED";

/** What the automatic check read from a receipt. It advises; people decide. */
export interface ReceiptAnalysis {
  status: ReceiptAnalysisStatus;
  source?: "pdf-text" | "ocr";
  score?: number;
  isDuplicate: boolean;
  /** STAKA admins only: the other claim with the same file. */
  duplicateOfClaimId?: string;
  shopName?: string;
  purchaseDate?: string;
  /** Minor units (paise). */
  totalMinor?: number;
  lines: { text: string; amountMinor: number }[];
  brandMatch?: boolean;
  productMatch?: boolean;
  dateOk?: boolean;
  error?: string;
  text?: string;
  completedAt?: string;
}

export interface ClaimPage {
  items: Claim[];
  total: number;
  page: number;
  limit: number;
}

export interface ClaimDetail extends Claim {
  history: Claim[];
  analysis?: ReceiptAnalysis;
}

/** One product (style) an import creates or updates, with its rows grouped. */
export interface ImportProduct {
  action: "CREATE" | "UPDATE";
  styleCode?: string;
  name: string;
  brandName: string;
  category?: ProductCategory;
  rows: number[];
  variants: number;
  newVariants: number;
}

export interface ImportReport {
  dryRun: boolean;
  totalRows: number;
  /** Products created / updated. */
  created: number;
  updated: number;
  variantsCreated: number;
  variantsUpdated: number;
  failed: number;
  brandsCreated: string[];
  products: ImportProduct[];
  errors: { row: number; gtin?: string; messages: string[] }[];
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface Dispute extends ClaimDispute {
  resolvedByName?: string;
  /** The rejected claim, with the brand's reason. */
  claim: Claim;
}

export interface DisputePage {
  items: Dispute[];
  total: number;
  page: number;
  limit: number;
}

/** A short-lived link to a private file. */
export interface SignedLink {
  url: string;
  expiresAt: string;
}
export interface Impact { cards: number; verified: number; shares: number; views: number; }
export interface ActivityEvent { id: string; type: string; channel: string; cardId: string | null; createdAt: string; }
export interface EventCount { type?: string; channel?: string; _count: { _all: number }; }
export interface TopProduct { productId: string; name: string; events: number; }
export interface NotificationItem { id: string; kind: string; title: string; body: string; readAt: string | null; createdAt: string; }
export interface NotificationSettings { email: boolean; push: boolean; brandClaims: boolean; }
export interface PointsEntry { id: string; amount: number; remaining: number; ruleKey: string | null; reason: string | null; expiresAt: string | null; reversedAt: string | null; createdAt: string; }
export interface PointsHistory { balance: number; entries: PointsEntry[]; }
export interface RewardRule { key: string; points: number; dailyCap: number; enabled: boolean; }

export interface RewardBrand {
  id: string;
  name: string;
  logoUrl?: string;
  websiteUrl?: string;
}

export type RewardStatus = "DRAFT" | "ACTIVE" | "PAUSED" | "ARCHIVED";

/** Something a shopper can exchange points for. */
export interface Reward {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  terms?: string;
  pointsCost: number;
  startsAt?: string;
  endsAt?: string;
  maxPerUser: number;
  brand: RewardBrand;
  inStock: boolean;
}

export interface RewardStock {
  total: number;
  available: number;
  redeemed: number;
  expired: number;
}

/** A reward as its brand team and STAKA admins see it. */
export interface ManagedReward extends Reward {
  status: RewardStatus;
  disabledAt?: string;
  disabledReason?: string;
  stock: RewardStock;
  createdAt: string;
  updatedAt: string;
}

export interface RewardStats {
  stock: RewardStock;
  redemptions: number;
  redemptionsLast30Days: number;
  pointsSpent: number;
  uniqueShoppers: number;
}

export interface CodeUploadReport {
  added: number;
  duplicates: number;
  errors: { row: number; message: string }[];
}

/** A redeemed voucher, with its code. */
export interface Redemption {
  id: string;
  reward: Reward;
  code: string;
  expiresAt?: string;
  pointsSpent: number;
  createdAt: string;
  /** The shopper's balance after this redemption. */
  balance: number;
}

