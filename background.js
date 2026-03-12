chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.copiedText) {
    // Get current clipboard history
    chrome.storage.local.get({ clipboardHistory: [] }, (result) => {
      const history = result.clipboardHistory;
      history.push({
        text: message.copiedText,
        time: new Date().toISOString()
      });

      // limit history to last 100 clips
      if (history.length > 100) {
        history.shift();
      }

      // Save updated history
      chrome.storage.local.set({ clipboardHistory: history });
    });
  }
});
