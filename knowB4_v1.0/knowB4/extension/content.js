// knowB4 — Content Script
// Watches every link you hover and shows a safety badge

const KB4_CACHE = {};

// ── Tooltip element ──────────────────────────────────────────────
const tooltip = document.createElement("div");
tooltip.id = "kb4-tooltip";
tooltip.innerHTML = `
  <div id="kb4-inner">
    <div id="kb4-icon">🔍</div>
    <div id="kb4-text">
      <div id="kb4-status">Checking…</div>
      <div id="kb4-url-label"></div>
      <div id="kb4-reason"></div>
    </div>
  </div>
`;
document.body.appendChild(tooltip);

// ── Show / hide helpers ───────────────────────────────────────────
function showTooltip(x, y, result) {
  const statusEl  = document.getElementById("kb4-status");
  const reasonEl  = document.getElementById("kb4-reason");
  const urlEl     = document.getElementById("kb4-url-label");
  const iconEl    = document.getElementById("kb4-icon");

  tooltip.className = ""; // reset
  tooltip.classList.add("kb4-visible", `kb4-${result.level}`);

  iconEl.textContent   = result.icon;
  statusEl.textContent = result.label;
  urlEl.textContent    = result.shortUrl;
  reasonEl.textContent = result.reason;

  // position near cursor, keep inside viewport
  const GAP = 16;
  let left = x + GAP;
  let top  = y + GAP;
  tooltip.style.left = left + "px";
  tooltip.style.top  = top  + "px";
}

function hideTooltip() {
  tooltip.classList.remove("kb4-visible");
}

