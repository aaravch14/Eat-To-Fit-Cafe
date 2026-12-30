# Eat To Fit Cafe

React menu and demo checkout. Use Node 22.12+ and run `npm ci`, then `npm run dev`. Run `npm test` and `npm run build` before publishing. On Vercel use the Vite preset and dist output.

Edit src/menu.json to schedule dishes by weekday (0 Sunday through 6 Saturday, India time). All 50 are initially offered daily. Basil filters the available menu locally.

Use sample number 9000000000. No SMS, phone storage, payment or delivery. The QR contains EAT2FIT-WALLET50. The ₹50 scratch credit, ₹100 first-order discount and 2% rewards are browser-local demo data. Before taking real orders, move price checks, coupon eligibility and balances to an authenticated server and confirm payment before issuing credits.

## Checkout
The standalone demo simulates payment. For Razorpay sandbox on Vercel set VITE_GATEWAY=test, RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET (server secrets only for the latter two), enable automatic capture and redeploy. Use only test credentials. Available methods depend on the provider. The API rejects live keys and verifies the signature, captured status, currency and amount. Test gateway checkout excludes browser-only rewards and vouchers. Never treat browser receipts as proof of payment.

Before accepting money, add durable server orders tied to payment IDs, authenticated customer balances, webhook reconciliation and duplicate protection, secure dispatch and address handling. Set a confirmed café pin and phone in src/quote.js. Map distances are radial. The demo discards address text. Friday food prices are halved in India time, before any demo coupon. Delivery costs ₹49 through ₹1,000 after discounts and before credits.

## Menu media
Six original photos plus 44 recipe adaptations and sample images from https://dummyjson.com/recipes?limit=50 (dN.webp corresponds to https://cdn.dummyjson.com/recipe-images/N.webp). Preview MP4s are silent animated photo close-ups. Confirm media rights, final recipes, allergens and dietary labels before commercial use. Keto-style is a recipe category, not verified nutritional analysis. Prices are illustrative.

## Basil and receipts
Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN (Workers AI access) as server-only variables on the Eat-2-Fit Vercel project. Redeploy and test a general question using the deployed URL. Local development with API routes requires vercel dev. The downloadable HTML alone has no backend. The API sends only the general question to Workers AI. Add a gateway rate limit before public rollout because the built-in limit is per server instance.

Orders include downloadable sample receipts. Prices include an illustrative Delhi 5% GST on food after discounts plus delivery, with wallet credit treated as payment. Verify tax treatment and registration before use. No map is required for delivery distance.

## Weekly Elite Gym applications
Default is a disabled preview. Before enabling, confirm the gym arrangement, membership terms, eligibility, privacy notice, retention and deletion process and staffed WhatsApp opt-out handling. Use a dedicated Supabase project and run elite.sql once. Set SUPABASE_URL, SUPABASE_SECRET_KEY (server secret only), and VITE_ELITE_OPEN=true on Vercel Production and redeploy. Enable request rate limits and verify phone ownership before marketing.

Review elite_entries by week_start in the private Supabase dashboard. Evaluate plan clarity and practicality independently of personal details and marketing choices. Assign selected_slot 1, 2 or 3 to selected entries. The database limits entries per phone per Monday–Sunday IST week and prevents duplicate slots. Contact selected entrants manually. The form sends no messages. Respect the latest consent, suppress STOP requests across all weeks and never use entry-only permissions for marketing.
