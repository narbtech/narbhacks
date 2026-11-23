# Add-to-cart link formats (researched 2026-11-23)

Note: WebSearch returns summaries of official pages; quotes marked 'search-tool summary' are paraphrases, not verbatim. Verify before shipping.

## Shopify (confirmed; hasLink: yes)
- **single**: https://{shop-domain}/cart/{variant_id}:{quantity} (legacy cart permalink); successor: shop's /buy endpoint, path /buy/{variant_id}:{quantity}, read config.endpoint of dev.ucp.shopping.permalink from https://{shop}/.well-known/ucp (variant GIDs must be encoded)
- **multi**: Comma-separated pairs: /cart/{variant_id}:{quantity},{variant_id}:{quantity} (docs example /cart/70881412:1,70881382:1). /buy: up to 500 items, URL up to 2,048 bytes
- **identifier**: variant id (numeric)
- **identifierSeenIn**: Public product JSON /products/{handle}.js (variants[].id; Ajax Product API reference; capped at 250 variants per the reference); variant URLs /products/{handle}?variant={variant_id} (Liquid variant object docs). /products.json and /.well-known/ucp not confirmed from an official page in my results
- **landsOn**: either
- **cautions**:
  - Cart permalinks are marked legacy by Shopify; successor is /buy
  - Docs say /cart permalinks can be customized to go to Shop Pay, apply a discount code, or go to the cart page instead of checkout; the exact parameter for the cart-page option was NOT shown in results
  - Discount: ?discount={code}; codes containing a comma cannot be passed
  - /buy does not support selling plans, line item properties, cart notes or cart attributes
  - Docs warn never to put payment credentials or access tokens in a link
  - Out-of-stock behavior not confirmed
- **docs**:
  - https://shopify.dev/docs/apps/build/checkout/create-cart-permalinks : "https://{shop}.myshopify.com/cart/#{variant_id}:#{quantity}(,...) (as reported by search tool from the page; cart permalinks described as a legacy feature)"
  - https://help.shopify.com/en/manual/checkout-settings/cart-permalink : "By default, a cart permalink includes one variant. If you want to add more variants and quantities to a cart permalink, then you can create a cart permalink manually instead."
  - https://shopify.dev/docs/agents/carts-and-checkout/permalinks : "/buy/{variant_id}:{quantity}; to build a link, read config.endpoint from the shop's discovery profile (search-tool summary)"
  - https://shopify.dev/changelog/posts/cart-and-checkout-permalinks-now-support-ucp-at-buy : "Cart and checkout permalinks now support UCP at /buy (title; launched with UCP 2026-08-25 per summary)"
  - https://shopify.dev/docs/api/ajax/reference/product : "The JSON of the product can contain a maximum of 250 variants in the variants array."
  - https://shopify.dev/docs/api/liquid/objects/variant : "Variant URLs use the following structure: /products/[product-handle]?variant=[variant-id]"

## BigCommerce (confirmed; hasLink: yes)
- **single**: https://{store-domain}/cart.php?action=add&product_id={product_id}&qty={n} (action=buy goes straight to checkout; sku={sku} also accepted; couponcode={code} only with product_id or sku)
- **multi**: Add to Cart URL: no, one product per request. Newer Checkout URL: /checkout?products={id}:{qty},{id}:{qty}&coupon={code}&action=buy (id may be product ID or SKU) - format given by search summary of developer.bigcommerce.com/docs/storefront/cart-checkout/checkout-url, exact path not seen verbatim
- **identifier**: product id or sku
- **identifierSeenIn**: Not confirmed from official page for a public page; Storefront/Stencil product data exposes product id, but I did not see an official statement
- **landsOn**: either
- **cautions**:
  - add: cart; buy: checkout
  - Products with required options cannot be added by ID alone (community post, not official)
  - Comma-separated multiple IDs only use the first (docs)
  - Community reports of multi-SKU buy links adding only the last item
- **docs**:
  - https://developer.bigcommerce.com/api-docs/storefront/add-to-cart-url : "action accepts add or buy (buy skips the cart and goes to checkout); parameters product_id, sku, qty, couponcode (search-tool summary of the page)"
  - https://developer.bigcommerce.com/docs/storefront/cart-checkout/checkout-url : "Checkout URL: /checkout?products=ID:qty,...&coupon=...&action=buy (search-tool summary)"

## WooCommerce (confirmed; hasLink: yes)
- **single**: https://{store}/?add-to-cart={product_id}&quantity={n} (variable products: variation ID in add-to-cart; path /cart/ or /checkout/ redirects there)
- **multi**: Shareable checkout URL: /checkout-link/?products={id}:{qty},{id}:{qty} (developer docs positional form id-or-sku:quantity:variation-data:cart-item-data). Grouped products: quantity[{sub_id}]={n}
- **identifier**: product id (variation id for variations); checkout-link also accepts sku
- **identifierSeenIn**: Not confirmed from official page for public pages (docs say ID is in admin under Products)
- **landsOn**: either
- **cautions**:
  - checkout-link clears the existing cart before adding items (woocommerce.com summary)
  - Products limited to one per order add a single item
  - Docs ~14 months old
  - Store must run WooCommerce; themes/plugins may alter behavior
