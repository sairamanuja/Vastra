# Vastra Ecommerce Production Schema

This document describes a production-ready ecommerce data model for Vastra.
It is designed for real catalog operations, secure accounts, carts, checkout,
payments, coupons, inventory reservations, fulfillment, returns, refunds,
reviews, auditing, and background event processing.

The current project may not implement every collection yet. Treat this as the
target schema and implementation reference.

## Design Principles

- Store money as integer minor units, such as paise or cents. Do not use floats.
- Keep order data immutable through snapshots of product, price, address, tax,
  coupon, and payment information.
- Use idempotency keys for checkout, order creation, payment processing, coupon
  usage, and webhook handling.
- Soft-delete catalog and business records that may be referenced by historical
  orders.
- Track inventory at variant and location level.
- Reserve inventory before payment, consume it after order placement, and release
  it after expiry or cancellation.
- Use explicit status enums and validate state transitions.
- Use audit logs for admin-sensitive changes.
- Use an outbox pattern for reliable email, stock-sync, analytics, and workflow
  events.
- Use indexes that match common read and write paths.

## Class Diagram

```mermaid
classDiagram
  class User {
    ObjectId _id
    String name
    String email UNIQUE
    String passwordHash
    String phone
    UserRole role
    Boolean emailVerified
    Int failedLoginCount
    Date lockedUntil
    Boolean isDeleted
    Date deletedAt
    Date createdAt
    Date updatedAt
  }

  class Role {
    ObjectId _id
    String name UNIQUE
    String[] permissions
  }

  class RefreshToken {
    ObjectId _id
    ObjectId userId INDEX
    String tokenHash UNIQUE
    String deviceInfo
    String ipAddress
    Date expiresAt INDEX
    Date revokedAt
    Date createdAt
  }

  class PasswordResetToken {
    ObjectId _id
    ObjectId userId INDEX
    String tokenHash UNIQUE
    Date expiresAt INDEX
    Date usedAt
    Date createdAt
  }

  class EmailVerificationToken {
    ObjectId _id
    ObjectId userId INDEX
    String tokenHash UNIQUE
    Date expiresAt INDEX
    Date usedAt
    Date createdAt
  }

  class SavedAddress {
    ObjectId _id
    ObjectId userId INDEX
    String fullName
    String phone
    String line1
    String line2
    String city
    String state
    String country
    String postalCode
    Boolean isDefault
    Date createdAt
    Date updatedAt
  }

  class AddressSnapshot {
    ObjectId savedAddressId
    String fullName
    String phone
    String line1
    String line2
    String city
    String state
    String country
    String postalCode
  }

  class Category {
    ObjectId _id
    String name
    String slug UNIQUE
    ObjectId parentId INDEX
    ObjectId imageAssetId
    Boolean active
    Boolean isDeleted
    Date deletedAt
    Int sortOrder
    Date createdAt
    Date updatedAt
  }

  class Product {
    ObjectId _id
    String title
    String slug UNIQUE
    String description
    String brand
    ObjectId categoryId INDEX
    ProductStatus status
    String gender
    String[] tags
    Boolean bestseller
    SEO seo
    Boolean isDeleted
    Date deletedAt
    Date createdAt
    Date updatedAt
  }

  class ProductVariant {
    ObjectId _id
    ObjectId productId INDEX
    String sku UNIQUE
    String size
    String color
    Int priceMinor
    Int mrpMinor
    String currency
    String barcode
    VariantStatus status
    Boolean isDeleted
    Date deletedAt
    Date createdAt
    Date updatedAt
  }

  class MediaAsset {
    ObjectId _id
    String url
    String publicId
    String alt
    String type
    Int width
    Int height
    Int sortOrder
    ObjectId ownerId
    String ownerType
    Date createdAt
  }

  class PriceHistory {
    ObjectId _id
    ObjectId variantId INDEX
    Int priceMinor
    Int mrpMinor
    String currency
    Date startsAt INDEX
    Date endsAt
    ObjectId changedBy
  }

  class SEO {
    String title
    String description
  }

  class InventoryLocation {
    ObjectId _id
    String name
    String type
    AddressSnapshot address
    Boolean active
  }

  class InventoryStock {
    ObjectId _id
    ObjectId variantId INDEX
    ObjectId locationId INDEX
    Int available
    Int reserved
    Int damaged
    Int safetyStock
    Date updatedAt
  }

  class InventoryReservation {
    ObjectId _id
    ObjectId variantId INDEX
    ObjectId locationId INDEX
    ObjectId userId INDEX
    ObjectId cartId
    ObjectId orderId
    Int quantity
    ReservationStatus status
    Date expiresAt INDEX
    Date createdAt
    Date releasedAt
  }

  class Wishlist {
    ObjectId _id
    ObjectId userId UNIQUE
    WishlistItem[] items
    Date updatedAt
  }

  class WishlistItem {
    ObjectId productId
    ObjectId variantId
    Date addedAt
  }

  class Cart {
    ObjectId _id
    ObjectId userId
    String guestId
    CartItem[] items
    ObjectId couponId
    String couponCode
    Date expiresAt
    Date updatedAt
  }

  class CartItem {
    ObjectId productId
    ObjectId variantId
    String skuSnapshot
    Int quantity
    Int priceMinorSnapshot
    String currency
  }

  class CheckoutSession {
    ObjectId _id
    String idempotencyKey UNIQUE
    ObjectId userId
    String guestId
    ObjectId cartId INDEX
    CheckoutStatus status
    AddressSnapshot shippingAddress
    AddressSnapshot billingAddress
    ObjectId shippingMethodId
    Pricing pricingSnapshot
    Date expiresAt INDEX
    Date createdAt
  }

  class Order {
    ObjectId _id
    String orderNumber UNIQUE
    String idempotencyKey UNIQUE
    ObjectId userId INDEX
    String guestId
    ObjectId checkoutSessionId INDEX
    OrderItem[] items
    Pricing pricing
    ObjectId couponId
    String couponCodeSnapshot
    AddressSnapshot shippingAddress
    AddressSnapshot billingAddress
    PaymentInfo paymentSnapshot
    OrderStatus status
    OrderTimeline[] timeline
    Date expiresAt
    Date createdAt INDEX
    Date updatedAt
  }

  class OrderItem {
    ObjectId productId
    ObjectId variantId
    String skuSnapshot
    String titleSnapshot
    String imageSnapshot
    String sizeSnapshot
    String colorSnapshot
    Int priceMinor
    String currency
    Int quantity
  }

  class Pricing {
    Int subtotalMinor
    Int discountMinor
    Int couponDiscountMinor
    Int deliveryFeeMinor
    Int taxMinor
    Int totalMinor
    String currency
    TaxLine[] taxLines
    DiscountLine[] discountLines
  }

  class TaxLine {
    String name
    String jurisdiction
    Int rateBps
    Int amountMinor
  }

  class DiscountLine {
    String sourceType
    ObjectId sourceId
    String codeSnapshot
    Int amountMinor
  }

  class Coupon {
    ObjectId _id
    String code UNIQUE
    CouponType type
    Int valueMinor
    Int valuePercentBps
    Int minOrderValueMinor
    Int maxDiscountMinor
    Int usageLimit
    Int usedCount
    Int perUserLimit
    Boolean firstOrderOnly
    ObjectId[] allowedCategoryIds
    ObjectId[] allowedProductIds
    ObjectId[] excludedProductIds
    Date startsAt
    Date expiresAt
    Boolean active
    Boolean isDeleted
    Date deletedAt
  }

  class CouponUsage {
    ObjectId _id
    ObjectId couponId INDEX
    ObjectId orderId INDEX
    ObjectId userId INDEX
    String guestId
    String couponCodeSnapshot
    Int discountMinor
    String currency
    Date createdAt
  }

  class ShippingMethod {
    ObjectId _id
    String name
    String carrier
    String serviceLevel
    Int baseFeeMinor
    String currency
    Int minDays
    Int maxDays
    Boolean active
  }

  class Shipment {
    ObjectId _id
    ObjectId orderId INDEX
    ObjectId shippingMethodId
    String carrier
    String trackingNumber
    String trackingUrl
    ShipmentStatus status
    Date shippedAt
    Date deliveredAt
    Date createdAt
  }

  class Payment {
    ObjectId _id
    ObjectId orderId INDEX
    String provider
    String providerPaymentId UNIQUE
    Int amountMinor
    Int refundedAmountMinor
    String currency
    PaymentStatus status
    Object rawWebhookEvent
    Date createdAt
  }

  class PaymentInfo {
    String provider
    String paymentIntentId
    PaymentStatus status
    Int paidAmountMinor
    String currency
  }

  class Refund {
    ObjectId _id
    ObjectId paymentId INDEX
    ObjectId orderId INDEX
    Int amountMinor
    String currency
    String reason
    RefundStatus status
    String providerRefundId UNIQUE
    Date createdAt
  }

  class ReturnRequest {
    ObjectId _id
    ObjectId orderId INDEX
    ObjectId userId INDEX
    ReturnItem[] items
    ReturnStatus status
    String reason
    Int refundAmountMinor
    String currency
    Date requestedAt
    Date resolvedAt
  }

  class ReturnItem {
    ObjectId productId
    ObjectId variantId
    String skuSnapshot
    Int quantity
    String reason
  }

  class Review {
    ObjectId _id
    ObjectId userId INDEX
    ObjectId productId INDEX
    ObjectId orderId INDEX
    Int rating
    String comment
    ObjectId[] imageAssetIds
    Boolean approved
    Boolean isDeleted
    Date deletedAt
    Date createdAt
    Date updatedAt
  }

  class OrderTimeline {
    OrderStatus status
    String note
    ObjectId actorId
    Date at
  }

  class WebhookEvent {
    ObjectId _id
    String provider
    String eventId
    String eventType
    WebhookStatus status
    Object payload
    Date processedAt
    Date createdAt
  }

  class AuditLog {
    ObjectId _id
    ObjectId actorId
    String actorType
    String action
    String entityType
    ObjectId entityId
    Object before
    Object after
    Date createdAt
  }

  class OutboxEvent {
    ObjectId _id
    String eventType
    Object payload
    OutboxStatus status
    Int attempts
    Date nextAttemptAt
    Date processedAt
    Date createdAt
  }

  User "many" --> "1" Role
  User "1" --> "many" RefreshToken
  User "1" --> "many" PasswordResetToken
  User "1" --> "many" EmailVerificationToken
  User "1" --> "many" SavedAddress
  User "1" --> "1" Wishlist
  User "1" --> "many" Cart
  User "1" --> "many" Order
  User "1" --> "many" Review

  Category "1" --> "many" Product
  Category "1" --> "many" Category : parent-child

  Product "1" --> "many" ProductVariant
  Product "1" --> "many" Review
  Product "1" --> "many" MediaAsset
  Product "1" --> "1" SEO

  ProductVariant "1" --> "many" MediaAsset
  ProductVariant "1" --> "many" PriceHistory
  ProductVariant "1" --> "many" InventoryStock
  ProductVariant "1" --> "many" InventoryReservation

  InventoryLocation "1" --> "many" InventoryStock
  InventoryLocation "1" --> "many" InventoryReservation

  Cart "1" --> "many" CartItem
  Wishlist "1" --> "many" WishlistItem
  Cart "1" --> "0..1" Coupon

  CheckoutSession "1" --> "1" Cart
  CheckoutSession "1" --> "0..1" ShippingMethod

  Order "1" --> "many" OrderItem
  Order "1" --> "1" Pricing
  Order "1" --> "1" PaymentInfo
  Order "1" --> "many" OrderTimeline
  Order "1" --> "many" Shipment
  Order "1" --> "many" ReturnRequest
  Order "1" --> "0..1" Coupon
  Order "1" --> "0..1" CheckoutSession

  Pricing "1" --> "many" TaxLine
  Pricing "1" --> "many" DiscountLine

  Coupon "1" --> "many" CouponUsage
  Order "1" --> "0..1" CouponUsage

  ShippingMethod "1" --> "many" Shipment

  Payment "1" --> "many" Refund
  Order "1" --> "many" Payment
  ReturnRequest "1" --> "many" ReturnItem

  Review "1" --> "many" MediaAsset

  WebhookEvent "1" --> "0..many" Payment : processes
  AuditLog "many" --> "1" User : actor
```

