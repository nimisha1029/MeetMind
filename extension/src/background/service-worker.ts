console.log("MeetMind: Background service worker started!");
chrome.runtime.onInstalled.addListener(() => {
  console.log("MeetMind extension installed!");

  chrome.sidePanel.setPanelBehavior({
    openPanelOnActionClick: true,
  });
});

// Listen for messages from the Google Meet content script
chrome.runtime.onMessage.addListener((message, sender) => {
  if (message.type === "MEET_DETECTED") {
    console.log("MeetMind: Background received Google Meet detection!");

    // Save the detected meeting information
    chrome.storage.local.set({
      meetStatus: {
        detected: true,
        url: message.url,
        tabId: sender.tab?.id ?? null,
      },
    });
  }
});
