
// =================================
// NOVA AI - CHAT + CHAT HISTORY
// =================================

const promptInput = document.getElementById("promptInput");
const sendBtn = document.getElementById("sendBtn");
const newChatBtn = document.getElementById("newChat");
const voiceBtn = document.getElementById("voiceBtn");
const toast = document.getElementById("toast");

const chatPanel = document.getElementById("chatPanel");
const chatMessages = document.getElementById("chatMessages");
const welcomeIntro = document.getElementById("welcomeIntro");
const welcomeSection = document.querySelector(".welcome-section");
const chatHistoryList = document.getElementById("chatHistoryList");

let conversations = JSON.parse(
    localStorage.getItem("novaConversations") || "[]"
);

let currentChatId = null;

// SHOW NOTIFICATION
function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// SAVE CONVERSATIONS
function saveConversations() {
    localStorage.setItem(
        "novaConversations",
        JSON.stringify(conversations)
    );
}

// DISPLAY SIDEBAR HISTORY


function renderChatHistory() {

    chatHistoryList.innerHTML = "";

    if (conversations.length === 0) {
        chatHistoryList.innerHTML =
            '<p class="empty-history">No previous chats yet</p>';
        return;
    }

    conversations.slice().reverse().forEach(chat => {

        const item = document.createElement("div");
        item.className = "history-row";

        const button = document.createElement("button");
        button.className = "history-item";
        button.type = "button";
        button.textContent = "◌ " + chat.title;

        if (chat.id === currentChatId) {
            button.classList.add("active");
        }

        button.addEventListener("click", () => {
            openConversation(chat.id);
        });

        // FAVORITE BUTTON
        const favoriteBtn = document.createElement("button");
        favoriteBtn.className = "favorite-chat";
        favoriteBtn.type = "button";
        favoriteBtn.textContent = chat.favorite ? "★" : "☆";
        favoriteBtn.title = "Add to Favorites";

        favoriteBtn.addEventListener("click", () => {

            chat.favorite = !chat.favorite;

            saveConversations();
            renderChatHistory();

            showToast(
                chat.favorite
                    ? "Added to Favorites!"
                    : "Removed from Favorites!"
            );

        });

        // DELETE BUTTON
        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-chat";
        deleteBtn.type = "button";
        deleteBtn.textContent = "×";
        deleteBtn.title = "Delete conversation";

        deleteBtn.addEventListener("click", () => {

            if (!confirm("Delete this conversation?")) return;

            conversations = conversations.filter(
                conversation => conversation.id !== chat.id
            );

            if (currentChatId === chat.id) {
                currentChatId = null;
                chatMessages.innerHTML = "";
                chatPanel.hidden = true;
                welcomeIntro.hidden = false;
                welcomeSection.classList.remove("chat-active");
            }

            saveConversations();
            renderChatHistory();
            showToast("Conversation deleted!");

        });

        item.appendChild(button);
        item.appendChild(favoriteBtn);
        item.appendChild(deleteBtn);

        chatHistoryList.appendChild(item);

    });
}


// CREATE NEW CONVERSATION
function createConversation(firstMessage) {

    const chat = {
        id: Date.now().toString(),
        title: firstMessage.length > 25
            ? firstMessage.substring(0, 25) + "..."
            : firstMessage,
        messages: []
    };

    conversations.push(chat);
    currentChatId = chat.id;

    saveConversations();
    renderChatHistory();

    return chat;
}

// ADD MESSAGE TO CHAT
function addMessage(role, text) {

    const message = document.createElement("div");
    message.className = "message";

    if (role === "user") {
        message.classList.add("user-message");
    }

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = role === "user" ? "U" : "N";

    const content = document.createElement("div");
    content.className = "message-content";

    if (role === "ai") {
        const name = document.createElement("div");
        name.className = "message-name";
        name.textContent = "NOVA AI";
        content.appendChild(name);
    }

    const textElement = document.createElement("div");
    textElement.textContent = text;

    content.appendChild(textElement);

    if (role === "user") {
        message.appendChild(content);
        message.appendChild(avatar);
    } else {
        message.appendChild(avatar);
        message.appendChild(content);
    }

    chatMessages.appendChild(message);

    chatPanel.scrollTop = chatPanel.scrollHeight;

    return message;
}

