import { account } from "./account"
import { cart } from "./cart"
import { checkout } from "./checkout"
import { common } from "./common"
import { home } from "./home"
import { layout } from "./layout"
import { order } from "./order"
import { pages } from "./pages"
import { product } from "./product"
import { store } from "./store"

/**
 * en-US dictionary: the source-of-truth shape every other locale must match.
 * Adding a market = add sibling dictionary files, register them in
 * messages.ts and locales.ts. Components never change.
 */
const enUS = {
  layout,
  home,
  store,
  product,
  cart,
  checkout,
  order,
  account,
  pages,
  common,
}

export default enUS
