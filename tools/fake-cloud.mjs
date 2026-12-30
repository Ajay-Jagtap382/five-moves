// The stand-in cloud for tests with two browsers. See src/progress/fake-cloud.ts.
import http from 'node:http';
export const fakeCloud = () =>
  new Promise((ok) => {
    const records = new Map();
    const get = (k) => records.get(k) ?? { version: 0, text: null };
    const server = http.createServer(async (q, a) => {
      a.setHeader('access-control-allow-origin', '*');
      a.setHeader('access-control-allow-methods', 'GET,PUT');
      if (q.method === 'OPTIONS') return a.end();
      if (q.method === 'GET') return a.end(JSON.stringify(get(q.url)));
      let body = '';
      for await (const part of q) body += part;
      const { version, text } = JSON.parse(body);
      if (version !== get(q.url).version) return a.writeHead(409).end();
      records.set(q.url, { version: version + 1, text });
      a.end();
    });
    server.listen(8123, () => ok({ records, close: () => server.close() }));
  });