## Collection Details

### User

Stores customer and internal-user identity. The user document should not embed
password reset tokens, refresh tokens, or address history.

Fields:

- `name`: Display name.
- `email`: Unique login identifier. Store normalized lowercase.
- `passwordHash`: Bcrypt, argon2, or another strong one-way hash.
- `phone`: Optional contact phone.
- `role`: Default role identifier. Use `Role` for permission expansion.
- `emailVerified`: True after email verification.
- `failedLoginCount`: Used for lockout/rate limiting.
- `lockedUntil`: Prevents login attempts until this date.
- `isDeleted`, `deletedAt`: Soft-delete fields.
- `createdAt`, `updatedAt`: Timestamps.

Rules:

- Never store raw passwords.
- Do not leak whether an email exists during password reset requests.
- Reset `failedLoginCount` after a successful login.

### Role

Defines RBAC permissions.

Fields:

- `name`: Unique role name, such as `admin`, `support`, or `inventory_manager`.
- `permissions`: Fine-grained permission strings, such as
  `products:create`, `orders:update`, `refunds:approve`.

Rules:

- Do not rely only on `User.role` for admin authorization.
- Check permissions at the route/action level.

### RefreshToken

Stores long-lived session tokens as hashes.

Fields:

- `userId`: Owner.
- `tokenHash`: Unique hash of the refresh token.
- `deviceInfo`: Browser/device label.
- `ipAddress`: Last known request IP.
- `expiresAt`: Token expiry.
- `revokedAt`: Set when manually logged out or rotated.
- `createdAt`: Issue date.

