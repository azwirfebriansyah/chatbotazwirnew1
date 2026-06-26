let picker;
const pickerContainer = document.getElementById("emojiPickerContainer");

// Inisialisasi Emoji Picker
window.addEventListener("DOMContentLoaded", () => {
  picker = new EmojiMart.Picker({
    onEmojiSelect: (emoji) => {
      const input = document.getElementById("userInput");
      input.value += emoji.native;
      input.focus();
    },
    theme: "light",
    set: "apple",
  });
  pickerContainer.appendChild(picker);
});

// Toggle Buka Tutup Emoji Picker
function toggleEmojiPicker() {
  if (
    pickerContainer.style.display === "none" ||
    pickerContainer.style.display === ""
  ) {
    pickerContainer.style.display = "block";
  } else {
    pickerContainer.style.display = "none";
  }
}

// Sembunyikan picker jika area chat di-klik
document.getElementById("chatBox").addEventListener("click", () => {
  pickerContainer.style.display = "none";
});

// Handing preview upload file
function handleFileSelect() {
  const fileInput = document.getElementById("fileInput");
  const previewBox = document.getElementById("previewBox");
  if (fileInput.files.length > 0) {
    previewBox.style.display = "block";
    previewBox.innerText = `📎 Berkas terpilih: ${fileInput.files[0].name}`;
  }
}

// Fungsi utama mengirim pesan
async function sendMessage() {
  const input = document.getElementById("userInput");
  const fileInput = document.getElementById("fileInput");
  const chatBox = document.getElementById("chatBox");
  const previewBox = document.getElementById("previewBox");

  const text = input.value.trim();
  const file = fileInput.files[0];

  if (!text && !file) return;

  pickerContainer.style.display = "none";

  let userMessageHtml = `<div class="message-wrapper user-wrapper"><div class="message user">`;
  if (text) userMessageHtml += `<div>${text}</div>`;
  if (file) {
    if (file.type.startsWith("image/")) {
      const imgUrl = URL.createObjectURL(file);
      userMessageHtml += `<img src="${imgUrl}"><br><small>📷 ${file.name}</small>`;
    } else {
      userMessageHtml += `<div>📁 ${file.name}</div>`;
    }
  }
  userMessageHtml += `</div></div>`;
  chatBox.innerHTML += userMessageHtml;

  input.value = "";
  fileInput.value = "";
  previewBox.style.display = "none";
  chatBox.scrollTop = chatBox.scrollHeight;

  const typingId = "typing_" + Date.now();
  let typingHtml = `
      <div class="message-wrapper bot-wrapper" id="${typingId}">
          <div class="typing-indicator"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div>
      </div>`;
  chatBox.innerHTML += typingHtml;
  chatBox.scrollTop = chatBox.scrollHeight;

  const formData = new FormData();
  if (text) formData.append("message", text);
  if (file) formData.append("file", file);

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      body: formData,
    });
    const data = await response.json();

    const typingElement = document.getElementById(typingId);
    if (typingElement) typingElement.remove();

    chatBox.innerHTML += `<div class="message-wrapper bot-wrapper"><div class="message bot">${data.reply}</div></div>`;
    chatBox.scrollTop = chatBox.scrollHeight;
  } catch (error) {
    const typingElement = document.getElementById(typingId);
    if (typingElement) typingElement.remove();
    chatBox.innerHTML += `<div class="message-wrapper bot-wrapper"><div class="message bot" style="color: #e74c3c;">Gagal mendapatkan balasan dari server.</div></div>`;
    chatBox.scrollTop = chatBox.scrollHeight;
  }
}
