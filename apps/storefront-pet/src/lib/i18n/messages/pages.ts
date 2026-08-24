/** Static page copy: about, faq, shipping, returns, privacy policy, prose. */
export const pages = {
  proseLayout: {
    questionsPrompt: "Questions about anything on this page?",
    visitFaq: "Visit our FAQ",
    contactSupport: "or contact {brand} support.",
  },
  about: {
    metaTitle: "About | {brand}",
    metaDescription:
      "{brand} is a pet care store for dogs and cats, built on clear ingredients, honest guidance, and tracked delivery.",
    heading: "Pets deserve better everyday care",
    intro:
      "{brand} began with a simple observation: feeding and caring for a dog or cat should feel calm, not confusing. We decided to build the store we wanted to shop in ourselves.",
    paragraph1:
      "Today we curate a small range of food, toys, and care supplies. We look for clear ingredient lists, sturdy make, and routines that fit real homes, then write honest guides so you can choose with confidence.",
    paragraph2:
      "Daily pet care is part of a healthy home. Our promise is to treat it that way, in every product we stock, every answer we give, and every parcel we send.",
    imageAlt: "Warm, minimal still life with a ceramic bowl and natural light",
    values: [
      {
        title: "Vet-informed, always",
        copy: "We choose recipes and materials with everyday pet health in mind. If a formula is not clear enough to explain, it is not in our catalog.",
      },
      {
        title: "Clear guidance",
        copy: "Whether you are buying a first bag of food or a replacement brush, our guides and support treat every question with care.",
      },
      {
        title: "Tracked by default",
        copy: "Careful packing, a clear billing name, and tracking on every order are the baseline of how we operate.",
      },
    ],
  },
  faq: {
    metaTitle: "FAQ | {brand}",
    metaDescription:
      "Answers to common questions about {brand} packing, billing, ingredients, and returns.",
    heading: "Frequently asked questions",
    subheading:
      "The questions we hear most about feeding, packing, and orders. If you cannot find what you need, our support team is happy to help.",
    items: [
      {
        question: "How is my order packed?",
        answer:
          "Every order is packed to keep food and supplies in good shape on the way to you. Fragile items sit in a snug inner pack, and the outer carton is a standard shipping box.",
      },
      {
        question: "What will appear on my bank or card statement?",
        answer:
          "Charges appear as {billingDescriptor}. The Rowan name may also appear with that descriptor so the charge is easy to recognize.",
      },
      {
        question: "Are your recipes vet-informed?",
        answer:
          "We stock complete foods and treats with ingredient lists you can read. Feeding notes live on each product page. For a specific health question, talk with your veterinarian.",
      },
      {
        question: "How should I store food and treats?",
        answer:
          "Keep dry food sealed in a cool, dry place. Refrigerate opened wet food and use it within the time printed on the pack. Product pages include extra notes where they differ.",
      },
      {
        question: "What is your return policy?",
        answer:
          "You can return unopened, sealed items within 30 days of delivery. Opened food and litter cannot be returned for hygiene reasons. Faulty items are replaced or refunded in full, including shipping.",
      },
      {
        question: "Which countries do you ship to?",
        answer:
          "We currently ship to the United States, Canada, the United Kingdom, and most of the European Union. Availability is confirmed at checkout, and more regions are added over time.",
      },
      {
        question: "How do you protect my personal data?",
        answer:
          "We collect only what is needed to fulfill your order, and we never sell personal information. Our privacy policy explains collection, retention, and your rights in detail.",
      },
      {
        question: "Do you sell products for both dogs and cats?",
        answer:
          "Yes. Shop Dogs or Cats in the menu, or browse Care for grooming tools that work for both.",
      },
    ],
  },
  shipping: {
    metaTitle: "Shipping | {brand}",
    metaDescription:
      "{brand} shipping destinations, delivery times, and how we pack pet supplies.",
    title: "Shipping",
    lead: "{brand} ships orders quickly with tracking. Here is where we deliver, how long it takes, and what to expect when your parcel arrives.",
    lastUpdated: "Last updated: August 25, 2026",
    whereWeShipTitle: "Where we ship",
    whereWeShipBody:
      "We currently ship to the United States, Canada, the United Kingdom, and most countries in the European Union. If your country is not supported at checkout, contact our support team and we will let you know when it becomes available.",
    deliveryTimesTitle: "Delivery times",
    deliveryTimesBody:
      "Orders are processed within 1-2 business days. Estimated delivery times once dispatched:",
    deliveryTimes: [
      "United States: 3-5 business days",
      "Canada: 4-7 business days",
      "United Kingdom and European Union: 5-9 business days",
    ],
    trackingNote:
      "All orders include tracking. We will email you the tracking number as soon as your parcel leaves our warehouse.",
    discreetPackagingTitle: "How we pack orders",
    discreetPackagingBody:
      "Every parcel is packed to protect food bags, cans, and toys in transit. The outer box is a standard carton. The sender name on the label is {brand}.",
    costsTitle: "Shipping costs",
    costsBody:
      "Shipping rates are calculated at checkout based on your destination. Orders over a regional threshold qualify for free standard shipping; the threshold is shown at checkout.",
    issuesTitle: "Delivery issues",
    issuesBody:
      "If your parcel is delayed, marked delivered but has not arrived, or arrives damaged, contact our support team with your order number and we will make it right with a replacement or refund.",
  },
  returns: {
    metaTitle: "Returns & Refunds | {brand}",
    metaDescription:
      "{brand} return window, opened-food rules, and how refunds are processed.",
    title: "Returns & refunds",
    lead: "We want you to be happy with your purchase. Because we sell food and litter, some hygiene rules apply.",
    lastUpdated: "Last updated: August 25, 2026",
    windowTitle: "Return window",
    windowBody:
      "You may request a return within 30 days of delivery. Items must be unused, in their original packaging, and with all seals intact.",
    hygieneTitle: "Hygiene restrictions",
    hygieneBody:
      "For safety, we cannot accept returns of food, treats, or litter that have been opened. Unopened items in sealed packaging can be returned. Toys, brushes, and unopened care products are eligible for return under the standard rules above.",
    howToTitle: "How to start a return",
    howToSteps: [
      "Contact support with your order number and the item to return.",
      "We will confirm eligibility and send return instructions.",
      "Pack the item securely and ship it to the address we provide. Return shipping costs are covered by the customer unless the item is faulty.",
    ],
    faultyTitle: "Faulty or damaged items",
    faultyBody:
      "If an item arrives damaged or develops a fault within its warranty period, contact us with photos and your order number. We will arrange a replacement or a full refund, including shipping costs, at no charge to you.",
    refundsTitle: "Refunds",
    refundsBody:
      "Once your return is received and inspected, we will process your refund to the original payment method within 5-7 business days. The refund appears on your statement under the same billing descriptor as your original purchase.",
  },
  privacyPolicy: {
    metaTitle: "Privacy Policy | {brand}",
    metaDescription:
      "How {brand} collects, uses, and protects your data, including packing and billing notes.",
    title: "Privacy policy",
    lead: "Your privacy matters at {brand}. This policy explains what we collect, why, and the commitments we make to keep your information safe.",
    lastUpdated: "Last updated: August 25, 2026",
    whatWeCollectTitle: "What we collect",
    whatWeCollectBody:
      "To process orders and provide support, we collect the information you give us directly:",
    whatWeCollectItems: [
      "Contact details (name, email address, shipping address)",
      "Order history and product preferences",
      "Cart and session cookies needed to keep the store working",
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
    packagingTitle: "Packing commitment",
    packagingBody:
      "Every {brand} order is packed to protect food and supplies on the way to you. The sender name on the label is {brand}.",
    billingTitle: "Billing commitment",
    billingBodyPrefix:
      "Charges from {brand} appear on your bank or card statement as ",
    billingBodySuffix:
      ". The brand name may appear with that descriptor so the charge is easy to recognize.",
    cookiesTitle: "Cookies",
    cookiesBody:
      "We use a small number of cookies: a cart session cookie, and strictly necessary cookies that keep the store functioning. We also ask for your consent before setting any analytics or marketing cookies, in line with GDPR.",
    retentionTitle: "Data retention and security",
    retentionBody:
      "We keep your information only as long as needed to fulfill orders, comply with legal obligations, and resolve disputes. All data is transmitted over encrypted connections and stored with access limited to staff who need it to serve you.",
    rightsTitle: "Your rights",
    rightsBody:
      "Depending on where you live, you may have the right to access, correct, export, or delete your personal information. To make a request, contact our support team and we will respond within 30 days. Deleting your account removes your profile and marketing preferences; some order records are retained where the law requires.",
    changesTitle: "Changes to this policy",
    changesBody:
      "If we make material changes to this policy, we will update the date at the top of this page and notify customers by email where required.",
  },
}