- **docs**:
  - https://woocommerce.com/document/quick-guide-to-woocommerce-add-to-cart-urls/ : "https://example.com/?add-to-cart=PRODUCT_ID&quantity=QUANTITY (search-tool paraphrase)"
  - https://woocommerce.com/document/creating-sharable-checkout-urls-in-woocommerce/ : "/checkout-link/?products=ID:QTY, supports multiple products and coupons (search-tool summary)"
  - https://developer.woocommerce.com/docs/best-practices/urls-and-routing/checkout-urls/ : "id-or-sku:quantity:variation-data:cart-item-data (search-tool summary)"

## Adobe Commerce / Magento 2 (not confirmed; hasLink: not confirmed)
- **single**: None
- **multi**: None
- **identifier**: not confirmed (REST/GraphQL use sku + cart id)
- **identifierSeenIn**: not confirmed
- **landsOn**: cart
- **cautions**:
  - No official page showing a checkout/cart/add URL was returned
  - form_key is a CSRF token (Adobe cookie docs), suggesting a plain link will not work
  - Documented adds are API-based: REST POST V1/guest-carts/{cartId}/items, GraphQL addProductsToCart (cart id + sku + quantity)
- **docs**:
  - https://developer.adobe.com/commerce/webapi/graphql/schema/cart/mutations/add-products : "addProductsToCart mutation (cart ID with sku and quantity)"
  - https://experienceleague.adobe.com/en/docs/commerce-admin/start/compliance/privacy/compliance-cookie-law : "The form_key cookie holds a randomly generated value that guards against Cross Site Request Forgery attacks."

## Salesforce Commerce Cloud (B2C / SFRA) (not confirmed; hasLink: no)
- **single**: None
- **multi**: None
- **identifier**: pid (product id)
- **identifierSeenIn**: not confirmed
- **landsOn**: cart
- **cautions**:
  - Cart-AddProduct is documented as POST (pid, quantity, options) returning JSON, not a navigable link
  - CSRF tokens documented for other cart endpoints; AddProduct status unclear
  - No documented GET link found
- **docs**:
  - https://salesforcecommercecloud.github.io/b2c-dev-doc/docs/current/sfrajsdoc/js/server/Cart.html : "Cart-AddProduct: POST; parameters pid, quantity, options (search-tool summary)"

## Miva Merchant (third-party only; hasLink: yes)
- **single**: https://{store}/mm5/merchant.mvc?Screen=BASK&Action=ADPR&Product_Code={code}&Quantity={n} (exact URL pattern from community forum; docs describe Action ADPR adds product and Screen BASK shows cart)
- **multi**: None
- **identifier**: product code
- **identifierSeenIn**: not confirmed
- **landsOn**: cart
- **cautions**:
  - Without Screen=BASK the store refreshes the current page
  - Cross-domain basket-dropping concern raised on forum, unresolved
  - Full URL seen only on community forum
- **docs**:
  - https://docs.miva.com/developer/developer-training/development-foundation/actions/ : "Action ADPR adds the specified product to the cart (search-tool summary)"
  - https://www.miva.com/forums/forum/online-merchants/miva-merchant-9/117910-add-to-basket-code : "form with Product_Code, Quantity, Screen, Action (ADPR) (forum)"

## Shift4Shop (3dcart) (confirmed; hasLink: yes)
- **single**: Copy the per-product 'Buy Button' URL from the product's Advanced tab in admin; format not shown in results
- **multi**: None
- **identifier**: product (catalog) id; legacy template snippets show add_cart.asp?quick=1&item_id=[catalogid]
- **identifierSeenIn**: Buy Button URL is in the store admin, not a public page; not confirmed publicly
- **landsOn**: checkout
- **cautions**:
  - Store must enable 'Allow external Add to cart links' in Store Settings; otherwise shoppers see a cookies error
  - Link adds item and begins purchase process
  - Legacy add_cart.asp format is from template snippets, not a documented link
- **docs**:
  - https://support.3dcart.com/Knowledgebase/Article/View/386/9/how-do-i-add-an-external-buy-nowadd-to-cart-button-for-my-3dcart-store : "This URL can be used to create an "Add to cart" link to the product which will automatically add the item to cart and begin the purchase process for the visitor."

## Volusion (confirmed; hasLink: yes)
- **single**: https://{store-domain}/shoppingcart.asp?ProductCode={code}&Qty.{code}={n} (qty defaults to 1)
- **multi**: Add more product codes separated by & (e.g. ...?ProductCode=ABC&ProductCode=DEF&Qty.ABC=5)
- **identifier**: product code (SKU-like)
- **identifierSeenIn**: Admin only (Inventory > Products > Basic Info); public display not confirmed
- **landsOn**: cart
- **cautions**:
  - Help article suggests wrapping off-site links in HTML to keep bots/search engines from following them
  - Hidden products can still be bought via direct link
  - Help pages dated
