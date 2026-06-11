// knowB4 — Background Service Worker
// Handles storage and extension lifecycle

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({ kb4_enabled: true, kb4_scan_count: 0 });
  console.log("knowB4 installed and active.");
});
