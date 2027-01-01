import dns from 'node:dns';
import net from 'node:net';
import pg from 'pg';
import 'dotenv/config';

const { Pool } = pg;

const fallbackResolver = new dns.Resolver();
fallbackResolver.setServers(['8.8.8.8', '1.1.1.1']);

const lookupWithFallback = (hostname, options, callback) => {
  const cb = typeof options === 'function' ? options : callback;
  const opts = typeof options === 'function' ? {} : options;

  dns.lookup(hostname, opts, (err, address, family) => {
    if (!err) {
      return cb(null, address, family);
    }

    return fallbackResolver.resolve4(hostname, (resolveErr, addresses) => {
      if (resolveErr || !addresses?.length) {
        return cb(err);
      }
      if (opts?.all) {
        return cb(
          null,
          addresses.map((ip) => ({ address: ip, family: 4 }))
        );
      }
      return cb(null, addresses[0], 4);
    });
  });
};

const createStream = () => {
  const socket = new net.Socket();
  const originalConnect = socket.connect.bind(socket);

  socket.connect = (portOrOptions, host, ...rest) => {
    if (typeof portOrOptions === 'object' && portOrOptions !== null) {
      return originalConnect({ ...portOrOptions, lookup: lookupWithFallback });
    }
    return originalConnect(
      { port: portOrOptions, host, lookup: lookupWithFallback },
      ...rest
    );
  };

  return socket;
};

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 5,
  ...(process.env.VERCEL ? {} : { stream: createStream }),
});

const query = (text, params = []) => pool.query(text, params);

const connectDB = async () => {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL environment variable is missing.');
  }
  await pool.query('SELECT 1');
  console.log('PostgreSQL (Neon DB) connected');
};

export { pool, query, connectDB };
export default pool;
