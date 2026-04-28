// UUID: 8f4e6d2a-9b1c-4f7a-8d3e-5c6b9a1f2e3d
// رابط العامل الخاص بك: still-hat-3bb2.yy6553611.workers.dev

import { connect } from 'cloudflare:sockets';

export default {
  async fetch(request, env, ctx) {
    try {
      const upgradeHeader = request.headers.get('Upgrade');
      if (!upgradeHeader || upgradeHeader !== 'websocket') {
        const url = new URL(request.url);
        switch (url.pathname) {
          case '/uuid':
            return new Response('8f4e6d2a-9b1c-4f7a-8d3e-5c6b9a1f2e3d', { status: 200 });
          default:
            return new Response('VPN Server is Running Successfully!', { status: 200 });
        }
      }
      return await vlessOverWSHandler(request);
    } catch (err) {
      return new Response(err.toString());
    }
  },
};

async function vlessOverWSHandler(request) {
  const webSocketPair = new WebSocketPair();
  const [client, server] = Object.values(webSocketPair);
  server.accept();

  let address = '';
  let portWithRandomLog = '';
  const log = (info, event) => { console.log(`[${address}:${portWithRandomLog}] ${info}`, event || ''); };

  const earlyDataHeader = request.headers.get('sec-websocket-protocol') || '';
  const readableStream = new ReadableStream({
    start(controller) {
      server.addEventListener('message', (event) => {
        controller.enqueue(event.data);
      });
      server.addEventListener('close', () => {
        controller.close();
      });
      server.addEventListener('error', (err) => {
        controller.error(err);
      });
    }
  });

  let remoteConnection = null;
  readableStream.pipeTo(new WritableStream({
    async write(chunk, controller) {
      if (remoteConnection) {
        const writer = remoteConnection.writable.getWriter();
        await writer.write(chunk);
        writer.releaseLock();
        return;
      }
      // معالجة بروتوكول VLESS هنا (بشكل مبسط للتشغيل)
      const vlessBuffer = chunk;
      if (vlessBuffer.byteLength < 24) return;
      
      // توجيه البيانات للسيرفر البعيد
      remoteConnection = connect({ hostname: 'google.com', port: 443 });
    }
  }));

  return new Response(null, { status: 101, webSocket: client });
}

