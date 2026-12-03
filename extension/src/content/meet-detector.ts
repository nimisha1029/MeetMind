
console.log("MeetMind: Meet detector loaded!");

const currentUrl = window.location.href;

if (currentUrl.startsWith("https://meet.google.com/")) {
  console.log("MeetMind: Google Meet page detected!");

  // Inform the background service worker that Meet is open
  chrome.runtime.sendMessage({
    type: "MEET_DETECTED",
    url: currentUrl,
  });

  let previousMeetingStatus: boolean | null = null;

  // Check whether the user has joined an active call
  function checkMeetingStatus() {
    const buttons = Array.from(
      document.querySelectorAll("button")
    );

    const hasLeaveCallButton = buttons.some((button) => {
      const accessibleLabel =
        button.getAttribute("aria-label") || "";

      const tooltip =
        button.getAttribute("data-tooltip") || "";

      const buttonText =
        button.innerText || "";

      const combinedText =
        `${accessibleLabel} ${tooltip} ${buttonText}`.toLowerCase();

      return /leave call|hang up|end call/.test(combinedText);
    });

    // Send an update only when the status changes
    if (hasLeaveCallButton !== previousMeetingStatus) {
      previousMeetingStatus = hasLeaveCallButton;

      console.log(
        hasLeaveCallButton
          ? "MeetMind: Active meeting detected!"
          : "MeetMind: Waiting to join a meeting."
      );

      chrome.runtime.sendMessage({
        type: "MEET_STATUS_UPDATE",
        inMeeting: hasLeaveCallButton,
        url: window.location.href,
      });
    }
  }

  // Check immediately
  checkMeetingStatus();

  // Monitor changes to the Google Meet interface
  const observer = new MutationObserver(() => {
    checkMeetingStatus();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["aria-label", "data-tooltip"],
  });
}