Rules:

- Store token hashes, not raw tokens.
- Rotate refresh tokens when used.
- Revoke all tokens on password change.

### PasswordResetToken

Temporary token for password reset.

Fields:

- `userId`: Owner.
- `tokenHash`: Unique hash.
- `expiresAt`: TTL expiry.
- `usedAt`: Set after successful use.
- `createdAt`: Issue date.

Rules:

- Single-use.
- Expire quickly, usually 15 to 30 minutes.
- Revoke all refresh tokens after reset.

### EmailVerificationToken

Temporary token for verifying email ownership.

Fields:

- `userId`: Owner.
- `tokenHash`: Unique hash.
- `expiresAt`: TTL expiry.
- `usedAt`: Set after verification.
- `createdAt`: Issue date.

### SavedAddress

Customer-managed saved address. This is mutable and should not be used as the
source of truth for historical orders.

Fields:

- `userId`: Owner.
- `fullName`, `phone`, `line1`, `line2`, `city`, `state`, `country`,
  `postalCode`: Address fields.
- `isDefault`: Default address flag.
- `createdAt`, `updatedAt`: Timestamps.

Rules:

- Only one default address per user should be allowed at application level or
  with a partial unique index if needed.

### AddressSnapshot

Embedded immutable address object used by `Order`, `CheckoutSession`,
`InventoryLocation`, and shipping/billing records.

Fields:

- `savedAddressId`: Optional reference to a saved address.
- Address text fields copied at the time of checkout.

Rules:

- Orders must use snapshots. Do not read the current saved address for old
  orders.

### Category

