document.addEventListener("DOMContentLoaded", () => {
  const clipsDiv = document.getElementById("clips-div");
  const clearListBtn = document.getElementById("clear-list-btn");
  const searchInput = document.getElementById("clip-search"); // must exist in popup.html

  let history = [];

  // ✅ clipboard helper (doesn't affect styling)
  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        return true;
      } catch {
        return false;
      }
    }
  }

  // ✅ visual feedback when copy succeeds (no layout changes)
  function showCopySuccess(btn) {
    const originalBg = btn.style.backgroundColor;
    const originalTransform = btn.style.transform;

    btn.style.backgroundColor = "rgba(46, 204, 113, 0.15)";
    btn.style.transform = "scale(0.92)";

    setTimeout(() => {
      btn.style.backgroundColor = originalBg;
      btn.style.transform = originalTransform;
    }, 250);
  }

  // ✅ ensure stable IDs in storage
  function ensureClipIds(list) {
    let changed = false;

    const withIds = (Array.isArray(list) ? list : []).map((item, idx) => {
      if (item && typeof item === "object" && item.id) return item;

      changed = true;
      return {
        ...item,
        id: crypto?.randomUUID?.() || `clip-${Date.now()}-${Math.random()}-${idx}`,
      };
    });

    return { withIds, changed };
  }

  function clearClipsUI() {
    while (clipsDiv.firstChild) clipsDiv.removeChild(clipsDiv.firstChild);
  }

  // ✅ your exact render logic/style, just wrapped as a function
  function renderClips(list) {
    clearClipsUI();

    if (!Array.isArray(list) || list.length === 0) {
      const handlerDiv = document.createElement("div");
      const handlerText = document.createElement("p");
      clipsDiv.appendChild(handlerDiv);
      handlerDiv.appendChild(handlerText);

      handlerText.textContent = "No matching clips.";
      Object.assign(handlerText.style, {
        fontSize: "20px",
        color: "whitesmoke",
      });
      return;
    }

    list.forEach((item, index) => {
      const newSingleClipDiv = document.createElement("div");
      newSingleClipDiv.id = `singleclip-${index}`;
      clipsDiv.prepend(newSingleClipDiv);

      Object.assign(newSingleClipDiv.style, {
        display: "flex",
        flexDirection: "row",
        backgroundColor: "	#2C2C2C",
        border: "0px solid black",
        borderRadius: "10px",
        marginBottom: "10px",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "10px",
      });

      const newClip = document.createElement("p");
      const newCopyBtn = document.createElement("button");
      const newTime = document.createElement("p");

      newClip.id = `clip-${index}`;
      newSingleClipDiv.appendChild(newClip);
      newClip.textContent = item["text"];

      Object.assign(newClip.style, {
        fontSize: "14px",
        color: "whitesmoke",
        border: "0px solid black",
        height: "45px",
        width: "160px",
        marginBottom: "0px",
        marginLeft: "7px",
        marginTop: "4px",
        display: "-webkit-box",
        WebkitLineClamp: "2",
        WebkitBoxOrient: "vertical",
        overflow: "hidden",
      });

      newCopyBtn.id = `cpyBtn-${index}`;
      newSingleClipDiv.appendChild(newCopyBtn);

      // ✅ stable id for correct copy (works even when filtered)
      newCopyBtn.dataset.clipId = item.id;

      const svgNS = "http://www.w3.org/2000/svg";
      const svgIcon = document.createElementNS(svgNS, "svg");
      svgIcon.setAttribute("fill", "#B0B0B0");
      svgIcon.setAttribute("height", "20px");
      svgIcon.setAttribute("width", "20px");
      svgIcon.setAttribute("version", "1.1");
      svgIcon.setAttribute("viewBox", "0 0 460 460");
      svgIcon.setAttribute("stroke", "#B0B0B0");
      svgIcon.setAttribute("stroke-width", "0.0046");
      svgIcon.setAttribute("transform", "rotate(180)");
      Object.assign(svgIcon.style, {
        display: "block",
        margin: "auto",
      });

      const g = document.createElementNS(svgNS, "g");

      const path1 = document.createElementNS(svgNS, "path");
      path1.setAttribute(
        "d",
        "M425.934,0H171.662c-18.122,0-32.864,14.743-32.864,32.864v77.134h30V32.864c0-1.579,1.285-2.864,2.864-2.864h254.272 c1.579,0,2.864,1.285,2.864,2.864v254.272c0,1.58-1.285,2.865-2.864,2.865h-74.729v30h74.729 c18.121,0,32.864-14.743,32.864-32.865V32.864C458.797,14.743,444.055,0,425.934,0z"
      );

      const path2 = document.createElementNS(svgNS, "path");
      path2.setAttribute(
        "d",
        "M288.339,139.998H34.068c-18.122,0-32.865,14.743-32.865,32.865v254.272C1.204,445.257,15.946,460,34.068,460h254.272 c18.122,0,32.865-14.743,32.865-32.864V172.863C321.206,154.741,306.461,139.998,288.339,139.998z M288.341,430H34.068 c-1.58,0-2.865-1.285-2.865-2.864V172.863c0-1.58,1.285-2.865,2.865-2.865h254.272c1.58,0,2.865,1.285,2.865,2.865v254.273h0.001 C291.206,428.715,289.92,430,288.341,430z"
      );

      g.appendChild(path1);
      g.appendChild(path2);
      svgIcon.appendChild(g);

      newCopyBtn.appendChild(svgIcon);

      Object.assign(newCopyBtn.style, {
        display: "flex",
        alignitems: "center",
        justifycontent: "center",
        orderRadius: "100px",
        height: "40px",
        width: "40px",
        backgroundColor: "transparent",
        borderWidth: "0px",
        borderradius: "50%",
        outline: "none",
        cursor: "pointer",
        boxshadow: "none",
        padding: "5px",
      });

      newCopyBtn.addEventListener("mouseenter", () => {
        newCopyBtn.style.backgroundColor = "rgba(25, 118, 210, 0.08)";
      });

      newCopyBtn.addEventListener("mouseleave", () => {
        newCopyBtn.style.backgroundColor = "transparent";
      });

      // ✅ copy correct clip by id + success feedback
      newCopyBtn.addEventListener("click", async () => {
        const clipId = newCopyBtn.dataset.clipId;

        const { clipboardHistory } = await chrome.storage.local.get("clipboardHistory");
        const fullList = Array.isArray(clipboardHistory) ? clipboardHistory : [];

        const found = fullList.find((c) => c && typeof c === "object" && c.id === clipId);
        const textToCopy = found?.text ?? "";

        if (textToCopy) {
          const success = await copyToClipboard(textToCopy);
          if (success) showCopySuccess(newCopyBtn);
        }
      });

      newTime.id = `time-${index}`;
      newSingleClipDiv.appendChild(newTime);

      const time1 = item["time"];
      const date = new Date(time1);
      const time2 = date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });

      newTime.textContent = time2;
      Object.assign(newTime.style, {
        color: "#A0A0A0",
        marginLeft: "7px",
        marginTop: "0px",
        marginBottom: "2px",
        width: "50px",
      });
    });
  }

  // Load history and render once
  chrome.storage.local.get("clipboardHistory", (result) => {
    if (!Array.isArray(result.clipboardHistory) || result.clipboardHistory.length === 0) {
      const handlerDiv = document.createElement("div");
      const handlerText = document.createElement("p");
      clipsDiv.appendChild(handlerDiv);
      handlerDiv.appendChild(handlerText);

      handlerText.textContent = "No clipped text yet";
      Object.assign(handlerText.style, {
        fontSize: "20px",
        color: "whitesmoke",
      });

      history = [];
      return;
    }

    history = result.clipboardHistory || [];

    const ensured = ensureClipIds(history);
    history = ensured.withIds;
    if (ensured.changed) chrome.storage.local.set({ clipboardHistory: history });

    renderClips(history);

    // ✅ SEARCH WIRING (only if input exists)
    if (!searchInput) {
      console.warn('Search input not found. Add <input id="clip-search" ...> to popup.html');
      return;
    }

    searchInput.addEventListener("input", () => {
      const q = searchInput.value.trim().toLowerCase();
      if (!q) {
        renderClips(history);
        return;
      }
      const filtered = history.filter((item) =>
        (item?.text || "").toLowerCase().includes(q)
      );
      renderClips(filtered);
    });
  });

  // Clear all clips
  clearListBtn.onclick = function () {
    chrome.storage.local.remove("clipboardHistory");
    clearClipsUI();
    history = [];
    if (searchInput) searchInput.value = "";
  };
});