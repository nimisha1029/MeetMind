
console.log("MeetMind: Background service worker started!");
chrome.sidePanel.setPanelBehavior({
  openPanelOnActionClick: false,
});

chrome.action.onClicked.addListener((tab) => {
  console.log("MeetMind: Toolbar clicked!", tab.id);

  if (tab.id === undefined) {
    return;
  }

  chrome.tabCapture.getMediaStreamId(
    { targetTabId: tab.id },
    (streamId) => {
      if (chrome.runtime.lastError) {
        console.error(
          "MeetMind capture error:",
          chrome.runtime.lastError.message
        );
        return;
      }

      console.log("MeetMind: Stream ID generated!");

      chrome.storage.local.set({
        captureStreamId: streamId,
        captureTabId: tab.id,
      });

      chrome.sidePanel.open({
  windowId: tab.windowId,
});
    }
  );
});

chrome.runtime.onMessage.addListener((message, sender) => {
  const tabId = sender.tab?.id ?? null;

  if (message.type === "MEET_DETECTED") {
    console.log("MeetMind: Google Meet page detected!");

    chrome.storage.local.set({
      meetStatus: {
        detected: true,
        inMeeting: false,
        url: message.url,
        tabId,
      },
    });
  }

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
        tabId,
      },
    });
  }
});