- **docs**:
  - https://help.volusion.com/s/creatingadd-to-carturlsforyourstore : "Multiple products can be added to the cart with a single Add-to-Cart URL. Add additional product codes to the end of the URL, separated by the character &."
  - https://helpcenter.volusion.com/en/articles/424743-how-to-link-to-products-from-a-third-party-website : "visiting this link would add five units of product code "ABC" to the shopping cart"

## nopCommerce (not confirmed; hasLink: no)
- **single**: None
- **multi**: None
- **identifier**: product id
- **identifierSeenIn**: not confirmed
- **landsOn**: cart
- **cautions**:
  - Only community forum posts found; /addproducttocart/catalog/{productId}/1/1 is a POST/AJAX action, a GET link does not work
  - Custom GET routes require store code changes
- **docs**:
  - https://www.nopcommerce.com/en/boards/topic/32111/external-link-add-to-cart : "AddProductToCart is a POST method, and you are trying to call it by GET. (forum)"

## Squarespace Commerce (not confirmed; hasLink: no)
- **single**: None
- **multi**: None
- **identifier**: none
- **identifierSeenIn**: n/a
- **landsOn**: checkout
- **cautions**:
  - No documented add-to-cart URL. Documented alternatives: Pay Links (single item, donation or tip, created in the Invoicing panel) and Express checkout (sends shoppers to checkout after they choose on the product page)
- **docs**:
  - https://support.squarespace.com/hc/en-us/articles/40399291492621-Create-and-manage-Pay-Links : "Pay Links are for single-item products, donations, or tips."

## AvantLink (affiliate) (confirmed; hasLink: yes)
- **single**: Affiliate builds a tracking deep link with Custom Link Builder (paste merchant product page URL in Landing Page field), Product Link tool, Easy Link bookmarklet, or Affiliate Link Encoder. Link shape click.php?tt=pl&... (tt = tool type, pl = product link; ctc = custom tracking code) - full parameter list not seen
- **multi**: None
- **identifier**: merchant product page URL; datafeed has SKU and Buy Link
- **identifierSeenIn**: Datafeed: affiliate guide lists SKU, Product Name, Long Description, Department, Image URL, Buy Link, Retail Price. Merchant spec defines Buy Link as the product detail page URL (a product page, not a cart link). ProductSearch API returns a 'Buy URL' that appears to be an AvantLink click-tracking link
- **landsOn**: neither (product page)
- **cautions**:
  - Product page deep link only; no documented add-to-cart behavior
  - Must be approved with each merchant
  - Datafeed Buy Link meaning is page URL; search summary inference that API Buy URL wraps it is unconfirmed
- **docs**:
  - https://support.avantlink.com/hc/en-us/articles/4409008539803-Custom-Link-Builder-Affiliate-User-Guide : "AvantLink's Custom Link Builder gives affiliates the opportunity to build tracking links to any page on a merchant's website in seconds."
  - https://support.avantlink.com/hc/en-us/articles/4404406207501-Datafeed-Manager-Affiliate-User-Guide-Product-Datafeeds : "fields include SKU, Product Name, Long Description, Department, Image URL, Buy Link, and Retail Price (search-tool summary)"
  - https://support.avantlink.com/hc/en-us/articles/360061140991-Anatomy-of-an-Affiliate-Tracking-Link : "tt = tool type; pl = Product Link; ctc = custom tracking code (search-tool summary)"

## Impact (impact.com) (affiliate) (confirmed; hasLink: yes)
- **single**: Partner copies a product-specific tracking link from Discover > Products, or pastes a landing page URL into the 'Create a link' widget; manual deep link appends an encoded landing page URL to the tracking link (summary says via u= parameter). Catalog item Url example: example.pxf.io/c/.../10306?prodsku=APP-0016
- **multi**: None
- **identifier**: catalog item id / prodsku; landing page URL
- **identifierSeenIn**: Catalog Items API: Url field is 'Tracking URL for the product page, unique to your partner account'; partner-facing field list: Product URL is 'Your tracking link to the product's page on the brand's site.'
- **landsOn**: neither (product page)
- **cautions**:
  - Brand must enable deep linking (program-wide and per-ad) and list the domain as deep-linkable
  - Some brands disable deep linking or the link generator
  - Vanity and shortened links cannot be deep-linked directly
  - Widget guide advises confirming exact deep-link format with an impact.com Integration Engineer
  - The u= parameter appears in docs mainly in an Amazon-seller example; generic format only partly confirmed
- **docs**:
  - https://help.impact.com/partner/what-would-you-like-to-learn-about/platform-features/tracking/tracking-links/create-and-manage-links/create-tracking-links : "search-tool summary: product links from Discover > Products; append encoded landing page URL with u= to build manually"
  - https://integrations.impact.com/impact-publisher/reference/the-catalog-item-object : "Tracking URL for the product page, unique to your partner account."
  - https://help.impact.com/partner/what-would-you-like-to-learn-about/platform-features/marketing-content/product-marketplace-and-catalogs/download-product-catalogs-as-a-partner : "Your tracking link to the product's page on the brand's site."
