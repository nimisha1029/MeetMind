
console.log("MeetMind: Background service worker started!");

// Configure the side panel when the extension is installed
chrome.runtime.onInstalled.addListener(() => {
  console.log("MeetMind extension installed!");

  chrome.sidePanel.setPanelBehavior({
    openPanelOnActionClick: true,
  });
});

// Listen for messages from the content script
chrome.runtime.onMessage.addListener((message, sender) => {
  const tabId = sender.tab?.id ?? null;

  // Case 1: Google Meet page detected
  if (message.type === "MEET_DETECTED") {
    console.log("MeetMind: Google Meet page detected by background!");

    chrome.storage.local.set({
      meetStatus: {
        detected: true,
        inMeeting: false,
        url: message.url,
        tabId: tabId,
      },
    });
  }

  // Case 2: Active meeting status updated
  if (message.type === "MEET_STATUS_UPDATE") {
    console.log(
      message.inMeeting
        ? "MeetMind: User joined the meeting!"
        : "MeetMind: User is not currently in a meeting."
    );

    chrome.storage.local.set({
      meetStatus: {
        detected: true,
        inMeeting: message.inMeeting,
        url: message.url,
        tabId: tabId,
      },
    });
  }
});

