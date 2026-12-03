console.log("MeetMind: Meet detector loaded!");

// Check whether the current page is Google Meet
function detectGoogleMeet() {
  const currentUrl = window.location.href;

  const isGoogleMeet = currentUrl.startsWith(
    "https://meet.google.com/"
  );

  if (isGoogleMeet) {
    console.log("MeetMind: Google Meet page detected!");

    // Send information to the Chrome extension
    chrome.runtime.sendMessage({
      type: "MEET_DETECTED",
      url: currentUrl,
    });
  }
}

// Run detection
detectGoogleMeet();
