import { redis } from "../config/connection.js";
import Message from "../models/message.schema.js";

// Dedicated connection so BLOCK doesn't stall rate-limiter or normal commands
const streamRedis = redis.duplicate();
streamRedis.on("error", (err) => {
  console.error("Stream Redis error:", err.message);
});

export const startStreamConsumer = async () => {
  console.log("Redis Stream Consumer started...");

  let lastId = "0";

  while (true) {
    try {
      // Wait up to 5 seconds for new messages
      const response = await streamRedis.xread(
       
        "STREAMS",
        "chat_stream",
        lastId
      );

      if (response) {
        const [_streamName, messages] = response[0];

        for (const [id, fields] of messages) {
          let data = {};

          if (Array.isArray(fields)) {
            for (let i = 0; i < fields.length; i += 2) {
              data[fields[i]] = fields[i + 1];
            }
          } else {
            data = fields;
          }

          await Message.create(data);
          console.log("Message saved to MongoDB:", data);

          lastId = id;
          await streamRedis.xdel("chat_stream", id);
        }
      }else{
        // No new messages: wait 1.5s before checking again
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
    } catch (error) {
      console.error("stream consumer error:", error.message);
      // Pause 2s before retrying so ioredis has time to reconnect cleanly
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
};
