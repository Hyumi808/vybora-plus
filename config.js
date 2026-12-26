/* =====================================================================
   VYBORA settings — the only file you normally need to edit.
   After you change it, upload it to your site again.
   Tip: keep the quotes "" and the commas exactly as they are.
   ===================================================================== */
window.VYBORA_CONFIG = {

  // Your public website address (keep the slash at the end).
  // If you move to Cloudflare Pages or your own domain, change this
  // AND the four "og:" lines near the top of index.html.
  siteUrl: "https://hyumi808.github.io/vybora-plus/",

  // ---- VYBORA+ unlock key -------------------------------------------
  // Paste the PUBLIC key from the Unlock Studio (owner-tools folder)
  // between the quotes. Until you do, the app runs in "Setup mode":
  // VYBORA+ is open to everyone as a preview and a banner says so.
  // You can list more than one key, separated by commas.
  unlockPublicKeys: [
    ""
  ],

  // Pass IDs to switch off (for example, a link someone posted publicly).
  // You'll find each pass ID in the Unlock Studio log. Example: ["K7P2QX"]
  revokedPassIds: [],

  // ---- Prices shown on the VYBORA+ screen ----------------------------
  // days: 0 means lifetime. checkoutUrl: paste a payment link
  // (for example a PayMongo Payment Link) or leave it empty.
  // Set enabled: false to hide a plan.
  currency: "₱",
  plans: [
    { id: "week",  name: "7-Day Pass",       price: 29,  days: 7,  note: "Try everything for a week", checkoutUrl: "", enabled: true },
    { id: "month", name: "Monthly Pass",     price: 79,  days: 30, note: "Most popular", highlight: true, checkoutUrl: "", enabled: true },
    { id: "life",  name: "Founder Lifetime", price: 299, days: 0,  note: "Launch price · pay once", checkoutUrl: "", enabled: true }
  ],

  // ---- How people pay and reach you ----------------------------------
  paymentInstructions: "Pay with GCash, Maya or card, then send your receipt and the nickname you want on your pass to our Facebook Page. We'll reply with your personal unlock link.",
  messengerUrl: "",     // example: "https://m.me/yourpagename"
  facebookPageUrl: "",  // example: "https://www.facebook.com/yourpagename"
  contactEmail: "",     // shown on the Privacy & Terms page
  replyTime: "within 12 hours",

  // ---- Referral program -----------------------------------------------
  // Paying VYBORA+ members get their own code (it comes inside their unlock link).
  // A friend who buys with that code gets bonus days; the code owner earns a reward.
  // Rewards are tracked only in your private Unlock Studio — never in this site.
  // Before you announce it, ask DTI whether you need a sales promotion permit,
  // then fill in promoPeriod and dtiPermit (they show on the referral terms page).
  referral: {
    enabled: true,
    rewardPerFriend: 10,          // ₱ earned for each friend who pays
    friendBonusDays: 3,           // extra days for the friend (time-limited passes)
    cashoutMinimum: 100,          // ₱ balance needed to cash out to GCash
    payoutTime: "within 3 days",  // how fast you send cash-outs
    promoPeriod: "",              // example: "January 25 to June 30, 2027"
    dtiPermit: ""                 // example: "Per DTI Fair Trade Permit No. FTEB-123456, Series of 2027"
  },

  // Optional: a Meta app ID makes the Facebook and Messenger share buttons
  // use Meta's official share dialogs. Leave empty to use the simple share link.
  facebookAppId: "",

  // ---- Quiz packs -----------------------------------------------------
  packs: {
    barkada: { premium: true }   // change to false to make "Your Barkada Role" free
  },

  // Upcoming packs shown as "Coming soon" (only list ones you will really make).
  // Example: ["Love Vibe — February"]
  comingSoon: []
};