Catalog hierarchy.

Fields:

- `name`: Display name.
- `slug`: Unique URL slug.
- `parentId`: Parent category reference for nested categories.
- `imageAssetId`: Optional category image.
- `active`: Whether category is visible.
- `isDeleted`, `deletedAt`: Soft-delete fields.
- `sortOrder`: Display order.
- `createdAt`, `updatedAt`: Timestamps.

Rules:

- Do not hard-delete categories referenced by products.
- Hide inactive or deleted categories from storefront navigation.

### Product

Product parent record. Variants hold SKU, price, and inventory.

Fields:

- `title`: Product display title.
- `slug`: Unique URL slug.
- `description`: Rich or plain product description.
- `brand`: Brand label.
- `categoryId`: Category reference.
- `status`: Draft, active, or archived.
- `gender`: Men, Women, Kids, Unisex, or other marketplace-specific value.
- `tags`: Search/filter tags.
- `bestseller`: Merchandising flag.
- `seo`: Embedded SEO metadata.
- `isDeleted`, `deletedAt`: Soft-delete fields.
- `createdAt`, `updatedAt`: Timestamps.

Rules:

- Product does not store stock.
- Product does not store current sellable price.
- Product should be visible only if active, not deleted, and at least one active
  variant is sellable.

### ProductVariant

Sellable SKU.

Fields:

- `productId`: Parent product.
- `sku`: Unique SKU.
- `size`: Size option.
- `color`: Color option.
- `priceMinor`: Selling price in minor units.
- `mrpMinor`: MRP/list price in minor units.
- `currency`: ISO currency code, such as `INR` or `USD`.
- `barcode`: Optional barcode.
- `status`: Active, inactive, or discontinued.
- `isDeleted`, `deletedAt`: Soft-delete fields.
- `createdAt`, `updatedAt`: Timestamps.

Rules:

- Store all prices in minor units.
- For high-SKU products, keep variants in their own collection to avoid
  large-product documents and write contention.
- Variant is the unit used by cart, order item, inventory, reservation, review,
  and return flows.

### MediaAsset

Reusable media metadata for products, variants, categories, reviews, and other
entities.

Fields:

- `url`: Public URL.
- `publicId`: Provider ID, such as Cloudinary public ID.
- `alt`: Accessibility text.
- `type`: Image, video, document, etc.
- `width`, `height`: Dimensions.
- `sortOrder`: Display order.
- `ownerId`: Entity ID that owns the asset.
- `ownerType`: Product, ProductVariant, Category, Review, etc.
- `createdAt`: Timestamp.

Rules:

- Keep raw image transformations in the media provider, not in product docs.
- Use `alt` for accessibility and SEO.

### PriceHistory

Tracks price changes over time.

Fields:

- `variantId`: Variant being changed.
- `priceMinor`: Selling price.
- `mrpMinor`: MRP/list price.
- `currency`: Currency.
- `startsAt`: Price effective start.
- `endsAt`: Price effective end.
- `changedBy`: Admin actor ID.

Rules:

- Orders snapshot the price they used.
- `PriceHistory` is for audit, reporting, and price rollback.

### InventoryLocation

Warehouse, store, or fulfillment location.

Fields:

- `name`: Location display name.
- `type`: Warehouse, store, dark_store, vendor, etc.
- `address`: Address snapshot.
- `active`: Whether location is usable.

### InventoryStock

Current stock per variant per location.

Fields:

- `variantId`: Variant reference.
- `locationId`: Inventory location.
- `available`: Available stock.
- `reserved`: Reserved stock.
- `damaged`: Unsellable stock.
- `safetyStock`: Minimum buffer.
- `updatedAt`: Timestamp.

Rules:

- Unique by `(variantId, locationId)`.
- Stock updates must be atomic.
- Available-to-sell is usually `available - reserved - safetyStock`.

### InventoryReservation

Temporary inventory hold.

Fields:

- `variantId`: Reserved variant.
- `locationId`: Reservation location.
- `userId`: Optional customer.
- `cartId`: Cart that caused the hold.
- `orderId`: Order if consumed into an order.
- `quantity`: Reserved units.
- `status`: Active, consumed, released, expired.
- `expiresAt`: TTL cleanup date.
- `createdAt`, `releasedAt`: Timestamps.

Rules:

- Create reservation with an atomic stock update.
- Release expired reservations with TTL plus application reconciliation.
- Consume reservation when order is placed/paid depending on business policy.
- Do not allow reservation quantity to exceed available stock.

### Wishlist

Customer wishlist.

Fields:

- `userId`: Unique owner.
- `items`: Wishlist items.
- `updatedAt`: Timestamp.

### WishlistItem

Fields:

- `productId`: Product reference.
- `variantId`: Optional variant reference.
- `addedAt`: Timestamp.

Rules:

- Prevent duplicate wishlist items per user/product/variant at application
  level.

### Cart

Mutable pre-checkout cart. Supports logged-in and guest users.

Fields:

- `userId`: Optional logged-in owner.
- `guestId`: Optional anonymous session ID.
- `items`: Cart items.
- `couponId`, `couponCode`: Applied coupon candidate.
- `expiresAt`: Guest cart expiry.
- `updatedAt`: Timestamp.

Rules:

