import type { Category } from "./lots";

export interface FeeMarket {
  slug: string;
  name: string;
  /** Default commission, as a percentage of the sale price. */
  fee: number;
  category: Category;
  h1: string;
  blurb: string;
  feeNote: string;
  tips: string[];
  faqs: { q: string; a: string }[];
}

/**
 * Rates are our presets, not a quote. Every page says so and lets the reader
 * type their own, because marketplace fees move and vary by category and
 * account. Copy avoids exact figures we cannot stand behind.
 */
export const FEES: FeeMarket[] = [
  {
    slug: "ebay",
    name: "eBay",
    fee: 13.25,
    category: "clothing",
    h1: "eBay fee calculator",
    blurb:
      "eBay takes a final value fee off the top of every sale, and the percentage depends on the category. Put your real rate in and see what a flip actually pays.",
    feeNote:
      "13.25% is our general apparel preset. Sneakers, watches and handbags are often charged less, and your rate can differ by category and seller level, so copy the rate from your own seller hub.",
    tips: [
      "Promoted listings add another 2–15% on top of the final value fee. Model it as part of the fee if you always run a campaign.",
      "You pay for the shipping label unless the buyer does. Add that cost, or your profit number is fiction.",
      "A return means the fee is refunded but the label usually is not. Selling things that fit first time is cheaper than selling more.",
    ],
    faqs: [
      {
        q: "Is the eBay fee charged on shipping too?",
        a: "It can be. Where shipping is collected through eBay, the final value fee is generally calculated on the item plus shipping and handling, so a low item price with expensive shipping is not a way around the fee.",
      },
      {
        q: "Why is my real fee different from 13.25%?",
        a: "Category, seller level, store subscription and the item price all move it. Sneakers above a threshold and most watches sit in lower-fee categories. The number that matters is the one on your payout, so edit it here.",
      },
      {
        q: "Does this include sales tax?",
        a: "No. eBay collects and remits marketplace tax on most orders and does not pay it to you, so it never enters your profit. What lands in your account is the number this calculator works from.",
      },
    ],
  },
  {
    slug: "stockx",
    name: "StockX",
    fee: 9,
    category: "sneakers",
    h1: "StockX fee calculator",
    blurb:
      "StockX sets the price for a lot of sneaker resale, and its seller fee is the number that decides whether a flip is worth taking. Check what a sale really nets before you accept a bid.",
    feeNote:
      "9% is our transaction-fee preset. StockX also applies a payment-processing charge and, on some sales, a seller shipping label. Set the fee to match your last payout rather than trusting the preset.",
    tips: [
      "The low ask is not your price. Bids sit below it, and the fee comes off whichever number you accept.",
      "Authentication and shipping are handled for you, which is why the fee is worth paying on high-value pairs and painful on cheap ones.",
      "On a $150 pair, a 9% fee plus shipping can eat the entire margin. Run the break-even before you buy.",
    ],
    faqs: [
      {
        q: "Who pays shipping on StockX?",
        a: "The buyer pays a shipping fee and the seller ships to StockX for authentication. Some sales still leave a label cost with the seller, so check your payout before assuming shipping is free.",
      },
      {
        q: "Does the fee apply to the ask or the sale?",
        a: "The transaction fee is a percentage of the sale price, which is the bid you accept, not the ask you list. Lower asks get more bids; the calculator shows what both look like.",
      },
      {
        q: "What is a good margin on StockX?",
        a: "Most sellers want 20% or better after fees to justify tying up capital and waiting for a sale. Under 10% you are often better off holding or selling locally.",
      },
    ],
  },
  {
    slug: "goat",
    name: "GOAT",
    fee: 9.5,
    category: "sneakers",
    h1: "GOAT fee calculator",
    blurb:
      "GOAT's seller commission is close to StockX's, but the flat per-sale charge changes the maths on cheaper items. Work out the net before you list.",
    feeNote:
      "9.5% is our commission preset. GOAT also takes a flat per-sale amount, which this calculator folds into the percentage only if you edit it — on low-value items the flat charge matters more than the percentage.",
    tips: [
      "Flat fees punish cheap items. A $40 sale with a $5 flat charge behaves like a much higher percentage.",
      "Bundle low-value items or sell them locally instead of paying two sets of fixed costs.",
      "GOAT's authentication is a selling point on grails and a cost on beaters.",
    ],
    faqs: [
      {
        q: "Is GOAT cheaper than StockX?",
        a: "Usually within a point on the percentage, but the flat per-sale charge and shipping treatment differ. Compare the net payout on your actual sale price, not the headline rate.",
      },
      {
        q: "Can I set my own price on GOAT?",
        a: "Yes, you list an ask and buyers can bid. The ask is what the commission is calculated from, so the calculator takes the price you expect to accept.",
      },
      {
        q: "Why does my payout look lower than the calculator?",
        a: "Flat fees, processing and any shipping you cover are not all in the preset. Take your last real payout, work backwards to an effective percentage, and put that in.",
      },
    ],
  },
  {
    slug: "grailed",
    name: "Grailed",
    fee: 9,
    category: "clothing",
    h1: "Grailed fee calculator",
    blurb:
      "Grailed is where archive clothing and hype pieces actually sell, and its commission is simpler than most. Check the net on a high-ticket piece before you accept an offer.",
    feeNote:
      "9% is our commission preset for sold items. Grailed also charges a payment-processing fee, and its rates have changed over time, so confirm the current seller fee in the app.",
    tips: [
      "Offers are normal on Grailed. Price in room to accept 10–15% below ask and still make money.",
      "Photograph flaws properly. A return on a $500 jacket costs more than the fee did.",
      "Grailed buyers pay shipping on most listings, so keep your shipping cost at zero unless you are covering it.",
    ],
    faqs: [
      {
        q: "What does Grailed charge sellers?",
        a: "A commission on the sale plus payment processing. It is in the same range as the other resale platforms, which is why a 20% target margin is a sensible floor.",
      },
      {
        q: "Do I pay a fee if the item does not sell?",
        a: "No. Listing is free; the commission only applies when something sells. That makes Grailed a cheap place to park slower clothing.",
      },
      {
        q: "Should I cross-list to Grailed and eBay?",
        a: "Yes, with the same cost basis. Keep one ledger entry and change the marketplace and fee when it sells, so you never count the same item twice.",
      },
    ],
  },
  {
    slug: "chrono24",
    name: "Chrono24",
    fee: 6.5,
    category: "watches",
    h1: "Chrono24 fee calculator",
    blurb:
      "Chrono24 is the biggest watch marketplace, and its fee looks small next to sneaker platforms until you run it on a five-figure watch. See the real net before you price.",
    feeNote:
      "6.5% is our private-seller preset. Dealer and subscription plans differ, and higher-value listings can be negotiated, so use the rate your account actually pays.",
    tips: [
      "On a $7,000 watch, 6.5% is $455. That is a real number, not a rounding error — price it into your ask.",
      "Insured shipping with signature is not optional on watches. Add the true cost, usually $30–$80.",
      "Box and papers move price more than any fee. A full set is worth waiting for.",
    ],
    faqs: [
      {
        q: "How much does Chrono24 take?",
        a: "A percentage of the sale price that depends on your seller type and plan. Private sellers generally pay less than dealers but get fewer listing tools. Confirm the current rate in your account.",
      },
      {
        q: "Is selling a watch on Chrono24 safe?",
        a: "It is one of the established venues, with escrow-style payment options. The bigger risk is mispricing: a 6.5% fee plus insured shipping can turn a thin margin into a loss.",
      },
      {
        q: "Why target watches instead of sneakers?",
        a: "Higher average sale price, slower but steadier demand, and buyers who care about provenance. The fee percentage is similar; the absolute dollars are much larger, so the maths matters more.",
      },
    ],
  },
  {
    slug: "poshmark",
    name: "Poshmark",
    fee: 20,
    category: "clothing",
    h1: "Poshmark fee calculator",
    blurb:
      "Poshmark's flat 20% is the easiest fee in resale to understand and the easiest to underestimate. Run a $30 item through it and see what is left.",
    feeNote:
      "20% is our preset for sales of $15 and up. Cheaper sales carry a small flat fee instead, which can be a much larger share of the price. Edit the fee to match the sale you are pricing.",
    tips: [
      "A $20 sale at 20% leaves $16 before cost and shipping. Cheap items rarely survive the maths.",
      "Poshmark labels are prepaid and charged to the buyer on most orders, so your shipping cost is often zero.",
      "Bundles are the escape hatch for low-value stock: one label, one fee, several items.",
    ],
    faqs: [
      {
        q: "Is the Poshmark fee 20% of the sale or of my profit?",
        a: "Of the sale price, before your cost. That is why a 20% fee on a $40 item with a $25 cost can wipe out most of the margin.",
      },
      {
        q: "Who pays shipping on Poshmark?",
        a: "Usually the buyer, through a flat prepaid label. If you offer discounted shipping, that comes out of your payout and belongs in this calculator's shipping field.",
      },
      {
        q: "Do Poshmark fees ever change?",
        a: "They have, and the threshold behaviour for cheap sales has too. Treat 20% as a starting point and reconcile against a real payout.",
      },
    ],
  },
  {
    slug: "depop",
    name: "Depop",
    fee: 10,
    category: "clothing",
    h1: "Depop fee calculator",
    blurb:
      "Depop's seller fee is lower than Poshmark's, which makes it the better venue for mid-priced clothing. Check whether the difference survives shipping.",
    feeNote:
      "10% is our preset for the US selling fee. Depop's fees differ by country and have changed more than once, so confirm the rate that applies to your account.",
    tips: [
      "Depop buyers expect offers and bundles. Price with 10% of negotiating room built in.",
      "Boosted listings cost extra; treat a boost as part of the fee when you always use one.",
      "Younger buyers mean faster turnover on trend pieces and dead stock on everything else.",
    ],
    faqs: [
      {
        q: "What does Depop charge to sell?",
        a: "A percentage of the sale price, plus payment processing in some regions. It is generally below Poshmark's 20%, which is why margin maths works on cheaper items here.",
      },
      {
        q: "Does Depop take a fee on shipping?",
        a: "The selling fee applies to the item price. Shipping paid by the buyer is usually passed through, but check the payout if you offer free shipping.",
      },
      {
        q: "Is Depop better than eBay for clothing?",
        a: "For trend-led, photographed-well pieces, often yes: lower fees and an audience that expects secondhand. For broad reach and speed, eBay still wins.",
      },
    ],
  },
  {
    slug: "vinted",
    name: "Vinted",
    fee: 0,
    category: "clothing",
    h1: "Vinted fee calculator",
    blurb:
      "Vinted charges sellers nothing on most sales — the buyer pays a protection fee instead. That changes the maths completely, and it makes cheap items viable again.",
    feeNote:
      "0% is the preset because the seller fee is generally zero. Vinted's buyer protection fee is paid by the buyer on top of your price, so it never comes out of your payout.",
    tips: [
      "Zero seller fee means a $12 item can actually be worth listing, which is not true on Poshmark.",
      "You still pay for packaging and any shipping you cover. Zero fee is not zero cost.",
      "Vinted's audience is value-led. Hype pieces often do better on Grailed or Depop.",
    ],
    faqs: [
      {
        q: "Does Vinted really take no seller fee?",
        a: "On most sales the seller fee is zero and the buyer pays a protection fee. That is the model, but it varies by market and has changed before, so check your payout.",
      },
      {
        q: "Who pays shipping on Vinted?",
        a: "Usually the buyer, through a prepaid label. If you cover it, add it here or your profit is overstated.",
      },
      {
        q: "Why list on Vinted if there is no fee?",
        a: "Cheap clothing that would lose money after a 20% fee can still be worth listing at zero fee. It is also the least painful place to clear dead stock.",
      },
    ],
  },
];

export function feeMarketBySlug(slug: string): FeeMarket | undefined {
  return FEES.find((market) => market.slug === slug);
}
