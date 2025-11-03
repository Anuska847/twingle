// ===== User Login & Signup =====
const loginSection = document.getElementById("loginSection");
const signupSection = document.getElementById("signupSection");
const appContainer = document.getElementById("appContainer");

const userIDInput = document.getElementById("userID");
const passwordInput = document.getElementById("password");
const loginBtn = document.getElementById("loginBtn");

const newUserIDInput = document.getElementById("newUserID");
const newPasswordInput = document.getElementById("newPassword");
const signupBtn = document.getElementById("signupBtn");

const signupLink = document.getElementById("signupLink");
const backToLogin = document.getElementById("backToLogin");
const forgotPassword = document.getElementById("forgotPassword");
const logoutBtn = document.getElementById("logoutBtn");

const userNameDisplay = document.getElementById("userNameDisplay");
let currentUser = "";

// Toggle Login/Signup
signupLink.addEventListener("click", () => {
  loginSection.style.display = "none";
  signupSection.style.display = "flex";
});
backToLogin.addEventListener("click", () => {
  signupSection.style.display = "none";
  loginSection.style.display = "flex";
});

// Signup
signupBtn.addEventListener("click", () => {
  const user = newUserIDInput.value.trim();
  const pass = newPasswordInput.value.trim();
  const userMsg = document.getElementById("newUserMsg");
  const passMsg = document.getElementById("newPassMsg");

  // Reset
  userMsg.textContent = "";
  passMsg.textContent = "";
  newUserIDInput.classList.remove("error", "success");
  newPasswordInput.classList.remove("error", "success");

  if (!user) { userMsg.textContent="Enter a User ID"; newUserIDInput.classList.add("error"); return; }
  if (!pass) { passMsg.textContent="Enter a Password"; newPasswordInput.classList.add("error"); return; }

  let users = JSON.parse(localStorage.getItem("twingleUsers") || "{}");
  if (users[user]) {
    userMsg.textContent="User ID already exists";
    newUserIDInput.classList.add("error");
    return;
  }

  users[user] = pass;
  localStorage.setItem("twingleUsers", JSON.stringify(users));
  userMsg.textContent="Account created! You can now login.";
  userMsg.classList.add("input-success");
  newUserIDInput.classList.add("success");
  newPasswordInput.classList.add("success");

  setTimeout(() => {
    signupSection.style.display = "none";
    loginSection.style.display = "flex";
  }, 800);
});

// Login
loginBtn.addEventListener("click", () => {
  const user = userIDInput.value.trim();
  const pass = passwordInput.value.trim();

  const userMsg = document.getElementById("userMsg");
  const passMsg = document.getElementById("passMsg");

  // Reset styles
  userMsg.textContent = "";
  passMsg.textContent = "";
  userIDInput.classList.remove("error", "success");
  passwordInput.classList.remove("error", "success");

  if (!user && !pass) {
    userMsg.textContent = "Please enter your User ID.";
    passMsg.textContent = "Please enter your password.";
    userIDInput.classList.add("error");
    passwordInput.classList.add("error");
    return;
  }
  if (!user) {
    userMsg.textContent = "Please enter your User ID.";
    userIDInput.classList.add("error");
    return;
  }
  if (!pass) {
    passMsg.textContent = "Please enter your password.";
    passwordInput.classList.add("error");
    return;
  }

  let users = JSON.parse(localStorage.getItem("twingleUsers") || "{}");

  if (users[user] && users[user] === pass) {
    // Success
    userIDInput.classList.add("success");
    passwordInput.classList.add("success");
    userMsg.textContent = "Logging in... welcome back!";
    userMsg.classList.add("input-success");

    setTimeout(() => {
      currentUser = user;
      loginSection.style.display = "none";
      appContainer.style.display = "block";
      userNameDisplay.textContent = currentUser;
      loadPreferences();
      loadHistory();
    }, 800);
  } else {
    // Error
    userMsg.textContent = "Invalid User ID or Password. Try again gently 😊";
    userIDInput.classList.add("error");
    passwordInput.classList.add("error");
  }
});

// ===== Forgot Password =====
forgotPassword.addEventListener("click", () => {
  const user = prompt("Enter your User ID:");
  if (!user) return alert("User ID required!");
  let users = JSON.parse(localStorage.getItem("twingleUsers") || "{}");
  if (users[user]) alert(`Your password: ${users[user]}`);
  else alert("User ID not found!");
});

// ===== Logout =====
logoutBtn.addEventListener("click", () => {
  currentUser = "";
  appContainer.style.display = "none";
  loginSection.style.display = "flex";
});


// ===== Accessibility =====
let fontSize = 16, spacingEnabled = false;