- Either `userId` or `guestId` should exist.
- Merge guest cart into user cart on login.
- Cart totals should be recalculated at checkout, not trusted from the client.

### CartItem

Fields:

- `productId`: Product reference.
- `variantId`: Variant reference.
- `skuSnapshot`: SKU copied for display/debug.
- `quantity`: Quantity.
- `priceMinorSnapshot`: Price when added.
- `currency`: Currency.

Rules:

- Final order price must be recalculated and snapshotted during checkout.

### CheckoutSession

Short-lived checkout attempt.

Fields:

- `idempotencyKey`: Unique client-supplied key.
- `userId`, `guestId`: Customer identity.
- `cartId`: Cart being checked out.
- `status`: Open, completed, expired, cancelled.
- `shippingAddress`, `billingAddress`: Snapshots.
- `shippingMethodId`: Selected shipping method.
- `pricingSnapshot`: Calculated pricing at checkout.
- `expiresAt`: TTL expiry.
- `createdAt`: Timestamp.

Rules:

- Use `idempotencyKey` to avoid duplicate checkout attempts.
- Expired checkout sessions should release inventory reservations.
- Client pricing should never be trusted.

### Order

Permanent purchase record.

Fields:

- `orderNumber`: Public unique order number.
- `idempotencyKey`: Unique key preventing duplicate order creation.
- `userId`, `guestId`: Customer identity.
- `checkoutSessionId`: Source checkout session.
- `items`: Order item snapshots.
- `pricing`: Final pricing snapshot.
- `couponId`, `couponCodeSnapshot`: Coupon used at order time.
- `shippingAddress`, `billingAddress`: Address snapshots.
- `paymentSnapshot`: Denormalized payment read snapshot.
- `status`: Order lifecycle status.
- `timeline`: Status history.
- `expiresAt`: Optional expiry for unpaid draft/payment-pending orders.
- `createdAt`, `updatedAt`: Timestamps.

Rules:

- Order creation must require an `idempotencyKey`.
- Do not mutate historical order item prices, names, images, sizes, or colors.
- `paymentSnapshot` is not the payment source of truth.
- Payment collection is authoritative for payment/refund state.

### OrderItem

Fields:

- `productId`, `variantId`: References.
- `skuSnapshot`: SKU at purchase time.
- `titleSnapshot`: Product title at purchase time.
- `imageSnapshot`: Image URL at purchase time.
- `sizeSnapshot`, `colorSnapshot`: Variant attributes at purchase time.
- `priceMinor`: Unit price in minor units.
- `currency`: Currency.
- `quantity`: Purchased units.

### Pricing

Final monetary breakdown.

Fields:

- `subtotalMinor`: Sum before discounts/tax/shipping.
- `discountMinor`: Total discount.
- `couponDiscountMinor`: Coupon portion of discount.
- `deliveryFeeMinor`: Shipping/delivery fee.
- `taxMinor`: Tax total.
- `totalMinor`: Final payable amount.
- `currency`: Currency.
- `taxLines`: Tax breakdown.
- `discountLines`: Discount breakdown.

Rules:

- `totalMinor = subtotalMinor - discountMinor + deliveryFeeMinor + taxMinor`.
- Validate totals server-side.
- Store exact tax and discount lines for audit.

### TaxLine

Fields:

- `name`: Tax name, such as GST, CGST, SGST, VAT.
- `jurisdiction`: Country/state/region.
- `rateBps`: Rate in basis points. Example: 1800 for 18%.
- `amountMinor`: Tax amount.

### DiscountLine

Fields:

- `sourceType`: Coupon, promotion, manual_adjustment, etc.
- `sourceId`: Source object ID.
- `codeSnapshot`: Coupon or promo code.
- `amountMinor`: Discount amount.

### Coupon

Discount rule.

Fields:

- `code`: Unique coupon code.
- `type`: Fixed amount, percentage, free shipping, etc.
- `valueMinor`: Fixed discount amount.
- `valuePercentBps`: Percentage in basis points.
- `minOrderValueMinor`: Minimum subtotal.
- `maxDiscountMinor`: Discount cap.
- `usageLimit`: Global usage limit.
- `usedCount`: Cached count, derived from `CouponUsage`.
- `perUserLimit`: Limit per user.
- `firstOrderOnly`: First order restriction.
- `allowedCategoryIds`, `allowedProductIds`, `excludedProductIds`: Scope rules.
- `startsAt`, `expiresAt`: Validity window.
- `active`: Active flag.
- `isDeleted`, `deletedAt`: Soft-delete fields.

Rules:

- `CouponUsage` is the audit source of truth.
- `usedCount` is a cached value and must be updated idempotently.
- Coupon code and discount amount must be snapshotted on the order.

### CouponUsage

Idempotent coupon application record.

Fields:

- `couponId`: Coupon used.
- `orderId`: Order where coupon was consumed.
- `userId`, `guestId`: Customer identity.
- `couponCodeSnapshot`: Code used at the time.
- `discountMinor`: Discount amount.
- `currency`: Currency.
- `createdAt`: Timestamp.

Rules:

- Unique by `(couponId, orderId)`.
- Use this to prevent double increment of coupon usage during retries.

### ShippingMethod

Available shipping method or service level.

