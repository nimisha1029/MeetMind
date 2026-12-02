chrome.runtime.onInstalled.addListener(() => {
  console.log("MeetMind extension installed!");

  chrome.sidePanel.setPanelBehavior({
    openPanelOnActionClick: true,
  });
});
