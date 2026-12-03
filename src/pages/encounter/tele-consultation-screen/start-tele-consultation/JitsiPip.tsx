import { Rnd } from 'react-rnd';
import { JitsiMeeting } from '@jitsi/react-sdk';
import React, { useRef } from 'react';
import config from '../../../../../app-config';
import {
  useMarkTeleconsultationPatientJoinedMutation,
  useMarkTeleconsultationPatientLeftMutation
} from '@/services/encounter/teleconsultationRequestService';

export default function FloatingPiPJitsi({
  roomName,
  displayName,
  email,
  requestId,
  onClose
}: {
  roomName: string;
  displayName: string;
  email: string;
  requestId?: number;
  onClose: () => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const remoteParticipantsRef = useRef<Set<string>>(new Set());
  const domain =
    !config.jitsiDomain || /^\$\{[^}]+\}$/.test(config.jitsiDomain)
      ? 'meet.ffmuc.net'
      : config.jitsiDomain;
  const jwt =
    !config.jitsiJwt?.trim() || /^\$\{[^}]+\}$/.test(config.jitsiJwt.trim())
      ? undefined
      : config.jitsiJwt.trim();
  const [markPatientJoined] = useMarkTeleconsultationPatientJoinedMutation();
  const [markPatientLeft] = useMarkTeleconsultationPatientLeftMutation();

  const reportJoined = () => {
    if (!requestId) return;
    markPatientJoined(requestId)
      .unwrap()
      .catch(() => undefined);
  };

  const reportLeft = () => {
    if (!requestId) return;
    markPatientLeft(requestId)
      .unwrap()
      .catch(() => undefined);
  };

  return (
    <Rnd
      default={{ x: window.innerWidth - 420, y: 100, width: 600, height: 400 }}
      bounds="window"
      minWidth={320}
      minHeight={200}
      dragHandleClassName="jitsi-float-header"
      style={{
        zIndex: 1000,
        background: '#111',
        borderRadius: 8,
        boxShadow: '0 8px 24px rgba(0,0,0,.25)'
      }}
    >
      <div ref={containerRef} style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <div
          className="jitsi-float-header"
          style={{ display: 'flex', justifyContent: 'space-between', padding: 6 }}
        >
          <strong>Call</strong>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={onClose}>Close</button>
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <JitsiMeeting
            domain={domain}
            roomName={roomName}
            jwt={jwt}
            userInfo={{ displayName, email }}
            configOverwrite={{
              prejoinPageEnabled: false,
              prejoinConfig: { enabled: false },
              enableWelcomePage: false,
              requireDisplayName: false,
              disableDeepLinking: true,
              startWithAudioMuted: false,
              startWithVideoMuted: false
            }}
            interfaceConfigOverwrite={{
              SHOW_JITSI_WATERMARK: false,
              SHOW_WATERMARK_FOR_GUESTS: false,
              DISABLE_JOIN_LEAVE_NOTIFICATIONS: true
            }}
            onApiReady={api => {
              remoteParticipantsRef.current = new Set();

              api.addEventListener('participantJoined', (participant: { id?: string }) => {
                const id = participant?.id;
                if (!id) return;
                const remotes = remoteParticipantsRef.current;
                const wasEmpty = remotes.size === 0;
                remotes.add(id);
                if (wasEmpty) reportJoined();
              });

              api.addEventListener('participantLeft', (participant: { id?: string }) => {
                const id = participant?.id;
                if (!id) return;
                const remotes = remoteParticipantsRef.current;
                remotes.delete(id);
                if (remotes.size === 0) reportLeft();
              });
            }}
            getIFrameRef={n => {
              if (n) n.style.height = '100%';
            }}
          />
        </div>
      </div>
    </Rnd>
  );
}
