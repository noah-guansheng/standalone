/** Order confirmation, order details, transfer flows, help copy. */
export const order = {
  completed: {
    metaTitle: "Order confirmed",
    metaDescription: "Your purchase was successful.",
    heading: "Thank you. Your order is confirmed.",
    subheading:
      "Order {orderId} is being prepared. As always, it ships in plain packaging with a discreet billing name.",
    continueShopping: "Continue shopping",
    viewOrderDetails: "View order details",
    orderNumber: "Order number",
    paymentStatus: "Payment status",
    orderStatus: "Order status",
    summary: "Summary",
  },
  details: {
    heading: "Order details",
    backToOverview: "Back to overview",
    confirmationSent: "We have sent the order confirmation details to {email}.",
    orderDate: "Order date:",
    orderNumber: "Order number:",
    orderStatus: "Order status:",
    paymentStatus: "Payment status:",
    paidAt: "{amount} paid at {date}",
  },
  summary: {
    heading: "Order Summary",
    subtotal: "Subtotal",
    discount: "Discount",
    shipping: "Shipping",
    taxes: "Taxes",
    total: "Total",
  },
  shippingDetails: {
    heading: "Delivery",
    shippingAddress: "Shipping Address",
    contact: "Contact",
    method: "Method",
  },
  paymentDetails: {
    heading: "Payment",
    paymentMethod: "Payment method",
    paymentDetails: "Payment details",
  },
  help: {
    title: "Need help?",
    contact: "Contact",
    returnsAndExchanges: "Returns & Exchanges",
  },
  onboardingCta: {
    title: "Your test order was successfully created!",
    description: "You can now complete setting up your store in the admin.",
    button: "Complete setup in admin",
  },
  transfer: {
    requestTitle: "Transfer request for order {id}",
    requestDescription:
      "You've received a request to transfer ownership of your order ({id}). If you agree to this request, you can approve the transfer by clicking the button below.",
    requestAcceptNote:
      "If you accept, the new owner will take over all responsibilities and permissions associated with this order.",
    requestDeclineNote:
      "If you do not recognize this request or wish to retain ownership, no further action is required.",
    accept: "Accept transfer",
    decline: "Decline transfer",
    acceptSuccess: "Order transferred!",
    acceptSuccessDescription:
      "Order {id} has been successfully transferred to the new owner.",
    declineSuccess: "Order transfer declined!",
    declineSuccessDescription:
      "Transfer of order {id} has been successfully declined.",
    acceptError: "There was an error accepting the transfer. Please try again.",
    declineError:
      "There was an error declining the transfer. Please try again.",
    errorMessage: "Error message: {error}",
    transferActionsSuccess: "Order transferred successfully!",
    transferActionsDeclined: "Order transfer declined successfully!",
  },
  transferRequestForm: {
    title: "Order transfers",
    description:
      "Can't find the order you are looking for? Connect an order to your account.",
    orderIdPlaceholder: "Order ID",
    requestTransfer: "Request transfer",
    requested: "Transfer for order {id} requested",
    emailSent: "Transfer request email sent to {email}",
    dismissAriaLabel: "Dismiss transfer notification",
  },
}
