// ==================== ONLINE SQUAD CO-OP (UP TO 5 PLAYERS VIA WEBRTC / PEERJS) ====================
const SquadNet = (() => {
  const MAX_PLAYERS = 5;
  const ROOM_PREFIX = 'vd-squad-';
  const PEER_CONFIG = {
    debug: 0,
    config: {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' },
        { urls: 'stun:stun.cloudflare.com:3478' }
      ]
    }
  };

  let peer = null;
  let role = 'offline'; // 'offline' | 'host' | 'client'
  let roomCode = '';
  let myId = 'local';
  let myName = 'Vingador';
  let myHeroId = 'thor';

  // Host holds map of peerId -> DataConnection
  const conns = new Map();
  // Client holds single DataConnection to Host
  let hostConn = null;

  // Roster: array of { id, name, heroId, isHost }
  let roster = [];
  let callbacks = {
    onStatus: () => {},
    onRoster: () => {},
    onStartGame: () => {},
    onClientInput: () => {},
    onClientAction: () => {},
    onWorldState: () => {},
    onDisconnect: () => {}
  };

  function generateCode() {
    const num = Math.floor(1000 + Math.random() * 9000);
    return `DOOM-${num}`;
  }

  function cleanCode(raw) {
    return (raw || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  }

  function broadcast(msg) {
    if (role !== 'host') return;
    conns.forEach(c => {
      if (c && c.open) {
        try { c.send(msg); } catch (_) {}
      }
    });
  }

  function sendToHost(msg) {
    if (role !== 'client' || !hostConn || !hostConn.open) return;
    try { hostConn.send(msg); } catch (_) {}
  }

  function syncRoster() {
    if (role === 'host') {
      broadcast({ type: 'roster', roster });
    }
    callbacks.onRoster(roster);
  }

  function leave() {
    conns.forEach(c => { try { c.close(); } catch (_) {} });
    conns.clear();
    if (hostConn) { try { hostConn.close(); } catch (_) {} hostConn = null; }
    if (peer) { try { peer.destroy(); } catch (_) {} peer = null; }
    role = 'offline';
    roomCode = '';
    myId = 'local';
    roster = [];
    callbacks.onRoster(roster);
    callbacks.onStatus('Desconectado da sala.');
  }

  function createRoom(nick, heroId) {
    if (typeof Peer === 'undefined') {
      callbacks.onStatus('Erro: biblioteca PeerJS não carregou (verifique sua conexão com a internet).');
      return;
    }
    leave();
    myName = (nick || 'Vingador').trim().slice(0, 14) || 'Vingador';
    myHeroId = heroId || 'thor';
    roomCode = generateCode();
    role = 'host';
    callbacks.onStatus('Criando sala online...');

    const peerId = ROOM_PREFIX + roomCode.toLowerCase();
    peer = new Peer(peerId, PEER_CONFIG);

    peer.on('open', id => {
      myId = id;
      roster = [{ id: myId, name: myName, heroId: myHeroId, isHost: true }];
      callbacks.onStatus(`Sala ${roomCode} criada! Compartilhe o código ou link (até 5 jogadores).`);
      syncRoster();
    });

    peer.on('connection', conn => {
      if (roster.length >= MAX_PLAYERS) {
        conn.on('open', () => {
          conn.send({ type: 'full' });
          setTimeout(() => conn.close(), 200);
        });
        return;
      }

      conn.on('open', () => {
        conns.set(conn.peer, conn);
      });

      conn.on('data', data => {
        if (!data || !data.type) return;
        if (data.type === 'hello') {
          const existing = roster.find(r => r.id === conn.peer);
          if (!existing) {
            roster.push({
              id: conn.peer,
              name: (data.name || 'Aliado').slice(0, 14),
              heroId: data.heroId || 'steve',
              isHost: false
            });
          } else {
            existing.name = (data.name || existing.name).slice(0, 14);
            existing.heroId = data.heroId || existing.heroId;
          }
          callbacks.onStatus(`${data.name || 'Aliado'} entrou no Squad (${roster.length}/${MAX_PLAYERS})!`);
          syncRoster();
        } else if (data.type === 'heroUpdate') {
          const m = roster.find(r => r.id === conn.peer);
          if (m) {
            m.heroId = data.heroId;
            if (data.name) m.name = data.name.slice(0, 14);
            syncRoster();
          }
        } else if (data.type === 'input') {
          callbacks.onClientInput(conn.peer, data);
        } else if (data.type === 'action') {
          callbacks.onClientAction(conn.peer, data);
        }
      });

      const onDrop = () => {
        conns.delete(conn.peer);
        const idx = roster.findIndex(r => r.id === conn.peer);
        if (idx >= 0) {
          const leftName = roster[idx].name;
          roster.splice(idx, 1);
          callbacks.onStatus(`${leftName} saiu do Squad (${roster.length}/${MAX_PLAYERS}).`);
          syncRoster();
        }
      };
      conn.on('close', onDrop);
      conn.on('error', onDrop);
    });

    peer.on('error', err => {
      callbacks.onStatus(`Erro de rede: ${err.type || err.message || err}`);
    });
  }

  function joinRoom(codeRaw, nick, heroId) {
    if (typeof Peer === 'undefined') {
      callbacks.onStatus('Erro: biblioteca PeerJS não carregou (verifique sua conexão).');
      return;
    }
    const code = cleanCode(codeRaw);
    if (!code) {
      callbacks.onStatus('Digite um código de sala válido (ex: DOOM-1234).');
      return;
    }
    leave();
    myName = (nick || 'Vingador').trim().slice(0, 14) || 'Vingador';
    myHeroId = heroId || 'steve';
    roomCode = code;
    role = 'client';
    callbacks.onStatus(`Conectando à sala ${roomCode}...`);

    peer = new Peer(undefined, PEER_CONFIG);
    peer.on('open', id => {
      myId = id;
      const hostPeerId = ROOM_PREFIX + roomCode.toLowerCase();
      hostConn = peer.connect(hostPeerId, { reliable: true });

      hostConn.on('open', () => {
        callbacks.onStatus(`Conectado ao Squad ${roomCode}! Aguardando o Host iniciar...`);
        sendToHost({ type: 'hello', name: myName, heroId: myHeroId });
      });

      hostConn.on('data', data => {
        if (!data || !data.type) return;
        if (data.type === 'full') {
          callbacks.onStatus('Esta sala já está cheia (5/5 jogadores).');
          leave();
        } else if (data.type === 'roster') {
          roster = data.roster || [];
          callbacks.onRoster(roster);
        } else if (data.type === 'start') {
          callbacks.onStartGame(data);
        } else if (data.type === 'state') {
          callbacks.onWorldState(data);
        }
      });

      const onClosed = () => {
        callbacks.onStatus('Conexão com o Host encerrada.');
        callbacks.onDisconnect();
        leave();
      };
      hostConn.on('close', onClosed);
      hostConn.on('error', onClosed);
    });

    peer.on('error', err => {
      callbacks.onStatus(`Não foi possível conectar à sala ${roomCode} (${err.type || err.message}).`);
      leave();
    });
  }

  function updateMyHero(heroId, nick) {
    myHeroId = heroId;
    if (nick) myName = nick.trim().slice(0, 14) || myName;
    if (role === 'host') {
      const me = roster.find(r => r.id === myId);
      if (me) { me.heroId = myHeroId; me.name = myName; syncRoster(); }
    } else if (role === 'client') {
      sendToHost({ type: 'heroUpdate', heroId: myHeroId, name: myName });
    }
  }

  function hostStartMatch(payload) {
    if (role !== 'host') return;
    broadcast(Object.assign({ type: 'start', roster }, payload));
  }

  function hostSendState(statePayload) {
    if (role !== 'host' || conns.size === 0) return;
    broadcast(Object.assign({ type: 'state' }, statePayload));
  }

  function clientSendInput(inputPayload) {
    if (role !== 'client') return;
    sendToHost(Object.assign({ type: 'input' }, inputPayload));
  }

  function clientSendAction(actionName, angle) {
    if (role !== 'client') return;
    sendToHost({ type: 'action', action: actionName, angle });
  }

  return {
    MAX_PLAYERS,
    init(cbs) { Object.assign(callbacks, cbs); },
    createRoom,
    joinRoom,
    leave,
    updateMyHero,
    hostStartMatch,
    hostSendState,
    clientSendInput,
    clientSendAction,
    getRole: () => role,
    getRoomCode: () => roomCode,
    getMyId: () => myId,
    getRoster: () => roster,
    isOnline: () => role === 'host' || role === 'client',
    isHost: () => role === 'host',
    isClient: () => role === 'client'
  };
})();