Fields:

- `name`: Display label.
- `carrier`: Carrier name.
- `serviceLevel`: Standard, express, same_day, etc.
- `baseFeeMinor`: Base price.
- `currency`: Currency.
- `minDays`, `maxDays`: Estimated delivery window.
- `active`: Whether selectable.

### Shipment

Fulfillment/tracking record.

Fields:

- `orderId`: Order reference.
- `shippingMethodId`: Selected method.
- `carrier`: Carrier.
- `trackingNumber`: Tracking number.
- `trackingUrl`: Tracking URL.
- `status`: Shipment state.
- `shippedAt`, `deliveredAt`, `createdAt`: Timestamps.

Rules:

- An order can have multiple shipments.
- Shipment should not be the source of payment status.

### Payment

Source of truth for payment state.

Fields:

- `orderId`: Order reference.
- `provider`: Razorpay, COD, etc.
- `providerPaymentId`: Unique provider payment ID.
- `amountMinor`: Captured/authorized amount.
- `refundedAmountMinor`: Total refunded amount.
- `currency`: Currency.
- `status`: Payment status.
- `rawWebhookEvent`: Optional debug payload reference/snapshot.
- `createdAt`: Timestamp.

Rules:

- Payment is authoritative for `refundedAmountMinor`.
- `Order.paymentSnapshot` is derived.
- Provider payment ID must be unique.

### PaymentInfo

Embedded denormalized payment snapshot on order.

Fields:

- `provider`: Payment provider.
- `paymentIntentId`: Provider intent/order ID.
- `status`: Snapshot status.
- `paidAmountMinor`: Snapshot paid amount.
- `currency`: Currency.

Rules:

- Do not use this as the authoritative payment/refund record.

### Refund

Refund transaction.

Fields:

- `paymentId`: Payment reference.
- `orderId`: Order reference.
- `amountMinor`: Refund amount.
- `currency`: Currency.
- `reason`: Reason.
- `status`: Refund state.
- `providerRefundId`: Unique provider refund ID.
- `createdAt`: Timestamp.

Rules:

- Partial refunds are allowed.
- Sum of succeeded refunds must not exceed payment amount.
- Update `Payment.refundedAmountMinor` idempotently.

### ReturnRequest

Customer return flow.

Fields:

- `orderId`: Order reference.
- `userId`: Customer.
- `items`: Return items.
- `status`: Return lifecycle.
- `reason`: General return reason.
- `refundAmountMinor`: Expected refund.
- `currency`: Currency.
- `requestedAt`, `resolvedAt`: Timestamps.

### ReturnItem

Fields:

- `productId`, `variantId`: References.
- `skuSnapshot`: SKU at purchase.
- `quantity`: Return quantity.
- `reason`: Item-level reason.

### Review

Verified customer review.

Fields:

- `userId`: Reviewer.
- `productId`: Reviewed product.
- `orderId`: Order proving purchase.
- `rating`: Integer rating.
- `comment`: Review text.
- `imageAssetIds`: Optional review images.
- `approved`: Moderation flag.
- `isDeleted`, `deletedAt`: Soft-delete fields.
- `createdAt`, `updatedAt`: Timestamps.

Rules:

- Unique by `(userId, productId, orderId)`.
- Only allow reviews for delivered orders if that is the business rule.

### OrderTimeline

Embedded order status history.

Fields:

- `status`: Order status after change.
- `note`: Optional note.
- `actorId`: User/admin/system actor.
- `at`: Timestamp.

Rules:

- Append-only.
- Validate state transitions.

### WebhookEvent

Idempotent webhook processing record.

Fields:

- `provider`: Razorpay, etc.
- `eventId`: Provider event ID.
- `eventType`: Provider event type.
- `status`: Received, processing, processed, failed, ignored.
- `payload`: Raw payload.
- `processedAt`: Processing timestamp.
- `createdAt`: Received timestamp.

Rules:

- Unique by `(provider, eventId)`.
- Always record before processing.
- Retried webhooks must not duplicate payments, refunds, shipments, or order
  status updates.

### AuditLog

Admin and system mutation history.

Fields:

- `actorId`: User/admin actor.
- `actorType`: User, admin, system, webhook.
- `action`: Action string, such as `product.update`.
- `entityType`: Entity type changed.
- `entityId`: Entity ID.
- `before`, `after`: Change snapshots.
- `createdAt`: Timestamp.

Rules:

- Write audit logs for catalog, inventory, coupon, refund, order, and admin user
  mutations.
- Avoid storing sensitive secrets in `before` or `after`.

### OutboxEvent

Reliable async event dispatch.

Fields:

- `eventType`: Event name.
- `payload`: Event data.
- `status`: Pending, processing, sent, failed.
- `attempts`: Number of attempts.
- `nextAttemptAt`: Retry time.
- `processedAt`: Completion time.
- `createdAt`: Timestamp.

Rules:

- Create outbox event in the same transaction as the business change.
- Workers process pending events and retry failed events.
- Use for emails, analytics, stock sync, webhook fanout, and notifications.

## Indexes

