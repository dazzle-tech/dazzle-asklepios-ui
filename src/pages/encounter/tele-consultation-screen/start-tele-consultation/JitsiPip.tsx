import { Rnd } from 'react-rnd';
import React, { useEffect, useRef } from 'react';
import config from '../../../../../app-config';

const DEFAULT_DOMAIN = 'meet.ffmuc.net';

function resolveDomain(value?: string) {
  const trimmed = value?.trim() ?? '';
  if (!trimmed || /^\$\{[^}]+\}$/.test(trimmed)) return DEFAULT_DOMAIN;
  return trimmed;
}

function buildMeetingUrl(domain: string, roomName: string, displayName: string, email: string) {
  const hashParts = ['config.prejoinPageEnabled=false', 'config.prejoinConfig.enabled=false'];
  if (displayName) hashParts.push(`userInfo.displayName="${encodeURIComponent(displayName)}"`);
  if (email) hashParts.push(`userInfo.email="${encodeURIComponent(email)}"`);
  return `https://${domain}/${encodeURIComponent(roomName)}#${hashParts.join('&')}`;
}

export default function FloatingPiPJitsi({
  roomName,
  displayName,
  email,
  onClose
}: {
  roomName: string;
  displayName: string;
  email: string;
  requestId?: number;
  onClose: () => void;
}) {
  const callWindowRef = useRef<Window | null>(null);
  const domain = resolveDomain(config.jitsiDomain);
  const meetingUrl = buildMeetingUrl(domain, roomName, displayName, email);

  const openCallWindow = () => {
    if (callWindowRef.current && !callWindowRef.current.closed) {
      callWindowRef.current.focus();
      return callWindowRef.current;
    }
    // Portrait-ish popup matching the preferred call window size.
    const width = 480;
    const height = 720;
    const left = Math.max(40, Math.round((window.screenAvailWidth - width) / 2 - 220));
    const top = Math.max(40, Math.round((window.screenAvailHeight - height) / 2));
    const win = window.open(
      meetingUrl,
      `asklepios-jitsi-${roomName}`,
      `popup=yes,width=${width},height=${height},left=${left},top=${top},noopener,noreferrer`
    );
    callWindowRef.current = win;
    return win;
  };

  useEffect(() => {
    openCallWindow();
    const timer = window.setInterval(() => {
      if (callWindowRef.current?.closed) {
        callWindowRef.current = null;
      }
    }, 1000);
    return () => {
      window.clearInterval(timer);
      if (callWindowRef.current && !callWindowRef.current.closed) {
        callWindowRef.current.close();
      }
      callWindowRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meetingUrl]);

  const handleClose = () => {
    if (callWindowRef.current && !callWindowRef.current.closed) {
      callWindowRef.current.close();
    }
    callWindowRef.current = null;
    onClose();
  };

  return (
    <Rnd
      default={{ x: window.innerWidth - 360, y: 100, width: 320, height: 140 }}
      bounds="window"
      minWidth={280}
      minHeight={120}
      dragHandleClassName="jitsi-float-header"
      style={{
        zIndex: 1000,
        background: '#111',
        color: '#fff',
        borderRadius: 8,
        boxShadow: '0 8px 24px rgba(0,0,0,.25)'
      }}
    >
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <div
          className="jitsi-float-header"
          style={{ display: 'flex', justifyContent: 'space-between', padding: 8 }}
        >
          <strong>Call</strong>
          <button onClick={handleClose}>Close</button>
        </div>
        <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ fontSize: 13, opacity: 0.9 }}>
            Meeting opened in a new window ({domain}).
          </div>
          <button onClick={openCallWindow}>Reopen call window</button>
        </div>
      </div>
    </Rnd>
  );
}
