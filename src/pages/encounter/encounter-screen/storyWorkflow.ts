import config from '../../../../app-config';

/** The stage of the Story workflow that failed (the backend names it; the others are this screen's own). */
export class StoryError extends Error {
  stage: string;
  constructor(stage: string, message: string) {
    super(message);
    this.stage = stage;
  }
}

const authHeaders = (): Record<string, string> => {
  const jwt = localStorage.getItem('id_token') || localStorage.getItem('token');
  return jwt ? { Authorization: `Bearer ${jwt}` } : {};
};

const backend = () => (config.backendBaseURL || 'http://localhost:8080').replace(/\/+$/, '');

const call = async (stage: string, path: string, init?: RequestInit): Promise<Response> => {
  let res: Response;
  try {
    res = await fetch(`${backend()}${path}`, { ...init, headers: { ...authHeaders(), ...(init?.headers || {}) } });
  } catch {
    throw new StoryError(stage, 'The server could not be reached.');
  }
  if (!res.ok) {
    let body: any = null;
    try {
      body = await res.json();
    } catch {
      /* no JSON body */
    }
    throw new StoryError(body?.stage || stage, body?.message || `The request failed (HTTP ${res.status}).`);
  }
  return res;
};

/** The real identifiers of the patient in each system; apexPatientId is null when the patient is not registered in APEX. */
export type StoryIdentity = { askPatientId: string; apexPatientId: string | null };

export type PreparedStory = { artifactId: string; record: Record<string, unknown>; identity: StoryIdentity };

/**
 * One Story run for the open encounter: the backend exports it, saves it, has the AI service prepare the patient
 * journey and saves that; this then fetches the prepared JSON by its opaque id. Nothing is kept in browser storage.
 */
export const prepareStory = async (encounterId: number): Promise<PreparedStory> => {
  const started = await (await call('export', `/api/patient/encounter/${encodeURIComponent(encounterId)}/story`, { method: 'POST' })).json();
  const artifactId = started?.artifactId;
  if (typeof artifactId !== 'string' || !artifactId) {
    throw new StoryError('export', 'The server did not return a Story.');
  }
  const record = await (await call('retrieval', `/api/patient/story-artifacts/${encodeURIComponent(artifactId)}`)).json();
  if (!record || typeof record !== 'object' || !record.story) {
    throw new StoryError('retrieval', 'The prepared Story is not in the expected format.');
  }
  const ask = started?.askPatientId;
  if (typeof ask !== 'string' || !ask) {
    throw new StoryError('export', 'The server did not return the patient identity of the Story.');
  }
  const apex = typeof started?.apexPatientId === 'string' && started.apexPatientId ? started.apexPatientId : null;
  return { artifactId, record, identity: { askPatientId: ask, apexPatientId: apex } };
};

const somalusOrigin = (): string => new URL(config.somalusBaseUrl).origin;

/**
 * Opens SOMALUS and passes the prepared response to it in memory. SOMALUS announces it is ready; the record is sent
 * only to the window opened here and only to the configured SOMALUS origin, and only after that same window and
 * origin sent the ready message. Returns false when the browser blocked the new window (nothing is sent then).
 */
export const openInSomalus = (story: PreparedStory): boolean => {
  const origin = somalusOrigin();
  const target = new URL('story-handoff', config.somalusBaseUrl.replace(/\/*$/, '/')).toString();
  const win = window.open(target, 'somalus-story');
  if (!win) return false;

  const stop = () => {
    window.removeEventListener('message', onMessage);
    window.clearTimeout(timer);
  };
  const onMessage = (e: MessageEvent) => {
    if (e.origin !== origin || e.source !== win || e.data?.type !== 'somalus-story-ready') return;
    win.postMessage({ type: 'somalus-story', artifactId: story.artifactId, record: story.record, identity: story.identity }, origin);
    stop();
  };
  const timer = window.setTimeout(stop, 60000);
  window.addEventListener('message', onMessage);
  return true;
};
