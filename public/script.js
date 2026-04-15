// API base URL
const API_BASE = "http://localhost:3000/api/messages";

// DOM elements
const messageForm = document.getElementById("messageForm");
const hashForm = document.getElementById("hashForm");
const loadMessagesBtn = document.getElementById("loadMessagesBtn");
const clearMessagesBtn = document.getElementById("clearMessagesBtn");
const submitResult = document.getElementById("submitResult");
const hashResult = document.getElementById("hashResult");
const messagesList = document.getElementById("messagesList");

// Utility functions
function showResult(element, type, message) {
  element.className = `result ${type}`;
  element.innerHTML = message;
}

function showLoading(element, message = "Loading...") {
  element.innerHTML = `<div class="loading"></div> ${message}`;
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleString();
}

function formatContent(content) {
  if (typeof content === "object") {
    return JSON.stringify(content, null, 2);
  }
  return String(content);
}

// API functions
async function submitMessage(message) {
  try {
    const response = await fetch(API_BASE, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });

    const data = await response.json();
    return { response, data };
  } catch (error) {
    throw new Error("Network error: " + error.message);
  }
}

async function getMessages(page = 1, limit = 10) {
  try {
    const response = await fetch(`${API_BASE}?page=${page}&limit=${limit}`);
    const data = await response.json();
    return { response, data };
  } catch (error) {
    throw new Error("Network error: " + error.message);
  }
}

async function checkHash(hash) {
  try {
    const response = await fetch(`${API_BASE}/${hash}`);
    const data = await response.json();
    return { response, data };
  } catch (error) {
    throw new Error("Network error: " + error.message);
  }
}

async function clearMessages() {
  try {
    const response = await fetch(API_BASE, {
      method: "DELETE",
    });
    const data = await response.json();
    return { response, data };
  } catch (error) {
    throw new Error("Network error: " + error.message);
  }
}

// Event handlers
messageForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(messageForm);
  const message = formData.get("message").trim();

  if (!message) {
    showResult(submitResult, "error", "Please enter a message.");
    return;
  }

  showLoading(submitResult, "Submitting message...");

  try {
    const { response, data } = await submitMessage(message);

    if (response.ok) {
      if (data.status === "accepted") {
        showResult(
          submitResult,
          "success",
          `✅ Message accepted!<br>
                    <strong>Hash:</strong> ${data.data.hash}<br>
                    <strong>Received at:</strong> ${formatDate(data.data.receivedAt)}`,
        );
      } else if (data.status === "duplicate") {
        showResult(
          submitResult,
          "warning",
          `⚠️ Duplicate message detected!<br>
                    <strong>Hash:</strong> ${data.data.hash}<br>
                    <strong>Original received at:</strong> ${formatDate(data.data.originalReceivedAt)}<br>
                    <strong>Duplicate detected at:</strong> ${formatDate(data.data.duplicateDetectedAt)}`,
        );
      }
    } else {
      showResult(submitResult, "error", `❌ Error: ${data.message}`);
    }
  } catch (error) {
    showResult(submitResult, "error", `❌ Error: ${error.message}`);
  }
});

hashForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(hashForm);
  const hash = formData.get("hash").trim();

  if (!hash) {
    showResult(hashResult, "error", "Please enter a hash value.");
    return;
  }

  showLoading(hashResult, "Checking hash...");

  try {
    const { response, data } = await checkHash(hash);

    if (response.ok) {
      showResult(
        hashResult,
        "success",
        `✅ Hash found!<br>
                <strong>Status:</strong> ${data.data.status}<br>
                <strong>Received at:</strong> ${formatDate(data.data.receivedAt)}<br>
                <strong>Content:</strong><br>
                <pre>${formatContent(data.data.originalContent)}</pre>`,
      );
    } else if (response.status === 404) {
      showResult(hashResult, "info", `ℹ️ Hash not found in the database.`);
    } else {
      showResult(hashResult, "error", `❌ Error: ${data.message}`);
    }
  } catch (error) {
    showResult(hashResult, "error", `❌ Error: ${error.message}`);
  }
});

loadMessagesBtn.addEventListener("click", async () => {
  showLoading(messagesList, "Loading messages...");

  try {
    const { response, data } = await getMessages();

    if (response.ok) {
      if (data.data.length === 0) {
        messagesList.innerHTML = "<p>No messages found.</p>";
        return;
      }

      const messagesHtml = data.data
        .map(
          (msg) => `
                <div class="message-item">
                    <div class="message-hash">Hash: ${msg.hash}</div>
                    <div class="message-content">${formatContent(msg.originalContent)}</div>
                    <div class="message-meta">
                        <span>Status: ${msg.status}</span>
                        <span>Received: ${formatDate(msg.receivedAt)}</span>
                    </div>
                </div>
            `,
        )
        .join("");

      messagesList.innerHTML = messagesHtml;
    } else {
      messagesList.innerHTML = `<div class="result error">❌ Error: ${data.message}</div>`;
    }
  } catch (error) {
    messagesList.innerHTML = `<div class="result error">❌ Error: ${error.message}</div>`;
  }
});

clearMessagesBtn.addEventListener("click", async () => {
  if (
    !confirm(
      "Are you sure you want to clear all messages? This action cannot be undone.",
    )
  ) {
    return;
  }

  showLoading(messagesList, "Clearing messages...");

  try {
    const { response, data } = await clearMessages();

    if (response.ok) {
      messagesList.innerHTML = `<div class="result success">✅ ${data.message}</div>`;
    } else {
      messagesList.innerHTML = `<div class="result error">❌ Error: ${data.message}</div>`;
    }
  } catch (error) {
    messagesList.innerHTML = `<div class="result error">❌ Error: ${error.message}</div>`;
  }
});

// Initialize the app
document.addEventListener("DOMContentLoaded", () => {
  console.log("Message Deduplication Service Frontend loaded");
});
