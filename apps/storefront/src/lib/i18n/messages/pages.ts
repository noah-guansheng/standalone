/** Static page copy: about, faq, shipping, returns, privacy policy, prose. */
export const pages = {
  proseLayout: {
    questionsPrompt: "Questions about anything on this page?",
    visitFaq: "Visit our FAQ",
    orWord: "or",
    contactSupport: "contact {brand} support.",
  },
  about: {
    metaTitle: "About | {brand}",
    metaDescription:
      "{brand} is an intimate wellness store built on body-safe products, honest guidance, and complete privacy.",
    heading: "Intimacy deserves better",
    intro:
      "{brand} began with a simple observation: intimate wellness products were sold in places that made people feel awkward, rushed, or ashamed. We decided to build the store we wanted to shop in ourselves.",
    paragraph1:
      "Today we curate a small, considered range of intimate wellness essentials: quiet, well-made, and designed for real life. We test for material safety and durability before anything earns a place in the collection, and we write honest guides so you can choose with confidence.",
    paragraph2:
      "Sexual wellness is part of overall wellbeing. Our promise is to treat it that way, in every product we stock, every answer we give, and every parcel we send.",
    imageAlt: "Warm, minimal still life with soft textiles and natural light",
    values: [
      {
        title: "Body-safe, always",
        copy: "Every product is made from non-porous, phthalate-free materials. If a material is not body-safe, it is not in our catalog.",
      },
      {
        title: "Judgment-free guidance",
        copy: "Whether you are buying your first product or your twentieth, our guides and support treat every question with respect.",
      },
      {
        title: "Privacy by default",
        copy: "Discreet packaging, private billing, and careful data handling are not extras. They are the baseline of how we operate.",
      },
    ],
  },
  faq: {
    metaTitle: "FAQ | {brand}",
    metaDescription:
      "Answers to common questions about {brand} packaging privacy, billing, materials, and returns.",
    heading: "Frequently asked questions",
    subheading:
      "The questions we hear most about privacy, materials, and orders. If you cannot find what you need, our support team is happy to help.",
    items: [
      {
        question: "Is my order packaged discreetly?",
        answer:
          "Yes. Every order ships in plain, unmarked packaging with no logos or product names. The sender name and return address on the label are neutral, so nothing outside the box reveals what is inside.",
      },
      {
        question: "What will appear on my bank or card statement?",
        answer:
          "Card charges use a discreet, neutral descriptor that does not mention the products you bought or the nature of the store. The exact statement text can vary by payment method and bank.",
      },
      {
        question: "Are your products body-safe?",
        answer:
          "We only stock products made from body-safe, non-porous materials such as medical-grade silicone, ABS plastic, glass, and stainless steel. Material details are listed on every product page, and we never sell items containing phthalates.",
      },
      {
        question: "How do I clean and care for my products?",
        answer:
          "Most silicone, glass, and metal products can be cleaned with warm water and a mild, fragrance-free soap or a dedicated toy cleaner. Dry fully before storage and keep items in their pouches away from direct sunlight. Product pages include specific care notes where they differ.",
      },
      {
        question: "What is your return policy?",
        answer:
          "You can return unopened, sealed items within 30 days of delivery. For hygiene reasons we cannot accept returns of intimate products that have been opened or used. Faulty items are replaced or refunded in full, including shipping.",
      },
      {
        question: "Which countries do you ship to?",
        answer:
          "We currently ship to the United States, Canada, and most of the European Union. UK shipping is paused. Availability is confirmed at checkout, and more regions are added over time.",
      },
      {
        question: "How do you protect my personal data?",
        answer:
          "We collect only what is needed to fulfill your order, we never sell personal information, and age-verification data stays on your device. Our privacy policy explains collection, retention, and your rights in detail.",
      },
      {
        question: "Are the products quiet?",
        answer:
          "We prioritize designs with quiet motors. Where available, product pages list noise ratings so you can choose the level of discretion that suits you.",
      },
    ],
  },
  shipping: {
    metaTitle: "Shipping | {brand}",
    metaDescription:
      "{brand} shipping destinations, delivery times, and our discreet packaging guarantee.",
    title: "Shipping",
    lead: "{brand} ships orders quickly and discreetly. Here is where we deliver, how long it takes, and what to expect when your parcel arrives.",
    lastUpdated: "Last updated: September 7, 2026",
    whereWeShipTitle: "Where we ship",
    whereWeShipBody:
      "We currently ship to the United States, Canada, and most countries in the European Union. UK shipping is paused while we confirm VAT handling. If your country is not supported at checkout, contact our support team and we will let you know when it becomes available.",
    deliveryTimesTitle: "Delivery times",
    deliveryTimesBody:
      "Orders are processed within 1-2 business days. Estimated delivery times once dispatched:",
    deliveryTimes: [
      "European Union: 7-15 business days",
      "United States: 7-15 business days",
      "Canada: 7-15 business days",
    ],
    trackingNote:
      "All orders include tracking. We will email you the tracking number as soon as your parcel leaves our warehouse.",
    discreetPackagingTitle: "Discreet packaging, guaranteed",
    discreetPackagingBody:
      "Every parcel ships in plain, unmarked packaging. There are no logos, product names, or references to {brand} on the outside of the box or on the shipping label. The sender appears under a neutral name, and the return address is a generic fulfillment address.",
    costsTitle: "Shipping costs",
    costsBody:
      "Shipping rates are calculated at checkout based on your destination. Orders over a regional threshold qualify for free standard shipping; the threshold is shown at checkout.",
    carrierTitle: "Who delivers your order",
    carrierBody:
      "Orders ship via {carrier}, with tracking from dispatch to doorstep.",
    freeShippingTitle: "Free shipping",
    freeShippingBody:
      "Standard shipping is free on orders over {freeShippingThreshold}. Below that, rates are shown at checkout.",
    taxesTitle: "Taxes and duties",
    taxesBody:
      "EU orders: VAT and any low-value import duty are included in the item price, so you pay nothing extra on delivery. Non-EU orders: any local duties are the recipient's responsibility.",
    lostParcelsTitle: "Lost or stalled parcels",
    lostParcelsBody:
      'If tracking shows no update for 14 days, or shows "delivered" but nothing arrived, contact us within 30 days of dispatch with your order number. We will resolve it with a replacement or full refund.',
    issuesTitle: "Delivery issues",
    issuesBody:
      "If your parcel is delayed, marked delivered but has not arrived, or arrives damaged, contact our support team with your order number and we will make it right with a replacement or refund.",
  },
  returns: {
    metaTitle: "Returns & Refunds | {brand}",
    metaDescription:
      "{brand} return window, hygiene rules, and how refunds are processed.",
    title: "Returns & refunds",
    lead: "We want you to be completely happy with your purchase. Because our products are intimate, some hygiene rules apply.",
    lastUpdated: "Last updated: September 7, 2026",
    windowTitle: "Return window",
    windowBody:
      "You may request a return within 30 days of delivery. Items must be unused, in their original packaging, and with all seals intact.",
    withdrawalTitle: "Your legal right to withdraw (EU & UK)",
    withdrawalBody:
      "If you shop from the European Union or the United Kingdom, you have a statutory right to cancel your order within 14 days of receiving it, for any reason, under the EU Consumer Rights Directive and the UK Consumer Contracts Regulations. To cancel, contact us with your order number before the 14 days expire. We will refund all payments, including standard delivery, within 14 days of receiving the returned items or proof of return.",
    withdrawalException:
      "Exception: for health-protection and hygiene reasons, this right does not apply to intimate products whose hygiene seal has been broken after delivery. The 30-day window above is offered in addition to, and never replaces, your statutory rights.",
    hygieneTitle: "Hygiene restrictions",
    hygieneBody:
      "For your safety, we cannot accept returns of intimate products that have been opened, used, or whose hygiene seals are broken. Unopened items in sealed packaging can be returned. Accessories, storage items, and unopened care products are eligible for return under the standard rules above.",
    bundleReturnsTitle: "Sets and bundles",
    bundleReturnsBody:
      "If you bought a set, return the full set unused and in its original packaging. We cannot accept a return of only part of a set.",
    howToTitle: "How to start a return",
    howToSteps: [
      "Contact support with your order number and the item to return.",
      "We will confirm eligibility and send return instructions.",
      "Pack the item securely and ship it to the address we provide. Return shipping costs are covered by the customer unless the item is faulty.",
    ],
    faultyTitle: "Faulty or damaged items",
    faultyBody:
      "If an item arrives damaged or develops a fault within its warranty period, contact us with photos and your order number. We will arrange a replacement or a full refund, including shipping costs, at no charge to you. Faulty items are covered by a {warrantyMonths}-month warranty from delivery against manufacturing defects.",
    statutoryGuarantee:
      "This commercial warranty is in addition to, and never replaces, your statutory two-year guarantee for goods that are not in conformity with the contract.",
    refundsTitle: "Refunds",
    refundsBody:
      "Once your return is received and inspected, we will process your refund to the original payment method within 5-7 business days. Refunds appear under a discreet, neutral billing descriptor similar to your original purchase (exact text can vary by payment method and bank).",
  },
  privacyPolicy: {
    metaTitle: "Privacy Policy | {brand}",
    metaDescription:
      "How {brand} collects, uses, and protects your data, including our discreet packaging and private billing commitments.",
    title: "Privacy policy",
    lead: "Your privacy is the foundation of everything we do at {brand}. This policy explains what we collect, why, and the commitments we make to keep your information private.",
    lastUpdated: "Last updated: August 23, 2026",
    whatWeCollectTitle: "What we collect",
    whatWeCollectBody:
      "To process orders and provide support, we collect the information you give us directly:",
    whatWeCollectItems: [
      "Contact details (name, email address, shipping address)",
      "Order history and product preferences",
      "Your date of birth, used solely to confirm you are 18 or older and stored only as an age-verification cookie on your device",
      "Communications you send to our support team",
    ],
    paymentsNote:
      "Payment card details are handled entirely by our payment providers. {brand} never sees or stores your full card number.",
    howWeUseTitle: "How we use your information",
    howWeUseItems: [
      "To fulfill and deliver your orders",
      "To send order confirmations and shipping updates",
      "To respond to support requests and returns",
      "To send marketing emails, only if you have explicitly opted in; you can unsubscribe at any time",
    ],
    noSaleNote:
      "We do not sell, rent, or trade your personal information to third parties for their marketing purposes.",
    packagingTitle: "Discreet packaging commitment",
    packagingBody:
      "Every {brand} order ships in plain, unmarked packaging with no logos, product names, or hints about the contents. The sender name on the label is neutral, and our return address does not identify the nature of our business.",
    billingTitle: "Private billing commitment",
    billingBodyPrefix:
      "Charges from {brand} are processed with a discreet, neutral billing descriptor that does not reveal what you purchased or the nature of the store. ",
    billingBodySuffix:
      "The exact statement text can vary by payment method and bank.",
    cookiesTitle: "Cookies",
    cookiesBody:
      "We use a small number of cookies: an age-verification cookie (stored for 12 months), a cart session cookie, and strictly necessary cookies that keep the store functioning. We also ask for your consent before setting any analytics or marketing cookies, in line with GDPR.",
    retentionTitle: "Data retention and security",
    retentionBody:
      "We keep your information only as long as needed to fulfill orders, comply with legal obligations, and resolve disputes. All data is transmitted over encrypted connections and stored with access limited to staff who need it to serve you.",
    rightsTitle: "Your rights",
    rightsBody:
      "Depending on where you live, you may have the right to access, correct, export, or delete your personal information. To make a request, contact our support team and we will respond within 30 days. Deleting your account removes your profile and marketing preferences; some order records are retained where the law requires.",
    controllerTitle: "Data controller",
    controllerBody:
      "The data controller is {legalEntityName}, {legalEntityAddress}. For privacy requests, email {supportEmail}.",
    changesTitle: "Changes to this policy",
    changesBody:
      "If we make material changes to this policy, we will update the date at the top of this page and notify customers by email where required.",
  },
  contact: {
    metaTitle: "Contact | {brand}",
    metaDescription:
      "Contact {brand} about orders, shipping, returns, and product questions. Chat or send a message.",
    heading: "How can we help?",
    subheading:
      "Use the form for order-specific questions. For packing, billing, shipping, and returns, you can also open the chat in the corner of this page.",
    hoursTitle: "Hours",
    hoursBody:
      "We reply to every message within 1 business day.",
    emailTitle: "Email",
    privacyNote:
      "Please do not include payment card numbers. We already have your order details when you share an order number.",
    formName: "Name",
    formEmail: "Email",
    formOrderId: "Order number (optional)",
    formMessage: "Message",
    formSubmit: "Send message",
    formSending: "Sending",
    formSuccess: "Thank you. We received your message and will reply by email.",
    formError: "We could not send that message. Please try again in a moment.",
    faqPrompt: "Looking for a quick answer?",
    faqLink: "Read the FAQ",
  },
  termsOfUse: {
    metaTitle: "Terms of Use | {brand}",
    metaDescription: "Terms that apply when you shop or create an account at {brand}.",
    title: "Terms of use",
    lead: "These terms apply when you browse, buy, or create an account on {brand}.",
    lastUpdated: "Last updated: August 26, 2026",
    eligibilityTitle: "Who may use this store",
    eligibilityBody:
      "You must be 18 or older to shop here. By creating an account or placing an order, you confirm that you meet that requirement.",
    ordersTitle: "Orders and pricing",
    ordersBody:
      "An order is an offer to buy. We may decline or cancel an order if an item is unavailable, if we cannot verify payment, or if we believe the order is fraudulent. Prices and availability can change until we confirm the order.",
    shippingTitle: "Shipping and risk",
    shippingBody:
      "Delivery estimates are not guarantees. Risk of loss passes when the carrier collects the parcel. If a parcel is delayed, marked delivered but missing, or damaged, contact us with your order number so we can help.",
    returnsTitle: "Returns",
    returnsBody:
      "Our returns page describes when you can send an item back. Opened intimate products may be limited for hygiene reasons. Faulty items are replaced or refunded as described there.",
    accountsTitle: "Accounts",
    accountsBody:
      "You are responsible for the email and password you use. Tell us if you think someone else has used your account. We may close accounts that abuse the store or these terms.",
    contentTitle: "Site content",
    contentBody:
      "Product copy, photographs, and brand marks belong to {brand} or our suppliers. You may not copy the catalog for commercial use without permission.",
    liabilityTitle: "Limitation of liability",
    liabilityBody:
      "To the extent the law allows, {brand} is not liable for indirect losses. Nothing in these terms limits liability for death or personal injury caused by negligence, or any duty we cannot exclude by law.",
    lawTitle: "Governing law",
    lawBody:
      "These terms are governed by the laws that apply to our selling entity, without affecting any consumer rights you have in your country of residence.",
    entityTitle: "Selling entity",
    entityBody:
      "These terms are offered by {legalEntityName}, {legalEntityAddress}.",
    contactTitle: "Questions",
    contactBody:
      "If you have questions about these terms, use the contact page and we will reply by email.",
  },
  journal: {
    metaTitle: "Journal | {brand}",
    metaDescription:
      "Guides and stories from {brand} on intimate wellness, privacy, and everyday care.",
    heading: "Journal",
    subheading:
      "Quiet guides and product stories, written for people who want honest detail without noise.",
    emptyTitle: "No stories yet",
    emptyDescription:
      "We have not published a journal story yet. New guides will appear here.",
    emptyCta: "Shop products",
    shopHeading: "Shop this story",
    homeCrumb: "Home",
  },
}
