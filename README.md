# The SourDough Bakery

A customer-facing Next.js storefront with a backend-backed published product catalogue, persistent shopping bag, and guest order-request workflow. Order requests are saved separately from operational orders until staff review availability and accept them.

## Run locally

Install dependencies with the project package manager (`pnpm install`), then start the development server with `pnpm dev`.

The storefront does not use a service worker. On first visit, it removes any existing root-scoped service worker and its Cache Storage entries so an older app cannot serve stale assets.

## Live catalogue and imagery

Set `BAKERY_API_URL` to the backend origin without an `/api` suffix (for example, `http://localhost:5000`). The server-rendered pages fetch `GET /api/storefront/catalog` for published products and `GET /api/storefront/settings` for the public company name, logo, and contact values. Email, phone, and address appear only when their publication switches are enabled in the company profile; absent values remain hidden. Initial server responses are revalidated every 60 seconds. Configure the backend URL in the website server environment, not as a `NEXT_PUBLIC_*` variable.

The shop renders every active, published product family returned by the catalog, with each sale option and price taken from its variants. Categories, flavours, publication dates, and bestseller/new badges are also sourced from the response. Products without an image use the local bakery-themed placeholder across product cards, details, collections, and the bag. Catalog-dependent storefront pages poll the same-origin catalog route every 10 seconds while the tab is visible and refresh when the user returns to it; updates do not navigate away or reset the current filters, sort, or scroll position. Search and category/flavour filters use live product data; the draggable maximum-price filter ranges from UGX 0 to UGX 500,000 in UGX 1,000 steps, and can be reset with the other filters. The homepage retains editorial imagery and copy, but its collection links and product cards are populated from the backend.

## Search engine optimization

The canonical website origin is `https://www.thesourdoughbakers.com`. Next.js metadata provides page titles, descriptions, canonical URLs, and social previews; public product and collection metadata is derived from the published backend catalog. The backend's validated company settings supply business identity and social profile links for local-business structured data. Do not add social URLs or product claims that are not published and verified by the bakery.

`/robots.txt` allows public pages and excludes API routes. `/sitemap.xml` lists evergreen pages and currently published products and collections, refreshing with the catalog. Search-facing copy naturally describes the bakery, sourdough, and gluten-free bakes in Uganda. Keep gluten-free statements limited to offerings and handling practices the bakery can verify; the catalog currently does not expose a product-level gluten-free attribute, so product-specific dietary markup must wait for an explicit backend field.

After deployment, verify `https://www.thesourdoughbakers.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools, then monitor indexing, queries, impressions, clicks, and conversions. Google site verification is configured in the app metadata; confirm ownership in Search Console before relying on its reports. Use the Rich Results Test and Schema.org validator to review structured data after any catalog or backend contract changes.

## Shopping bag and order requests

The bag stores backend variant IDs in browser local storage under `sourdough-bag-v2`. Previous mock-catalog bags are cleared because their product IDs cannot be mapped safely to backend variants. Checkout submits product variant IDs, quantities, customer contact, fulfilment choice, and requested schedule through the same-origin `/api/storefront/order-requests` proxy. Prices and the delivery fee are resolved by the server; a delivery estimate is shown after successful submission.

The server saves the request before sending an acknowledgement email. The acknowledgement confirms receipt only: it is not acceptance, no payment is taken, and stock is not reserved. Staff review requests in the ERP Orders workspace; accepted requests are converted into normal pending preorder orders. The bag is cleared only after the backend confirms persistence. Failed submissions leave it intact and retries reuse an idempotency key.

For abuse control, configure `STOREFRONT_PROXY_SIGNING_SECRET` identically on the website and backend (at least 32 random bytes). Set `STOREFRONT_TRUSTED_CLIENT_IP_HEADER` to the exact single-IP header overwritten by the deployed website ingress; the proxy rejects missing, malformed, or comma-separated values and signs the selected address for the backend limiter. Do not select a header that clients can pass through unchanged. No deployment manifest in this repository identifies the ingress provider, so confirm its header contract before setting this value; requests fail closed with 503 until configured.

## Website communications and newsletter

The contact and custom-order forms submit to the bakery server and are stored in the shared communications inbox. Custom orders remain enquiries: they are not confirmed sales or orders until staff review availability, pricing, and timing and use the bakery order workflow. A submitted message receives a reference and an acknowledgement email when Resend is configured.

Newsletter signup uses explicit consent and double opt-in. The address is added to the marketing audience only after the recipient verifies it. Subscribers can unsubscribe from a confirmation page, and the administration workspace can suspend, unsubscribe, or delete subscriber records. Campaigns are restricted to verified, active subscribers synchronized with the configured Resend segment.

Configure `BAKERY_API_URL` in the website server environment to the bakery server origin and configure the Resend sender, webhook, token secret, and newsletter segment values on the backend. The storefront proxies form requests through same-origin Next.js routes; no Resend API secret is exposed to the browser. Domain DNS/MX records must be configured separately by the operator before inbound email works.

The request workflow does not collect payment or create operational orders until staff acceptance. Configure and verify the backend `STOREFRONT_DELIVERY_FEE` before release; its default is UGX 8,000, matching the former storefront estimate.
