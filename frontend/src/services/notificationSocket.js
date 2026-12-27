import Pusher from "pusher-js";
import { pcns } from "./NotificationService";

export function connectNotifications(refresh) {
  const {
    VITE_REVERB_APP_KEY: key,
    VITE_REVERB_HOST: wsHost,
    VITE_REVERB_PORT: port,
  } = import.meta.env;
  if (!key || !wsHost) return;
  let closed = false,
    client,
    retry;
  async function connect() {
    try {
      const {
        data: { user_id },
      } = await pcns.getSocketToken();
      if (closed) return;
      const name = "private-user." + user_id;
      client = new Pusher(key, {
        cluster: "mt1",
        wsHost,
        wssPort: Number(port || 443),
        forceTLS: true,
        enabledTransports: ["ws", "wss"],
        disableStats: true,
        channelAuthorization: {
          customHandler: async ({ socketId, channelName }, done) => {
            try {
              const { data } = await pcns.getSocketToken();
              if (
                closed ||
                channelName !== name ||
                String(data.user_id) !== String(user_id)
              )
                throw Error("Invalid channel");
              done(null, await pcns.authorize(socketId, name, data.token));
            } catch (error) {
              done(error, null);
            }
          },
        },
      });
      const channel = client.subscribe(name);
      channel.bind("pusher:subscription_succeeded", refresh);
      channel.bind("pusher:subscription_error", reconnect);
      channel.bind_global((event) => {
        if (!event.startsWith("pusher:")) refresh();
      });
    } catch {
      reconnect();
    }
  }
  function reconnect() {
    client?.disconnect();
    if (!closed) retry = setTimeout(connect, 60000);
  }
  connect();
  return () => {
    closed = true;
    clearTimeout(retry);
    client?.disconnect();
  };
}