```js
// Auth
User:                     { email: 1 }, unique
Role:                     { name: 1 }, unique
RefreshToken:             { tokenHash: 1 }, unique
RefreshToken:             { userId: 1, expiresAt: 1 }
PasswordResetToken:       { tokenHash: 1 }, unique
PasswordResetToken:       { expiresAt: 1 }, expireAfterSeconds: 0
EmailVerificationToken:   { tokenHash: 1 }, unique
EmailVerificationToken:   { expiresAt: 1 }, expireAfterSeconds: 0

// Address
SavedAddress:             { userId: 1, isDefault: 1 }

// Catalog
Category:                 { slug: 1 }, unique
Category:                 { parentId: 1, active: 1, isDeleted: 1 }
Product:                  { slug: 1 }, unique
Product:                  { categoryId: 1, status: 1, isDeleted: 1 }
Product:                  { title: "text", description: "text", brand: "text", tags: "text" }
ProductVariant:           { sku: 1 }, unique
ProductVariant:           { productId: 1, status: 1 }
ProductVariant:           { productId: 1, size: 1, color: 1 }
PriceHistory:             { variantId: 1, startsAt: -1 }

// Media
MediaAsset:               { ownerType: 1, ownerId: 1, sortOrder: 1 }

// Inventory
InventoryStock:           { variantId: 1, locationId: 1 }, unique
InventoryReservation:     { variantId: 1, status: 1, expiresAt: 1 }
InventoryReservation:     { expiresAt: 1 }, expireAfterSeconds: 0
InventoryReservation:     { cartId: 1, variantId: 1, status: 1 }

// Cart / Wishlist / Checkout
Cart:                     { userId: 1 }, sparse
Cart:                     { guestId: 1 }, sparse
Wishlist:                 { userId: 1 }, unique
CheckoutSession:          { idempotencyKey: 1 }, unique
CheckoutSession:          { cartId: 1, status: 1 }
CheckoutSession:          { expiresAt: 1 }, expireAfterSeconds: 0

// Orders
Order:                    { orderNumber: 1 }, unique
Order:                    { idempotencyKey: 1 }, unique
Order:                    { userId: 1, createdAt: -1 }
Order:                    { status: 1, createdAt: -1 }
Order:                    { checkoutSessionId: 1 }

// Coupons
Coupon:                   { code: 1 }, unique
Coupon:                   { active: 1, startsAt: 1, expiresAt: 1 }
CouponUsage:              { couponId: 1, orderId: 1 }, unique
CouponUsage:              { couponId: 1, userId: 1 }

// Payment / Webhooks
Payment:                  { providerPaymentId: 1 }, unique
Payment:                  { orderId: 1, status: 1 }
Refund:                   { providerRefundId: 1 }, unique, sparse
Refund:                   { paymentId: 1 }
WebhookEvent:             { provider: 1, eventId: 1 }, unique
WebhookEvent:             { status: 1, createdAt: 1 }

// Shipping / Returns
ShippingMethod:           { active: 1, serviceLevel: 1 }
Shipment:                 { orderId: 1 }
Shipment:                 { trackingNumber: 1 }, sparse
ReturnRequest:            { orderId: 1, userId: 1 }
ReturnRequest:            { status: 1, requestedAt: -1 }

// Reviews
Review:                   { userId: 1, productId: 1, orderId: 1 }, unique
Review:                   { productId: 1, approved: 1, createdAt: -1 }

// Audit / Outbox
AuditLog:                 { entityType: 1, entityId: 1, createdAt: -1 }
AuditLog:                 { actorId: 1, createdAt: -1 }
OutboxEvent:              { status: 1, nextAttemptAt: 1 }
```

## Enums

### UserRole

```txt
customer
admin
support
inventory_manager
finance
```

### ProductStatus

```txt
draft
active
archived
```

### VariantStatus

```txt
active
inactive
discontinued
```

### ReservationStatus

```txt
active
consumed
released
expired
```

### CheckoutStatus

```txt
open
completed
expired
cancelled
```

### OrderStatus

```txt
draft
placed
payment_pending
paid
confirmed
packed
shipped
delivered
cancelled
returned
partially_returned
refunded
partially_refunded
```

### PaymentStatus

```txt
pending
authorized
paid
failed
refunded
partially_refunded
cancelled
```

### RefundStatus

```txt
requested
processing
succeeded
failed
cancelled
```

### ShipmentStatus

```txt
pending
packed
shipped
in_transit
delivered
failed
returned
```

### ReturnStatus

```txt
requested
approved
rejected
picked_up
received
refunded
cancelled
```

### WebhookStatus

```txt
received
processing
processed
failed
ignored
```

### OutboxStatus

```txt
pending
processing
sent
failed
```

### CouponType

```txt
fixed_amount
percentage
free_shipping
```

## Core Workflows

### Signup

1. Create `User` with normalized email and password hash.
2. Create `EmailVerificationToken`.
3. Create `OutboxEvent` for verification email.
4. Optional: create empty `Wishlist`.
5. Write `AuditLog` if created by admin.

### Login

1. Check user exists, is not deleted, and is not locked.
2. Validate password hash.
3. On failure, increment `failedLoginCount`.
4. On too many failures, set `lockedUntil`.
5. On success, reset failure fields.
6. Issue access token and `RefreshToken`.

### Cart to Checkout

