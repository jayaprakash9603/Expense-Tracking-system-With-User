const listeners = new Set();
let currentMessage = null;

export const subscribeToGlobalMessage = (listener) => {
  if (typeof listener !== "function") {
    throw new Error("Global message listener must be a function");
  }

  listeners.add(listener);

  listener(currentMessage);

  return () => {
    listeners.delete(listener);
  };
};

export const publishGlobalMessage = (message) => {
  if (!message || typeof message !== "object") {
    throw new Error("Global message must be an object");
  }

  const normalizedMessage = {
    id: message.id || `global-message-${Date.now()}`,
    timestamp: Date.now(),
    renderer: message.renderer || "text",
    props: message.props || {},
    component: message.component || null,
    payload: message.payload || null,
    meta: message.meta || {},
  };

  currentMessage = normalizedMessage;
  listeners.forEach((listener) => listener(currentMessage));

  return normalizedMessage.id;
};

export const clearGlobalMessage = (messageId) => {
  if (messageId && currentMessage && currentMessage.id !== messageId) {
    return;
  }

  if (!currentMessage) {
    return;
  }

  currentMessage = null;
  listeners.forEach((listener) => listener(currentMessage));
};

export const getCurrentGlobalMessage = () => currentMessage;
