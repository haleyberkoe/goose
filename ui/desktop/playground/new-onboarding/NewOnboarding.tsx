import { useState } from 'react';
import { Goose } from '../../src/components/icons';
import { useConfig } from '../../src/components/ConfigContext';
import { useModelAndProvider } from '../../src/components/ModelAndProviderContext';
import { acpListProviderDetails, acpSaveDefaults } from '../../src/acp/providers';
import ProviderSelector from './ProviderSelector';
import OnboardingSuccess from './OnboardingSuccess';
import MeshStartCard from './MeshStartCard';
import OikCard from './OikCard';
import { defineMessages, useIntl } from '../../src/i18n';

const i18n = defineMessages({
  welcomeTitle: {
    id: 'newOnboarding.onboardingGuard.welcomeTitle',
    defaultMessage: 'Welcome to goose',
  },
  about: {
    id: 'newOnboarding.onboardingGuard.about',
    defaultMessage:
      'goose is an open-source agent that gives you the freedom to choose your providers, run models locally, and access free inference through MeshLLM.',
  },
});

const TELEMETRY_CONFIG_KEY = 'GOOSE_TELEMETRY_ENABLED';

/**
 * Prototype of a redesigned onboarding flow. It started as a copy of
 * src/components/onboarding/OnboardingGuard.tsx and is free to diverge: it
 * only runs in the playground ("New onboarding" tab), never in the real app.
 */
export default function NewOnboarding() {
  const intl = useIntl();
  const { upsert } = useConfig();
  const { refreshCurrentModelAndProvider } = useModelAndProvider();

  const [hasSelection, setHasSelection] = useState(false);
  const [configuredProviderDisplayName, setConfiguredProviderDisplayName] = useState<string | null>(
    null
  );

  const handleConfigured = async (providerName: string, modelId?: string) => {
    const providers = await acpListProviderDetails();
    const matchedProvider = providers.find((p) => p.name === providerName);
    const resolvedModel = modelId ?? matchedProvider?.metadata.default_model ?? null;
    await acpSaveDefaults(providerName, resolvedModel);
    await refreshCurrentModelAndProvider();
    setConfiguredProviderDisplayName(matchedProvider?.metadata.display_name || providerName);
  };

  const finishOnboarding = async (telemetryEnabled: boolean) => {
    await upsert(TELEMETRY_CONFIG_KEY, telemetryEnabled, false);
    // The onboarding tab only shows the flow; real work happens in the Goose app
    // tab, which switches to the setup this onboarding just made.
    window.parent.postMessage({ type: 'goose-playground:use-onboarding-setup' }, '*');
    window.location.reload();
  };

  if (configuredProviderDisplayName) {
    return (
      <OnboardingSuccess providerName={configuredProviderDisplayName} onFinish={finishOnboarding} />
    );
  }

  return (
    <div className="relative h-screen w-full bg-background-default overflow-hidden">
      <div className="relative h-full overflow-y-auto">
        <div
          className={`flex flex-col items-center p-4 pb-8 transition-all duration-500 ease-in-out ${hasSelection ? 'pt-8' : 'pt-[8vh]'}`}
        >
          <div className="max-w-3xl w-full mx-auto">
            <div
              className={`text-left transition-all duration-500 ease-in-out ${hasSelection ? 'max-h-0 opacity-0 mb-0 overflow-hidden' : 'max-h-96 opacity-100 mb-8 overflow-visible'}`}
            >
              <div className="mb-4">
                <Goose className="size-14" />
              </div>
              <h1 className="text-2xl sm:text-4xl font-light mb-3">
                {intl.formatMessage(i18n.welcomeTitle)}
              </h1>
              <p className="text-lg text-text-muted">{intl.formatMessage(i18n.about)}</p>
            </div>

            <ProviderSelector
              onConfigured={handleConfigured}
              onFirstSelection={() => setHasSelection(true)}
              leadingOption={<MeshStartCard onConfigured={handleConfigured} />}
            />

            {!hasSelection && <OikCard />}
          </div>
        </div>
      </div>
    </div>
  );
}
