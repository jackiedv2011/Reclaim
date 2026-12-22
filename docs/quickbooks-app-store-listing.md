# QuickBooks App Store listing: app card draft and checklist

Written 2026-12-21, after Intuit approved the production keys. **This is for the listing only, which is a separate
application from the production keys and comes later** (about 10 + 30 + 5 business days of review, see §3).
Nothing here has been entered in the portal.

Read against Intuit's pages on 2026-12-21: [Technical requirements](https://developer.intuit.com/app/developer/qbo/docs/go-live/publish-app/technical-requirements),
[Marketing requirements](https://developer.intuit.com/app/developer/qbo/docs/go-live/publish-app/marketing-requirements),
[Security requirements](https://developer.intuit.com/app/developer/qbo/docs/go-live/publish-app/security-requirements).
Intuit's pages change, so check them again before submitting.

## 1. App card draft

Rules this text follows: plain business language, no other company named, "QuickBooks" spelled out in full, nothing
claimed that can't be shown, prices with the currency.

| Field | Draft |
|---|---|
| App name | Reclaim |
| One-line summary | Finds duplicate and wrong payments in your QuickBooks Online records, so you can ask suppliers for the money back. |
| Short description | Reclaim reads your bills and payments in QuickBooks Online and checks them for duplicate payments, overpayments and unclaimed credits. Every finding links to the records behind it. You approve every email before it is sent to a supplier. |
| Long description | Reclaim is an accounts-payable review tool for small businesses and their bookkeepers. Connect QuickBooks Online, and Reclaim reads your vendors, bills, bill payments, vendor credits, deposits and direct payments. It runs a fixed set of checks and lists the payments that look duplicated or wrong, with the records that prove each one. You review a finding, and if it holds up, Reclaim helps you write a request to the supplier. Nothing is sent without your approval, and any supplier can be marked Do Not Contact. Reclaim only reads from QuickBooks. It never creates, changes or deletes anything in your books. You can disconnect at any time from Reclaim or from QuickBooks. |
| Who it is for | Small businesses and bookkeepers who pay suppliers through QuickBooks Online (Essentials, Plus and Advanced). |
| Pricing | Free: US$0 a month; see every check run and the three smallest findings of each upload in full. Growth: US$15 a month. Flat: US$50 a month. Paid plans open with supervised pilots; nothing is charged before then. **[Jagan: confirm this is still true on the day you submit.]** |
| Support | business@reclaim-ap.com, and the Contact support link inside the app |
| Website | https://reclaim-ap.com |
| Terms of service | https://reclaim-ap.com/terms (public, no login) |
| Privacy policy | https://reclaim-ap.com/privacy (public, no login) |
| Required notice | "Intuit and QuickBooks are registered trademarks of Intuit Inc. Used with permission." Show this exactly, on the app card and on any page or video that names QuickBooks. Don't add it before the listing is approved: it says "used with permission". |
| Approved phrase about Intuit | Only "Member of the Intuit Developer Program". Never "Intuit Partner", "preferred" or "exclusive". |

**Words to avoid on the card and in images and video:** QB, QBO, any other accounting product or company by name, and
claims like "the best" or "#1" unless there is evidence. The import screens that name other file sources are fine
inside the app, but screenshots for the card should avoid them.

## 2. Where Reclaim stands against Intuit's list

### Technical review

| Requirement | Status |
|---|---|
| Connect to QuickBooks button visible, hidden once connected, with a Disconnect link in its place | Done. Checked in the app code and tested. |
| Production redirect URI is a valid SaaS domain | `https://reclaim-ap.com/api/integrations/quickbooks/callback`. **Must be added to the Production redirect URIs in the portal.** |
| Works in the latest Chrome, Firefox and Edge | Not tested in Firefox and Edge. **[Anyone: click through connect, import, disconnect in both.]** |
| Uses only approved Intuit and QuickBooks logos and buttons | **[Check the Connect button is Intuit's approved image before listing.]** |
| "Intuit" and "QuickBooks" spelled and capitalised correctly, never QB or QBO | Done. No QB or QBO in the app text. |
| Reads and writes through the QuickBooks Online API only | Reads only. Reclaim never writes. |
| Connection survives a login from another browser | Done. Part of the §5 live test in `intuit-app-assessment.md`. |
| Disconnect revokes the token and lands on a disconnect page | Done. |
| Launch URL goes to the sign-in page (no Intuit sign-in) | `https://reclaim-ap.com/audit` |
| Learn More page describing the app and how it connects | **[To do: the listing needs a public page on the site for this. `/guides/quickbooks-online/` may serve; read it against §1 first.]** |
| Accountant-ready (several companies under one login) | **Not checked.** Only needed if the app is meant for QuickBooks Online Accountant. Check first whether one Reclaim account can hold more than one company. |
| Sign in with Intuit | Not used, so section 3 and 4 of Intuit's list don't apply. |
| Extra review for regulated industries | Reclaim's saved answers are with Intuit; confirm nothing changed. |

### Marketing review

| Requirement | Status |
|---|---|
| Trademark notice on materials naming QuickBooks | **To do at listing time.** The Privacy Policy now says the names are Intuit's registered trademarks. The public site footer and the app card need Intuit's exact wording. Do the footer after PR #18 merges, since both touch the same footer. |
| No references to other companies on the card, images and video | Card text above is clean. Screenshots and the video must show only QuickBooks. |
| Clear pricing with currency | Drafted above. |
| Public terms and privacy links | Done. |
| Support contact correct and working | business@reclaim-ap.com. Test it before submitting. |
| Anything claimed can be shown | Claims above are limited to what the product does. |

## 3. Order and timing

1. Production keys live on the site and a few real companies connected (not started: needs the deploy).
2. Fix the "to do" items above.
3. Portal → List on the app store → fill in the app card → book the first technical call → Submit for review. An adult
   presses Submit and accepts any agreement.
4. Technical review: about 10 business days after the first call.
5. Security review: up to 30 business days from the start of the scan. Critical, high and medium issues must be fixed.
6. Marketing review: about 5 business days after security passes.

Afterwards Intuit re-reviews listed apps every year.