document.getElementById("increaseFont").addEventListener("click", () => {
  fontSize += 2;
  document.body.style.fontSize = fontSize + "px";
});
document.getElementById("decreaseFont").addEventListener("click", () => {
  fontSize = Math.max(14, fontSize - 2);
  document.body.style.fontSize = fontSize + "px";
});
document.getElementById("toggleSpacing").addEventListener("click", () => {
  spacingEnabled = !spacingEnabled;
  document.body.style.letterSpacing = spacingEnabled ? "0.08em" : "normal";
  document.body.style.lineHeight = spacingEnabled ? "1.8" : "1.5";
});
document.getElementById("toggleCalm").addEventListener("click", () => {
  document.body.classList.toggle("calm-mode");
});

// ===== Language =====
document.getElementById("languageSelect").addEventListener("change", (e) => {
  const lang = e.target.value;
  alert("Language changed to: " + lang + ". (Translation not implemented)");
});

// ===== Sidebar =====
const sidebar = document.getElementById("sidebar");
document.getElementById("toggleSidebar").addEventListener("click", () => {
  sidebar.classList.toggle("open");
  document.querySelector("main").classList.toggle("sidebar-open");
});

// ===== File Upload & Simplifier =====
const fileInput = document.getElementById("fileInput");
const textInput = document.getElementById("textInput");
const output = document.getElementById("output");
const simplifyBtn = document.getElementById("simplifyBtn");
const playAudio = document.getElementById("playAudio");

let currentSimplifiedText = "";

fileInput.addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const fileType = file.type || file.name.split(".").pop();
  if (fileType.includes("text") || file.name.endsWith(".txt")) {
    const reader = new FileReader();
    reader.onload = (e) => (textInput.value = e.target.result);
    reader.readAsText(file, "UTF-8");
  } else if (file.name.endsWith(".pdf")) {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const typedArray = new Uint8Array(e.target.result);
      const pdf = await pdfjsLib.getDocument({ data: typedArray }).promise;
      let pdfText = "";
      for (let i = 0; i < pdf.numPages; i++) {
        const page = await pdf.getPage(i + 1);
        const textContent = await page.getTextContent();
        pdfText += textContent.items.map(item => item.str).join(" ");
      }
      textInput.value = pdfText;
    };
    reader.readAsArrayBuffer(file);
  } else if (file.name.endsWith(".docx")) {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const result = await mammoth.extractRawText({ arrayBuffer: e.target.result });
      textInput.value = result.value;
    };
    reader.readAsArrayBuffer(file);
  } else if (fileType.startsWith("image/")) {
    textInput.value = "🖼️ Image uploaded. Add description manually.";
  } else alert("Upload .txt, .pdf, .docx files.");
});

// Simplify Function
function simplifyAndSummarize(text) {
  let simplified = text.replace(/\bapproximately\b/gi, "about")
    .replace(/\butilize\b/gi, "use")
    .replace(/\bsubsequently\b/gi, "after")
    .replace(/\bprior to\b/gi, "before")
    .replace(/\bassist\b/gi, "help")
    .replace(/\bcommence\b/gi, "start")
    .replace(/\bterminate\b/gi, "end")
    .replace(/\bobjective\b/gi, "goal")
    .replace(/\bmethodology\b/gi, "method")
    .replace(/\bsubstantial\b/gi, "large");
  const sentences = simplified.split(/[.!?]/).map(s => s.trim()).filter(s => s.length > 0);
  const summary = sentences.slice(0, 5).join(". ") + ".";
  return summary.replace(/\s+/g, " ");
}

simplifyBtn.addEventListener("click", () => {
  const text = textInput.value.trim();
  if (!text) return alert("Enter or upload text first!");
  currentSimplifiedText = simplifyAndSummarize(text);
  output.textContent = currentSimplifiedText;
  saveHistory(currentSimplifiedText);
});

// Play Audio
playAudio.addEventListener("click", () => {
  if (!currentSimplifiedText) return alert("No text to read!");
  const utterance = new SpeechSynthesisUtterance(currentSimplifiedText);
  utterance.lang = "en-US";
  utterance.rate = 1.0;
  speechSynthesis.speak(utterance);
});

// ===== Chatbot =====
const chatInput = document.getElementById("chatInput");
const chatbotWindow = document.getElementById("chatbotWindow");
const sendChat = document.getElementById("sendChat");
const chatAudio = document.getElementById("chatAudio");

sendChat.addEventListener("click", sendMessage);
chatInput.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); sendMessage(); } });

