const page = document.body.dataset.page;

async function fetchJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || response.statusText);
  }
  return response.json();
}

async function handleLoginPage() {
  const loginButton = document.getElementById("microsoftLogin");
  loginButton?.addEventListener("click", () => {
    window.location.href = "/auth/microsoft";
  });
}

async function handleLauncherPage() {
  const uploadForm = document.getElementById("uploadForm");
  const versionList = document.getElementById("versionList");
  const logoutButton = document.getElementById("logoutButton");

  const ensureAuth = async () => {
    try {
      await fetchJson("/api/profile");
    } catch (_error) {
      window.location.href = "/login.html";
    }
  };

  logoutButton?.addEventListener("click", async () => {
    await fetchJson("/api/logout", { method: "POST" });
    window.location.href = "/login.html";
  });

  const refreshVersions = async () => {
    try {
      const data = await fetchJson("/api/versions");
      if (data.versions.length === 0) {
        versionList.textContent = "No versions uploaded yet.";
        return;
      }
      versionList.innerHTML = "";
      data.versions.forEach((version) => {
        const item = document.createElement("div");
        item.className = "list-item";
        item.innerHTML = `<span>${version}</span><a href="/game.html?version=${encodeURIComponent(version)}">Play</a>`;
        versionList.appendChild(item);
      });
    } catch (error) {
      versionList.textContent = `Unable to load versions: ${error.message}`;
    }
  };

  uploadForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(uploadForm);
    const files = document.getElementById("gameFolder").files;
    if (!files || files.length === 0) {
      alert("Select a folder of game files first.");
      return;
    }
    for (const file of files) {
      formData.append("files", file, file.webkitRelativePath || file.name);
    }
    try {
      const data = await fetchJson("/api/upload", { method: "POST", body: formData });
      alert(`Uploaded ${data.uploaded} files for version ${data.version}`);
      uploadForm.reset();
      await refreshVersions();
    } catch (error) {
      alert(`Upload failed: ${error.message}`);
    }
  });

  await ensureAuth();
  await refreshVersions();
}

if (page === "login") {
  handleLoginPage();
} else if (page === "launcher") {
  handleLauncherPage();
}