// DEMO AI RESPONSE
function getDemoResponse(question) {

    const q = question.toLowerCase();

    if (q.includes("python")) {
        return "Python is a beginner-friendly programming language. It is used in AI, machine learning, web development and data science.\n\nExample:\nprint('Hello World')\n\nThis program displays Hello World.";
    }

    if (q.includes("artificial intelligence") || q.includes(" ai ")) {
        return "Artificial Intelligence (AI) is a technology that enables computers to perform tasks that normally require human intelligence.\n\nExamples include chatbots, voice assistants and image recognition.";
    }

    if (q.includes("machine learning")) {
        return "Machine Learning is a branch of AI that allows computers to learn patterns from data and make predictions.\n\nExamples include spam detection and movie recommendations.";
    }

    if (q.includes("project")) {
        return "Here is a beginner-friendly AI project idea:\n\nSmart AI Chatbot\n\n1. Create a chat interface using HTML and CSS.\n2. Use JavaScript for user interaction.\n3. Build a Python Flask backend.\n4. Connect an AI API.";
    }

    return "Thanks for asking! I'm Nova AI. This is currently a demonstration response. My real AI intelligence will be connected through an AI API in a future integration step.";
}

// SHOW CHAT INTERFACE
function showChatInterface() {
    welcomeIntro.hidden = true;
    chatPanel.hidden = false;
    welcomeSection.classList.add("chat-active");
}

// SEND MESSAGE
function sendMessage() {

    const message = promptInput.value.trim();

    if (message === "") {
        showToast("Please enter your question first.");
        return;
    }

    if (!currentChatId) {
        createConversation(message);
    }

    const chat = conversations.find(
        item => item.id === currentChatId
    );

    if (!chat) return;

    showChatInterface();

    addMessage("user", message);

    chat.messages.push({
        role: "user",
        text: message
    });

    promptInput.value = "";

    saveConversations();
    renderChatHistory();

    const typing = document.createElement("div");
    typing.className = "typing";
    typing.textContent = "Nova AI is preparing a demo response...";

    chatMessages.appendChild(typing);

    chatPanel.scrollTop = chatPanel.scrollHeight;

    setTimeout(() => {

        typing.remove();

        const response = getDemoResponse(message);

        addMessage("ai", response);

        chat.messages.push({
            role: "ai",
            text: response
        });

        saveConversations();

    }, 1000);
}

// OPEN PREVIOUS CONVERSATION
function openConversation(id) {

    const chat = conversations.find(
        item => item.id === id
    );

    if (!chat) return;

    currentChatId = id;

    chatMessages.innerHTML = "";

    showChatInterface();

    chat.messages.forEach(message => {
        addMessage(message.role, message.text);
    });

    renderChatHistory();

    promptInput.focus();
}

// NEW CHAT
newChatBtn.addEventListener("click", function() {

    currentChatId = null;

    chatMessages.innerHTML = "";
    chatPanel.hidden = true;

    welcomeIntro.hidden = false;
    welcomeSection.classList.remove("chat-active");

    promptInput.value = "";
    promptInput.focus();

    renderChatHistory();

    showToast("New conversation started!");

});

// SEND BUTTON
sendBtn.addEventListener("click", sendMessage);

// ENTER KEY
promptInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }

});

// SUGGESTION CARDS
document.querySelectorAll(".suggestion-card").forEach(card => {

    card.addEventListener("click", function() {
        promptInput.value = card.dataset.prompt;
        promptInput.focus();
    });

});

// VOICE BUTTON
voiceBtn.addEventListener("click", function() {
    showToast("Voice recognition will be connected soon!");
});

// ATTACHMENT BUTTON
document.getElementById("attachBtn").addEventListener("click", function() {
    showToast("File upload is coming soon!");
});

// UPGRADE BUTTON
document.querySelectorAll(".upgrade-btn, .top-upgrade").forEach(button => {

    button.addEventListener("click", function() {
        showToast("Nova AI Pro is coming soon!");
    });

});

// MOBILE MENU
document.getElementById("menuToggle").addEventListener("click", function() {

    document.getElementById("sidebar").classList.toggle("open");

});

// LOAD SAVED HISTORY WHEN PAGE OPENS
renderChatHistory();

console.log("Nova AI chat history loaded successfully!");

// FAVORITES MENU
document.getElementById("favoritesMenu").addEventListener("click", function(event) {

    event.preventDefault();

    const favorites = conversations.filter(chat => chat.favorite);

    if (favorites.length === 0) {
        showToast("No favorite conversations yet!");
        return;
    }

    const favoriteChat = favorites[favorites.length - 1];

    openConversation(favoriteChat.id);

    showToast("Opening your favorite conversation!");

});