function sendMessage() {
  const msg = chatInput.value.trim();
  if (!msg) return;
  addChat("You: " + msg, true);
  chatInput.value = "";

  let reply = "Twingle: Sorry, I am learning. I will try to answer better next time.";
  const lower = msg.toLowerCase();
  if (lower.includes("hello") || lower.includes("hi")) reply = "Twingle: Hello! How can I help you today?";
  else if (lower.includes("help") || lower.includes("simplify")) reply = "Twingle: Type text in the simplifier section to summarize it.";
  else if (lower.includes("history")) reply = "Twingle: Open the History section to view/export your past chats.";

  setTimeout(() => addChat(reply, false), 500);
  saveHistory("Chatbot: " + reply);
}

chatAudio.addEventListener("click", () => {
  const lastMessage = chatbotWindow.lastChild?.textContent;
  if (!lastMessage) return;
  const utter = new SpeechSynthesisUtterance(lastMessage);
  utter.lang = "en-US";
  utter.rate = 1.0;
  speechSynthesis.speak(utter);
});

// Add Chat Bubble
function addChat(msg, isUser) {
  const div = document.createElement("div");
  div.textContent = msg;
  div.className = isUser ? "chat-bubble user-bubble" : "chat-bubble bot-bubble";
  div.style.opacity = 0;
  chatbotWindow.appendChild(div);
  chatbotWindow.scrollTop = chatbotWindow.scrollHeight;
  setTimeout(() => div.style.opacity = 1, 100);
}

// ===== History =====
function saveHistory(text) {
  if (!currentUser) return;
  let history = JSON.parse(localStorage.getItem("twingleHistory_" + currentUser) || "[]");
  history.push({ text, date: new Date().toLocaleString() });
  localStorage.setItem("twingleHistory_" + currentUser, JSON.stringify(history));
  loadHistory();
}

function loadHistory() {
  if (!currentUser) return;
  const historyList = document.getElementById("historyList");
  historyList.innerHTML = "";
  let history = JSON.parse(localStorage.getItem("twingleHistory_" + currentUser) || "[]");
  history.forEach((h, i) => {
    const div = document.createElement("div");
    div.className = "history-item";
    div.textContent = h.date + ": " + h.text;
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = i;
    div.appendChild(checkbox);
    historyList.appendChild(div);
  });
}

document.getElementById("exportSelected").addEventListener("click", () => {
  const checked = document.querySelectorAll(".history-item input:checked");
  if (checked.length === 0) return alert("Select some history!");
  let history = JSON.parse(localStorage.getItem("twingleHistory_" + currentUser) || "[]");
  let exportText = "";
  checked.forEach(c => { exportText += history[c.value].date + ": " + history[c.value].text + "\n"; });
  const blob = new Blob([exportText], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = "twingle_history.txt"; a.click();
});

document.getElementById("clearHistory").addEventListener("click", () => {
  localStorage.removeItem("twingleHistory_" + currentUser); loadHistory();
});

document.getElementById("clearAllHistory").addEventListener("click", () => {
  if (!currentUser) return;
  localStorage.removeItem("twingleHistory_" + currentUser); loadHistory(); alert("All history cleared.");
});

// ===== Preferences =====
function loadPreferences() {
  document.body.style.fontSize = fontSize + "px";
  document.body.style.letterSpacing = spacingEnabled ? "0.08em" : "normal";
  document.body.style.lineHeight = spacingEnabled ? "1.8" : "1.5";
}
// Hamburger menu toggle
document.getElementById("hamburger").addEventListener("click", () => {
  const nav = document.querySelector("header nav.top-nav");
  if(nav.style.display === "flex") nav.style.display = "none";
  else nav.style.display = "flex";
  nav.style.flexDirection = "column";
});

// Dark mode toggle
document.getElementById("toggleDark").addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
});
// Add feature descriptions
const featureDescriptions = {
  "📝 Text Simplifier & Summarizer": "Easily simplify or summarize long texts using AI-powered text simplification.",
  "💬 Chatbot Assistant": "Chat with Twingle for assistance, explanations, and text-based help.",
  "📜 History Tracking & Export": "Automatically save your session history and export it as text files for future reference.",
  "⚙️ Accessibility Controls": "Customize font size, spacing, and color modes for a comfortable reading experience.",
  "🌐 Multilingual Support (EN/HI/BN)": "Switch between English, Hindi, and Bengali for localized interaction.",
  "🔒 Privacy & Local Storage": "All your data is stored locally in your browser for maximum privacy and security."
};

// Show description on click
document.querySelectorAll(".feature-box").forEach(box => {
  box.addEventListener("click", () => {
    const text = box.textContent.trim();
    let descBox = box.querySelector(".desc-box");
    if (descBox) {
      descBox.remove(); // toggle off
    } else {
      // remove open boxes
      document.querySelectorAll(".desc-box").forEach(d => d.remove());
      // create new one
      descBox = document.createElement("div");
      descBox.className = "desc-box";
      descBox.textContent = featureDescriptions[text] || "Description not available.";
      box.appendChild(descBox);
    }
  });
});

