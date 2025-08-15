const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage('user', userMessage);
  input.value = '';

  // Add temporary "Thinking..." bot message and keep reference
  const thinkingMsg = appendMessage('bot', 'Thinking...');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: userMessage }]
      })
    });

    if (!response.ok) {
      throw new Error('Network response was not ok');
    }

    const data = await response.json();
    console.log("Raw data:", data);

    // Karena data.result adalah string JSON, parse lagi
    const parsedResult = JSON.parse(data.result);
    console.log("Parsed result:", parsedResult);

    // Ambil teks
    const aiReply = parsedResult?.candidates?.[0]?.content?.parts?.[0]?.text || null;

    if (aiReply) {
  // Ubah **...** jadi <b>...</b>
  const formatted = aiReply.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');

  // Hapus placeholder dan tampilkan hasil dengan <br> untuk newline
  thinkingMsg.innerHTML = formatted.replace(/\n/g, '<br>');
} else {
  thinkingMsg.textContent = 'Sorry, no response received.';
}

    } catch (err) {
      console.error('Fetch Error:', err);
      thinkingMsg.textContent = 'Failed to get response from server.';
    }

  chatBox.scrollTop = chatBox.scrollHeight;
});

/**
 * Appends a message to the chat box and returns the created DOM element.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The content of the message.
 * @returns {HTMLElement} The message element that was appended to the chat.
 */
function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}