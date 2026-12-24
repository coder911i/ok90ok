// Standard Google Identity Services (GSI) / OAuth Helper — Zero Firebase
export interface GoogleAuthResult {
  ok: boolean;
  idToken?: string;
  email?: string;
  name?: string;
  message?: string;
}

export async function requestGoogleSignIn(clientId?: string): Promise<GoogleAuthResult> {
  const effectiveClientId = clientId || (import.meta.env.VITE_GOOGLE_CLIENT_ID as string) || '';
  if (!effectiveClientId) {
    return {
      ok: false,
      message: 'Google OAuth is waiting for Client ID. Please configure GOOGLE_CLIENT_ID in your server environment.',
    };
  }

  const google = (window as unknown as {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: unknown) => void;
          prompt: (cb: (notification: { isNotDisplayed: () => boolean; isSkippedMoment: () => boolean }) => void) => void;
        };
      };
    };
  }).google;

  const gsiId = google?.accounts?.id;
  if (!gsiId) {
    return {
      ok: false,
      message: 'Google Sign-In script is not loaded in this browser window.',
    };
  }

  return new Promise((resolve) => {
    try {
      gsiId.initialize({
        client_id: effectiveClientId,
        callback: (response: { credential?: string }) => {
          if (response?.credential) {
            resolve({ ok: true, idToken: response.credential });
          } else {
            resolve({ ok: false, message: 'Google Sign-In did not return a credential token.' });
          }
        },
      });
      gsiId.prompt((notification) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          resolve({ ok: false, message: 'Google Sign-In popup or prompt was dismissed.' });
        }
      });
    } catch (err) {
      resolve({
        ok: false,
        message: err instanceof Error ? err.message : 'Unable to initialize Google Sign-In.',
      });
    }
  });
}