// ── Core analysis function ────────────────────────────────────────
function analyzeURL(rawUrl) {
  if (KB4_CACHE[rawUrl]) return KB4_CACHE[rawUrl];

  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    const r = { level:"mild", icon:"⚠️", label:"Unreadable Link", reason:"Cannot parse this URL.", shortUrl: rawUrl.slice(0,40) };
    KB4_CACHE[rawUrl] = r; return r;
  }

  const hostname  = url.hostname.toLowerCase();
  const protocol  = url.protocol;
  const fullUrl   = rawUrl.toLowerCase();
  const shortUrl  = hostname.length > 35 ? hostname.slice(0,32)+"…" : hostname;

  let flags   = [];   // reasons to be worried
  let safe    = [];   // reasons to be trusted
  let score   = 0;    // positive = safer, negative = riskier

  // ── 1. Protocol ──────────────────────────────────────────────────
  if (protocol === "https:") {
    score += 2;
    safe.push("HTTPS encrypted");
  } else if (protocol === "http:") {
    score -= 2;
    flags.push("No HTTPS (unencrypted)");
  } else {
    score -= 5;
    flags.push(`Unusual protocol: ${protocol}`);
  }

  // ── 2. Known phishing / malicious patterns ───────────────────────
  const phishingKeywords = [
    "login", "signin", "verify", "account", "update", "confirm",
    "secure", "bank", "paypal", "amazon", "ebay", "netflix",
    "microsoft", "apple", "google", "support", "helpdesk", "wallet",
    "crypto", "bitcoin", "prize", "winner", "free", "lucky",
    "password", "credential", "urgent"
  ];
  const domainParts = hostname.split(".");
  const subAndDomain = domainParts.slice(0, -1).join(".");
  let phishHits = 0;
  for (const kw of phishingKeywords) {
    if (subAndDomain.includes(kw)) phishHits++;
  }
  if (phishHits >= 3) { score -= 8; flags.push("Multiple suspicious keywords in domain"); }
  else if (phishHits >= 1) { score -= 3; flags.push("Suspicious keyword in domain"); }

  // ── 3. IP address instead of domain ──────────────────────────────
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
    score -= 6;
    flags.push("Uses raw IP address instead of a domain name");
  }

  // ── 4. Excessive subdomains ───────────────────────────────────────
  if (domainParts.length > 4) {
    score -= 3;
    flags.push("Unusually deep subdomain structure");
  }

  // ── 5. Very long URL ──────────────────────────────────────────────
  if (rawUrl.length > 200) {
    score -= 2;
    flags.push("Extremely long URL (common in phishing)");
  }

  // ── 6. URL shortener ─────────────────────────────────────────────
  const shorteners = ["bit.ly","tinyurl.com","t.co","goo.gl","ow.ly","short.link","is.gd","buff.ly","rebrand.ly","cutt.ly","rb.gy","shorte.st"];
  if (shorteners.includes(hostname)) {
    score -= 4;
    flags.push("URL shortener hides the real destination");
  }

  // ── 7. Suspicious TLDs ───────────────────────────────────────────
  const suspiciousTLDs = [".xyz",".top",".click",".loan",".work",".party",".gq",".cf",".tk",".ml",".ga",".win",".download",".stream",".bid",".racing"];
  const tldMatch = suspiciousTLDs.find(t => hostname.endsWith(t));
  if (tldMatch) {
    score -= 3;
    flags.push(`Suspicious TLD: ${tldMatch}`);
  }

  // ── 8. Trusted TLDs ──────────────────────────────────────────────
  const trustedTLDs = [".gov",".edu",".mil"];
  if (trustedTLDs.find(t => hostname.endsWith(t))) {
    score += 3;
    safe.push("Government / educational domain");
  }

  // ── 9. Brand impersonation (common typosquatting) ─────────────────
  const brands = {
    "paypa1": "PayPal", "paypa-l": "PayPal", "pay-pal": "PayPal",
    "arnazon": "Amazon", "amazom": "Amazon", "amaz0n": "Amazon",
    "g00gle": "Google", "go0gle": "Google", "googie": "Google",
    "micros0ft": "Microsoft", "micosoft": "Microsoft",
    "faceb00k": "Facebook", "facebok": "Facebook",
    "netf1ix": "Netflix", "netlfix": "Netflix",
    "app1e": "Apple", "appl3": "Apple"
  };
  for (const [fake, real] of Object.entries(brands)) {
    if (hostname.includes(fake)) {
      score -= 10;
      flags.push(`Looks like fake "${real}" site (typosquatting)`);
    }
  }

  // ── 10. @ symbol in URL (obscures real host) ──────────────────────
  if (fullUrl.includes("@")) {
    score -= 5;
    flags.push("@ symbol in URL — designed to confuse you");
  }

  // ── 11. Double dots / path tricks ────────────────────────────────
  if (fullUrl.includes("//") && fullUrl.indexOf("//") !== fullUrl.lastIndexOf("//")) {
    score -= 2;
    flags.push("Double slashes in URL path");
  }

  // ── 12. Query string abuse ────────────────────────────────────────
  const query = url.search.toLowerCase();
  if (query.includes("redirect=") || query.includes("url=") || query.includes("next=")) {
    score -= 2;
    flags.push("Open redirect parameter in URL");
  }

  // ── 13. Mixed-script homograph attack ────────────────────────────
  if (/xn--/.test(hostname)) {
    score -= 4;
    flags.push("Punycode domain — may use lookalike characters");
  }

  // ── Decide verdict ────────────────────────────────────────────────
  let result;
  if (score <= -6 || flags.some(f => f.includes("typosquat") || f.includes("IP address"))) {
    result = {
      level:    "phish",
      icon:     "🚨",
      label:    "Phishing / Dangerous",
      reason:   flags[0] || "Multiple danger signs detected.",
      shortUrl
    };
  } else if (score < 0 || flags.length >= 2) {
    result = {
      level:    "mild",
      icon:     "⚠️",
      label:    "Mildly Risky",
      reason:   flags[0] || "Proceed with caution.",
      shortUrl
    };
  } else {
    result = {
      level:    "safe",
      icon:     "✅",
      label:    "Looks Safe",
      reason:   safe[0] || "No threats detected.",
      shortUrl
    };
  }

  KB4_CACHE[rawUrl] = result;
  return result;
}

// ── Event listeners ───────────────────────────────────────────────
let hoverTimer = null;

document.addEventListener("mouseover", (e) => {
  const anchor = e.target.closest("a");
  if (!anchor || !anchor.href) return;

  const href = anchor.href;
  if (href.startsWith("javascript:") || href.startsWith("mailto:") || href.startsWith("tel:")) return;

  clearTimeout(hoverTimer);
  hoverTimer = setTimeout(() => {
    // Show "Checking…" immediately
    showTooltip(e.clientX + window.scrollX, e.clientY + window.scrollY, {
      level: "loading", icon: "🔍", label: "Checking…", reason: "", shortUrl: ""
    });

    // Small delay to simulate check (runs locally, near instant)
    setTimeout(() => {
      const result = analyzeURL(href);
      showTooltip(e.clientX + window.scrollX, e.clientY + window.scrollY, result);
    }, 300);
  }, 200);
});

document.addEventListener("mousemove", (e) => {
  if (tooltip.classList.contains("kb4-visible")) {
    const GAP = 16;
    tooltip.style.left = (e.clientX + window.scrollX + GAP) + "px";
    tooltip.style.top  = (e.clientY + window.scrollY + GAP) + "px";
  }
});

document.addEventListener("mouseout", (e) => {
  const anchor = e.target.closest("a");
  if (anchor) {
    clearTimeout(hoverTimer);
    hideTooltip();
  }
});
