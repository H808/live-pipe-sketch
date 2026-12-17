import { BleClient } from '@capacitor-community/bluetooth-le';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

const service = '0000fff0-0000-1000-8000-00805f9b34fb';
const characteristic = '0000fff1-0000-1000-8000-00805f9b34fb';
let active;

// Invalidate callbacks before disconnecting, including late events from a prior link.
async function stop() {
  const session = active;
  active = undefined;
  if (!session?.id) return;
  try {
    if (session.listening) {
      await BleClient.stopNotifications(session.id, service, characteristic);
    }
  } finally {
    await BleClient.disconnect(session.id);
  }
}

async function start({ device, onPicked, onChunk, onDisconnect }) {
  if (active) throw new Error('Laser already in use');
  const session = active = {};
  const decoder = new TextDecoder();
  try {
    if (!device) {
      await BleClient.initialize();
      if (active !== session) return;
      device = await BleClient.requestDevice({ namePrefix: 'L7', services: [service] });
      if (active !== session) return;
      onPicked(device);
    }
    session.id = device.deviceId;
    await BleClient.connect(session.id, () => {
      if (active !== session) return;
      active = undefined;
      // During setup, let the pending start settle before scheduling a retry.
      if (session.listening) onDisconnect();
      else session.dropped = true;
    });
    if (session.dropped) throw new Error('Laser disconnected while connecting');
    if (active !== session) return;
    // Listen only. The L7 needs no command to send a measurement.
    await BleClient.startNotifications(session.id, service, characteristic, value => {
      if (active === session) onChunk(decoder.decode(value, { stream: true }));
    });
    if (session.dropped) throw new Error('Laser disconnected before listening');
    session.listening = true;
    return active === session;
  } catch (error) {
    if (session.dropped) throw error;
    if (active !== session) return;
    await stop().catch(() => {});
    throw error;
  }
}

function base64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

async function share(files, title, text) {
  const directory = Directory.Cache;
  const folder = 'export-' + crypto.getRandomValues(new Uint32Array(4)).join('-');
  const urls = [];
  try {
    for (const file of files) {
      const { uri } = await Filesystem.writeFile({
        directory, path: folder + '/' + file.name, recursive: true, data: await base64(file),
      });
      urls.push(uri);
    }
    await Share.share({ files: urls, title, text });
  } catch (error) {
    if (error.message !== 'Share canceled') throw error;
  } finally {
    await Filesystem.rmdir({ directory, path: folder, recursive: true }).catch(() => {});
  }
}

window.LpsNative = { laser: { start, stop }, share };
