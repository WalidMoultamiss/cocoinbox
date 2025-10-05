const API_URL = "http://localhost:3000/api/get-all";
const emailAddress = document.getElementById("emailAddress");
const copyBtn = document.getElementById("copyBtn");
const container = document.getElementById("emailContainer");

copyBtn.addEventListener("click", () => {
  navigator.clipboard.writeText(emailAddress.textContent);
  copyBtn.textContent = "Copied!";
  setTimeout(() => (copyBtn.textContent = "Copy"), 1500);
});

async function fetchEmails() {
  try {
    const res = await fetch(API_URL);
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "Failed to load emails");

    if (data.count === 0) {
      container.innerHTML = "<div class='loading'>No emails yet...</div>";
      return;
    }

    container.innerHTML = "";
    data.messages.forEach((msg, index) => {
      const div = document.createElement("div");
      div.className = "email";
      div.innerHTML = `
        <div class="subject">${msg.subject || "(No subject)"}</div>
        <div class="meta">From: ${msg.from || "Unknown"} • ${new Date(msg.date).toLocaleString()}</div>
        <div class="body" id="body-${index}">${msg.text ? msg.text.replace(/</g, "&lt;") : "(No content)"}</div>
      `;
      div.addEventListener("click", () => {
        const body = document.getElementById(`body-${index}`);
        body.style.display = body.style.display === "block" ? "none" : "block";
      });
      container.appendChild(div);
    });
  } catch (err) {
    console.error(err);
    container.innerHTML = `<div class='loading'>Error: ${err.message}</div>`;
  }
}

// Initial fetch + auto refresh
fetchEmails();
// setInterval(fetchEmails, 5000);
