import { io, type Socket } from "socket.io-client";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Listener = (...args: any[]) => void;

export interface AppSocket {
  on: (event: string, cb: Listener) => void;
  emit: (event: string, data?: unknown) => void;
  disconnect: () => void;
}

const MOCK_REPLIES = [
  "Hey! Glad we matched. What's on your mind?",
  "That's interesting—I've been thinking about something similar lately.",
  "Honestly, it's kind of nice talking to a stranger for a bit.",
  "I totally get that. Sometimes you just need to let a thought out.",
  "I have to run now, thanks for sharing half a story with me!",
];

const DELAY_MS = 2000;

function createMockSocket(): AppSocket {
  const listeners = new Map<string, Set<Listener>>();
  const timers = new Set<ReturnType<typeof setTimeout>>();

  let replyCount = 0;
  let matched = false;
  let isReplying = false;

  const emitLocal = (event: string, data?: unknown) => {
    const callbacks = listeners.get(event);
    if (!callbacks) return;
    for (const cb of callbacks) {
      if (data === undefined) {
        cb();
      } else {
        cb(data);
      }
    }
  };

  const schedule = (fn: () => void, ms: number) => {
    const timer = setTimeout(() => {
      timers.delete(timer);
      fn();
    }, ms);
    timers.add(timer);
  };

  const reset = () => {
    for (const timer of timers) {
      clearTimeout(timer);
    }
    timers.clear();
    replyCount = 0;
    matched = false;
    isReplying = false;
  };

  const startSearch = () => {
    reset();
    emitLocal("waiting");
    schedule(() => {
      matched = true;
      emitLocal("matched");
    }, DELAY_MS);
  };

  return {
    on(event: string, cb: Listener) {
      let callbacks = listeners.get(event);
      if (!callbacks) {
        callbacks = new Set();
        listeners.set(event, callbacks);
      }
      callbacks.add(cb);
    },

    emit(event: string, data?: unknown) {
      switch (event) {
        case "find_partner":
        case "next": {
          startSearch();
          break;
        }
        case "leave": {
          reset();
          break;
        }
        case "message": {
          if (!matched || isReplying || replyCount >= MOCK_REPLIES.length) {
            return;
          }
          if (typeof data !== "string" || data.trim().length === 0) {
            return;
          }
          isReplying = true;
          emitLocal("partner_typing", true);
          schedule(() => {
            const reply = MOCK_REPLIES[replyCount];
            replyCount += 1;
            isReplying = false;
            emitLocal("partner_typing", false);
            emitLocal("message", reply);
            if (replyCount >= MOCK_REPLIES.length) {
              matched = false;
              emitLocal("partner_left");
            }
          }, DELAY_MS);
          break;
        }
        case "typing": {
          break;
        }
      }
    },

    disconnect() {
      reset();
      listeners.clear();
    },
  };
}

function createRealSocket(): AppSocket {
  const url = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4000";
  const socket: Socket = io(url);

  return {
    on(event: string, cb: Listener) {
      socket.on(event, cb);
    },
    emit(event: string, data?: unknown) {
      if (data === undefined) {
        socket.emit(event);
      } else {
        socket.emit(event, data);
      }
    },
    disconnect() {
      socket.disconnect();
    },
  };
}

export function createSocket(): AppSocket {
  if (process.env.NEXT_PUBLIC_USE_MOCK === "true") {
    return createMockSocket();
  }
  return createRealSocket();
}
