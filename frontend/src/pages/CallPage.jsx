import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { fetchMe } from '../api';
import io from 'socket.io-client';

export default function CallPage() {
  const [params] = useSearchParams();
  const callType = params.get('type') || 'video';
  const remoteUser = params.get('user') || 'Unknown';
  const localRef = useRef(null);
  const remoteRef = useRef(null);
  const [status, setStatus] = useState('Connecting...');
  const [socket, setSocket] = useState(null);
  const [me, setMe] = useState(null);
  const pcRef = useRef(null);
  const streamRef = useRef(null);
  const nav = useNavigate();

  useEffect(() => {
    fetchMe().then(setMe).catch(() => {});
  }, []);

  useEffect(() => {
    if (!me) return;
    const s = io('http://localhost:4000', {
      query: { userId: me.username }
    });
    setSocket(s);
    return () => s.disconnect();
  }, [me]);

  useEffect(() => {
    if (!socket) return;

    const initCall = async () => {
      try {
        const constraints = callType === 'video' ? { video: true, audio: true } : { audio: true, video: false };
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = stream;
        if (localRef.current) localRef.current.srcObject = stream;

        const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
        pcRef.current = pc;

        stream.getTracks().forEach(track => pc.addTrack(track, stream));

        pc.ontrack = (event) => {
          if (remoteRef.current) remoteRef.current.srcObject = event.streams[0];
          setStatus('Connected');
        };

        pc.onicecandidate = (event) => {
          if (event.candidate) {
            socket.emit('webrtc-signal', { to: remoteUser, signal: { type: 'candidate', candidate: event.candidate } });
          }
        };

        // Signaling
        socket.on('webrtc-signal', async (data) => {
          if (data.signal.type === 'offer') {
            await pc.setRemoteDescription(new RTCSessionDescription(data.signal.offer));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            socket.emit('webrtc-signal', { to: remoteUser, signal: { type: 'answer', answer } });
          }
          if (data.signal.type === 'answer') {
            await pc.setRemoteDescription(new RTCSessionDescription(data.signal.answer));
          }
          if (data.signal.type === 'candidate') {
            await pc.addIceCandidate(new RTCIceCandidate(data.signal.candidate));
          }
        });

        // Create offer
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit('webrtc-signal', { to: remoteUser, signal: { type: 'offer', offer } });
        setStatus('Ringing...');
      } catch (err) {
        setStatus('Error: ' + err.message);
      }
    };

    initCall();

    return () => {
      streamRef.current?.getTracks().forEach(t => t.stop());
      pcRef.current?.close();
      socket.off('webrtc-signal');
    };
  }, [socket, callType, remoteUser]);

  const endCall = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    pcRef.current?.close();
    nav('/messages');
  };

  return (
    <div className="call-container">
      <h3>Call with {remoteUser}</h3>
      <p className="call-status">{status}</p>
      <div className="streams">
        <div className="stream-box">
          <p>You</p>
          <video ref={localRef} autoPlay muted playsInline className="stream-video" />
        </div>
        <div className="stream-box">
          <p>{remoteUser}</p>
          <video ref={remoteRef} autoPlay playsInline className="stream-video" />
        </div>
      </div>
      <button className="btn-end-call" onClick={endCall}>End Call</button>
    </div>
  );
}
