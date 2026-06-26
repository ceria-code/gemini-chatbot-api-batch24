const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const submitButton = form.querySelector('button[type="submit"]');

// Maintain conversation history to send with each API request
const conversation = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // 1. Add the user's message to the UI
  appendMessage('user', userMessage);

  // 2. Save user message to conversation history
  conversation.push({ role: 'user', text: userMessage });

  // Clear input, and disable input controls to prevent double submission
  input.value = '';
  input.disabled = true;
  if (submitButton) submitButton.disabled = true;

  // 3. Show temporary "Thinking..." bot message
  const thinkingMessage = appendMessage('bot', 'Thinking...');

  try {
    // 4. Send the user's message as a POST request to /api/chat
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ conversation })
    });

    if (!response.ok) {
      throw new Error('Network error or server-side failure');
    }

    const data = await response.json();

    // 5. Replace "Thinking..." message with the reply, or show fallback
    if (data && data.result) {
      thinkingMessage.textContent = data.result;
      // Save AI reply to conversation history
      conversation.push({ role: 'model', text: data.result });
    } else {
      thinkingMessage.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Error fetching chat response:', error);
    // 6. Handle error state
    thinkingMessage.textContent = 'Failed to get response from server.';
  } finally {
    // Re-enable input controls and restore focus
    input.disabled = false;
    if (submitButton) submitButton.disabled = false;
    input.focus();
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  msg.style.clear = 'both'; // Ensure message elements stack vertically
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}
