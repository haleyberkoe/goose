import { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Loader2, RefreshCw } from 'lucide-react';
import { Button } from '../../src/components/ui/button';
import { defineMessages, useIntl } from '../../src/i18n';
import { useConfig } from '../../src/components/ConfigContext';
import {
  checkMesh,
  connectMesh,
  friendlyModelName,
  MESH_CONTEXT_LIMIT,
  type MeshStatus,
} from './mesh';
import MeshJellyfish from './MeshJellyfish';
import { SPIRAL, SPIRAL_MAIN_GRADIENT } from './spiral';

const INSTALL_COMMAND = 'brew install Mesh-LLM/tap/mesh-llm && mesh-llm client --auto';

const i18n = defineMessages({
  title: { id: 'newOnboarding.mesh.cardTitle', defaultMessage: 'Start Instantly' },
  body: {
    id: 'newOnboarding.mesh.cardBody',
    defaultMessage: 'Chat with open models running on Mesh LLM’s global network of shared compute.',
  },
  connecting: { id: 'newOnboarding.mesh.connecting', defaultMessage: 'Connecting…' },
  checking: { id: 'newOnboarding.mesh.checking', defaultMessage: 'Looking for the mesh…' },
  online: {
    id: 'newOnboarding.mesh.online',
    defaultMessage: 'Online · {model}',
  },
  offlineTitle: {
    id: 'newOnboarding.mesh.offlineTitle',
    defaultMessage: 'Install Mesh LLM to use this',
  },
  copy: { id: 'newOnboarding.mesh.copy', defaultMessage: 'Copy install command' },
  copied: { id: 'newOnboarding.mesh.copied', defaultMessage: 'Copied, paste it in Terminal' },
  checkAgain: { id: 'newOnboarding.mesh.checkAgain', defaultMessage: 'Check again' },
  failed: {
    id: 'newOnboarding.mesh.failed',
    defaultMessage: "Couldn't connect. Try again, or pick another option.",
  },
});

interface MeshStartCardProps {
  onConfigured: (providerName: string, modelId?: string) => Promise<void>;
}

export default function MeshStartCard({ onConfigured }: MeshStartCardProps) {
  const intl = useIntl();
  const { upsert } = useConfig();
  const [status, setStatus] = useState<MeshStatus | null>(null);
  const [checking, setChecking] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  // Mesh LLM takes a few seconds to join the network after it starts, so keep
  // looking for a bit before telling someone to install it.
  const refresh = useCallback(async (attempts = 1) => {
    setChecking(true);
    let result = await checkMesh();
    for (let i = 1; i < attempts && !result.online; i++) {
      await new Promise((r) => setTimeout(r, 1500));
      result = await checkMesh();
    }
    setStatus(result);
    setChecking(false);
  }, []);

  useEffect(() => {
    void refresh(7);
  }, [refresh]);

  const start = async () => {
    if (!status?.bestModel) return;
    setConnecting(true);
    setFailed(false);
    try {
      const providerName = await connectMesh(status.models);
      await upsert('GOOSE_CONTEXT_LIMIT', MESH_CONTEXT_LIMIT, false);
      await onConfigured(providerName, status.bestModel);
    } catch (error) {
      console.error('Failed to connect to Mesh LLM:', error);
      setFailed(true);
      setConnecting(false);
    }
  };

  const copyInstall = async () => {
    await navigator.clipboard.writeText(INSTALL_COMMAND);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const online = !!status?.online && !!status.bestModel;

  return (
    <div
      role={online ? 'button' : undefined}
      tabIndex={online ? 0 : undefined}
      aria-busy={connecting}
      onClick={online && !connecting ? start : undefined}
      onKeyDown={(event) => {
        if (online && !connecting && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          void start();
        }
      }}
      className={`h-full rounded-xl p-[2px] transition-all duration-200 ${
        online
          ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-10px_#FF00FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF00FF]'
          : ''
      }`}
      style={{ background: SPIRAL_MAIN_GRADIENT }}
    >
      <div
        className="flex h-full flex-col rounded-[10px] bg-background-primary p-4"
        style={{
          backgroundImage: `linear-gradient(110deg, ${SPIRAL.pink}0f, ${SPIRAL.blue}0f)`,
        }}
      >
        <MeshJellyfish className="-ml-1 mb-2 h-12 w-12" />
        <span className="block text-base font-medium text-text-default">
          {intl.formatMessage(i18n.title)}
        </span>
        <p className="mt-1 mb-3 flex-1 text-sm text-text-muted">{intl.formatMessage(i18n.body)}</p>

        {online && (
          <span className="flex items-center gap-1.5 text-xs text-text-secondary">
            {connecting ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                {intl.formatMessage(i18n.connecting)}
              </>
            ) : (
              <>
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-60" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-green-500" />
                </span>
                <span className="truncate">
                  {intl.formatMessage(i18n.online, {
                    model: friendlyModelName(status.bestModel!),
                  })}
                </span>
              </>
            )}
          </span>
        )}

        {checking && !status && (
          <span className="flex items-center gap-2 text-xs text-text-secondary">
            <Loader2 className="size-3.5 animate-spin" />
            {intl.formatMessage(i18n.checking)}
          </span>
        )}

        {status && !online && (
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-text-default">
              {intl.formatMessage(i18n.offlineTitle)}
            </span>
            <Button variant="outline" size="sm" onClick={copyInstall} className="w-full">
              {copied ? <Check /> : <Copy />}
              {intl.formatMessage(copied ? i18n.copied : i18n.copy)}
            </Button>
            <button
              onClick={() => refresh(3)}
              disabled={checking}
              className="flex items-center justify-center gap-1 text-xs text-text-secondary hover:text-text-primary"
            >
              <RefreshCw className={`size-3 ${checking ? 'animate-spin' : ''}`} />
              {intl.formatMessage(i18n.checkAgain)}
            </button>
          </div>
        )}

        {failed && (
          <p className="mt-2 text-xs text-text-danger">{intl.formatMessage(i18n.failed)}</p>
        )}
      </div>
    </div>
  );
}
