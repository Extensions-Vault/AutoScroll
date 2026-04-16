chrome.runtime.onInstalled.addListener(() => {
  if ("Options.config.user" in localStorage) {
    try {
      const o = JSON.parse(localStorage["Options.config.user"]);
      chrome.storage.local.set(o, () => {
        delete localStorage["Options.config.user"];
      });
    } catch (e) {
      delete localStorage["Options.config.user"];
    }
  }

  if ("Options.config.base" in localStorage) {
    delete localStorage["Options.config.base"];
  }
});