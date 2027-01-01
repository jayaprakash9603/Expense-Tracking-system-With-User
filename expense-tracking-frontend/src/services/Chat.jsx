import React, { useEffect, useRef, useState } from "react";
import { createStompClient } from "../services/stomp";

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const subRef = useRef(null);
  const clientRef = useRef(null);

  useEffect(() => {
    const stomp = createStompClient({ debug: true });
    clientRef.current = stomp;

    stomp.activate(() => {

      const groupId = 15;
      const sub = stomp.subscribe(
        `/topic/group/${groupId}`,
        (frame) => {
          let payload;
          try {
            payload = frame.body ? JSON.parse(frame.body) : frame;
          } catch (e) {
            payload = frame.body;
          }
          console.log(`RECEIVED on /topic/group/${groupId}:`, payload);
          setMessages((m) => [...m, payload]);
        },
        { id: `sub-topic-group-${groupId}` }
      );

      subRef.current = sub;
      console.log("Subscribed object:", sub);
      console.log("Subscription id:", sub && sub.id);

      stomp.publish({
        destination: "/app/chat.send",
        body: JSON.stringify({ sender: "me", content: "ping" }),
      });
    });

    return () => {

      try {
        if (subRef.current && subRef.current.unsubscribe)
          subRef.current.unsubscribe();
      } catch (e) {
        console.warn("unsubscribe error", e);
      }
      try {
        if (clientRef.current) clientRef.current.deactivate();
      } catch (e) {
        console.warn("deactivate error", e);
      }
    };
  }, []);

  return (
    <div>
      <h3>Chat</h3>
      <button
        onClick={() =>
          clientRef.current &&
          clientRef.current.publish({
            destination: "/app/chat.send",
            body: JSON.stringify({ sender: "me", content: "manual ping" }),
          })
        }
      >
        Send ping
      </button>
      <div>
        {messages.map((m, i) => (
          <div key={i}>
            <b>{m.sender}</b>: {m.content}
          </div>
        ))}
      </div>
    </div>
  );
}
