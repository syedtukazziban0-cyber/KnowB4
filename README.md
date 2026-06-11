# 🛡️ knowB4 — Know Before You Click

**A free browser extension that checks every link you hover over — before you click it.**

Hover over any link on any website and instantly see:

| Badge | Meaning |
|-------|---------|
| ✅ **Safe** | No threats detected — safe to click |
| ⚠️ **Mildly Risky** | Proceed with caution |
| 🚨 **Phishing / Dangerous** | Avoid this link |

---

## 📥 How to Install (Easy — No technical skills needed)

### Step 1 — Download
Click the green **Code** button on this page → **Download ZIP** → Extract the ZIP file

### Step 2 — Run the Installer
Open the extracted folder → double-click **`installer/INSTALL.bat`**  
*(If Windows asks "Are you sure?" — click Yes, it's safe)*

The installer will:
- Copy the extension to `C:\knowB4`
- Open your browser for you

### Step 3 — Add to Browser
Your browser will open the Extensions page automatically. Then:

1. Turn on **Developer mode** (toggle in top-right corner)
2. Click **"Load unpacked"**
3. Browse to `C:\knowB4\extension`
4. Click **"Select Folder"**
5. ✅ Done!

### Step 4 — Test it
Go to any website and hover over a link — you'll see a safety badge pop up!

---

## 🔍 What knowB4 Checks

knowB4 analyzes links using **13 safety checks**:

| Check | What it detects |
|-------|----------------|
| 🔒 HTTPS | Is the connection encrypted? |
| 🌐 Protocol | Unusual protocols (ftp://, data://) |
| 🔤 Suspicious keywords | "login", "verify", "bank" in domain |
| 🔢 IP addresses | Sites using raw IPs instead of domain names |
| 🌿 Subdomain depth | Overly deep subdomain structures |
| 📏 URL length | Extremely long URLs (phishing trick) |
| ✂️ URL shorteners | bit.ly, tinyurl etc. hide the real link |
| 🏷️ Suspicious TLDs | .xyz, .tk, .gq etc. (high-abuse domains) |
| 🏛️ Trusted TLDs | .gov, .edu, .mil get trust bonus |
| 🎭 Brand impersonation | paypa1.com, amaz0n.com, g00gle.com |
| @ symbols | @ in URL hides the real destination |
| ↩️ Open redirects | ?redirect= or ?url= parameters |
| 🔡 Punycode | Lookalike characters in domain (homograph) |

---

## 🌐 Supported Browsers

| Browser | Supported |
|---------|-----------|
| Google Chrome | ✅ Yes |
| Microsoft Edge | ✅ Yes |
| Brave | ✅ Yes |
| Opera | ✅ Yes |
| Firefox | ⚠️ Manual install (see below) |

### Firefox users:
1. Open Firefox → go to `about:debugging`
2. Click **This Firefox** → **Load Temporary Add-on**
3. Select `C:\knowB4\extension\manifest.json`

---

## ❓ Frequently Asked Questions

**Does it send my data anywhere?**  
No. All checks happen 100% on your device. No data ever leaves your computer.

**Does it slow my browser?**  
No. The analysis takes under 1 millisecond per link.

**Does it work on all websites?**  
Yes — it activates on every webpage you visit.

**How do I turn it off temporarily?**  
Click the knowB4 icon in your browser toolbar and toggle it off.

**Will it catch every phishing site?**  
knowB4 uses pattern analysis, not a live database. It catches the most common tricks, but no tool is 100%. Always be cautious with unexpected emails.

---

## 📁 File Structure

```
knowB4/
├── extension/               ← The browser extension
│   ├── manifest.json        ← Extension config
│   ├── content.js           ← Link scanner (runs on every page)
│   ├── background.js        ← Background service
│   ├── tooltip.css          ← Safety badge styling
│   ├── popup.html           ← Toolbar popup
│   └── icons/               ← Extension icons
│       ├── icon16.png
│       ├── icon48.png
│       └── icon128.png
├── installer/
│   └── INSTALL.bat          ← Windows installer
└── README.md                ← This file
```

---

## 🤝 Contributing

Found a bug? Want to add a feature? Pull requests are welcome!

1. Fork this repo
2. Make your changes
3. Submit a Pull Request

---

## 📄 License

MIT License — free to use, modify, and share.

---

*Made with ❤️ for everyone who wants to browse more safely.*