1. Load cart by `userId` or `guestId`.
2. Recalculate item prices from active variants.
3. Validate coupon eligibility.
4. Validate shipping address and shipping method.
5. Create `CheckoutSession` with `idempotencyKey`.
6. Create `InventoryReservation` records using atomic stock reservation.
7. Store `pricingSnapshot`.

### Checkout to Order

1. Require order `idempotencyKey`.
2. Load valid checkout session.
3. Create immutable `Order` with item, address, price, tax, coupon, and shipping
   snapshots.
4. Create `CouponUsage` with unique `(couponId, orderId)`.
5. Move reservations from active to consumed or link them to the order.
6. Create `Payment` or provider payment intent.
7. Create `OutboxEvent` for order placed.

### Payment Webhook

1. Insert `WebhookEvent` with unique `(provider, eventId)`.
2. If duplicate, return success without reprocessing.
3. Verify provider signature.
4. Update `Payment`.
5. Update `Order.paymentSnapshot` as a derived snapshot.
6. Move order status through valid transition.
7. Create `OutboxEvent` for confirmation email and fulfillment.

### Refund

1. Validate order/payment eligibility.
2. Create provider refund request.
3. Record `Refund`.
4. Update `Payment.refundedAmountMinor` idempotently.
5. Update order status to `partially_refunded` or `refunded`.
6. Create `AuditLog`.
7. Create `OutboxEvent` for refund notification.

### Return

1. Create `ReturnRequest` for eligible delivered order items.
2. Review and approve/reject.
3. Track pickup/received state.
4. Trigger refund if approved and received.
5. Optionally restock sellable returned items.

### Inventory Reservation Cleanup

1. TTL removes or marks expired reservations.
2. Cleanup worker finds expired active reservations.
3. Atomically decreases `reserved` and releases quantity.
4. Marks reservation as `expired` or `released`.

## State Transition Rules

### Order

Allowed normal path:

```txt
draft -> placed -> payment_pending -> paid -> confirmed -> packed -> shipped -> delivered
```

Allowed side paths:

```txt
payment_pending -> cancelled
placed -> cancelled
paid -> cancelled
delivered -> returned
delivered -> partially_returned
paid -> refunded
paid -> partially_refunded
```

Disallowed examples:

```txt
delivered -> packed
cancelled -> shipped
refunded -> paid
```

### Payment

```txt
pending -> authorized -> paid
pending -> failed
authorized -> cancelled
paid -> partially_refunded
partially_refunded -> refunded
paid -> refunded
```

### InventoryReservation

```txt
active -> consumed
active -> released
active -> expired
```

## Money Rules

- Use integer minor units only.
- Examples:
  - INR 499.00 -> `49900` paise.
  - USD 19.99 -> `1999` cents.
- Keep a `currency` field on every money-bearing document.
- Do not mix currencies inside one cart, checkout session, order, payment, or
  refund unless multi-currency support is explicitly designed.
- Never trust totals sent by the frontend.
- Recalculate totals server-side at checkout and order creation.

## Idempotency Rules

Use unique keys for these operations:

- `CheckoutSession.idempotencyKey`
- `Order.idempotencyKey`
- `Payment.providerPaymentId`
- `Refund.providerRefundId`
- `WebhookEvent(provider, eventId)`
- `CouponUsage(couponId, orderId)`

All retryable API endpoints should accept an idempotency key from the client.

## Soft Delete Rules

Use soft delete for:

- `User`
- `Category`
- `Product`
- `ProductVariant`
- `Coupon`
- `Review`

Avoid soft delete for:

- `Order`
- `Payment`
- `Refund`
- `CouponUsage`
- `AuditLog`
- `WebhookEvent`

Those records are financial or audit records and should remain append-only.

## Security Notes

- Hash refresh, reset, and verification tokens before storing.
- Encrypt or protect sensitive PII depending on compliance requirements.
- Store minimal webhook payload if full payload contains sensitive data.
- Never place secrets in `AuditLog.before`, `AuditLog.after`, or `OutboxEvent.payload`.
- Rate-limit login, signup, password reset, coupon validation, and checkout.
- Use RBAC permissions for admin operations, not only user roles.

## Implementation Notes For Prisma And PostgreSQL

- Define indexes in `prisma/schema.prisma` and verify generated SQL before production.
- Use Prisma transactions for checkout/order/payment/coupon/inventory operations.
- Use conditional updates and database transactions for atomic inventory updates.
- Use `include` and `select` intentionally to avoid over-fetching.
- Use JSON fields only where flexible snapshots are useful; normalize core business
  entities such as users, products, variants, orders, payments, and inventory.
- Use DTOs/serializers to avoid leaking internal fields like password hashes,
  token hashes, raw webhook payloads, and audit internals.

## Suggested Implementation Order

1. Catalog: `Category`, `Product`, `ProductVariant`, `MediaAsset`.
2. Auth: `User`, `Role`, `RefreshToken`, reset/verification tokens.
3. Cart and wishlist.
4. Inventory: `InventoryLocation`, `InventoryStock`, `InventoryReservation`.
5. Checkout and order snapshots.
6. Payment, webhook idempotency, refund.
7. Shipment, return request.
8. Coupon and coupon usage.
9. Review.
10. Audit log and outbox workers.
