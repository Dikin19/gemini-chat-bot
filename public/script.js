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
    const aiReply = data && typeof data.result === 'string' ? data.result : null;

    // Format bot response for better readability and security
    if (aiReply) {
      // To safely render newlines without being vulnerable to XSS,
      // we avoid innerHTML. We clear the placeholder and append text nodes
      // and <br> elements manually.
      thinkingMsg.textContent = '';
      aiReply.split('\n').forEach((line, index, array) => {
        thinkingMsg.appendChild(document.createTextNode(line));
        if (index < array.length - 1) {
          thinkingMsg.appendChild(document.createElement('br'));
        }
      });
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
