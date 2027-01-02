/** PDP copy: actions, price, specs, trust highlights, related, gallery. */
export const product = {
  metaTitle: "{title} | {brand}",
  metaDescription:
    "{title}. Thoughtful pet care from {brand} - clear ingredients, sturdy make, and tracked delivery.",
  // Appended to a product meta description only when the product's own
  // description is shorter than 120 characters. Store-level service fact,
  // never a product claim.
  metaDescriptionSuffix: "Tracked delivery across Europe from {brand}.",
  actions: {
    quantity: "Quantity",
    decreaseQuantity: "Decrease quantity",
    increaseQuantity: "Increase quantity",
    selectVariant: "Select variant",
    selectOptions: "Select Options",
    outOfStock: "Out of stock",
    addToCart: "Add to cart",
    selectOption: "Select {title}",
  },
  price: {
    from: "From",
    original: "Original:",
    save: "Save {percent}%",
  },
  gallery: {
    imageAlt: "{title}",
    viewImage: "View image {index} of {title}",
    imagesLabel: "Product images",
    previousImage: "Previous image",
    nextImage: "Next image",
  },
  tabs: {
    specifications: "Specifications",
    shippingAndReturns: "Shipping and returns",
    material: "Material",
    type: "Type",
    countryOfOrigin: "Country of origin",
    weight: "Weight",
    dimensions: "Dimensions",
    tags: "Tags",
    fastDeliveryTitle: "Tracked delivery",
    fastDeliveryBody:
      "Tracked delivery with a tracking number. See the Shipping page for current times.",
    simpleExchangesTitle: "Simple exchanges",
    simpleExchangesBody: "Not quite right? We will exchange it for a new one.",
    easyReturnsTitle: "Easy returns",
    easyReturnsBody: "Return unopened items and we will refund you.",
  },
  trustHighlights: {
    trackedPackagingTitle: "Tracked delivery",
    trackedPackagingBody:
      "Packed with care. Tracking is sent as soon as the parcel leaves us.",
    clearBillingTitle: "Clear billing",
    clearBillingBody: 'Your statement reads "{billingDescriptor}".',
    vetInformedTitle: "Pet-safe materials",
    vetInformedBody:
      "Materials are chosen with everyday pet health in mind.",
  },
  related: {
    title: "You may also like",
    description: "More from the {collection}.",
    collectionFallback: "collection",
  },
  journal: {
    title: "From the journal",
    description: "Stories that feature this product.",
  },
  onboardingCta: {
    title: "Your demo product was successfully created!",
    description: "You can now continue setting up your store in the admin.",
    button: "Continue setup in admin",
  },
}
