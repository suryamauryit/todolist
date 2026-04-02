const Redis = require("ioredis"); //Redis is an in-memory database / cache.
//ioredis---It is a Node.js library used to connect and interact with Redis server.
const redis = new Redis({// for new connection in redis.
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT,
});

redis.on("connect", () => {  //This listens for the connect event. .on() is used to listen for events.
  console.log("✅ Redis Connected");
});

redis.on("error", (err) => {
  console.error("❌ Redis Error:", err.message);
});

module.exports = redis;