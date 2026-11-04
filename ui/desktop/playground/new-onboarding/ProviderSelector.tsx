import { useState, useEffect, useMemo, type ReactNode } from 'react';
import {
  acpCreateCustomProviderFromRequest,
  acpListSetupProviderDetails,
} from '../../src/acp/providers';
import type { ProviderDetails, UpdateCustomProviderRequest } from '../../src/types/providers';
import { Select } from '../../src/components/ui/Select';
import ProviderConfigForm from '../../src/components/onboarding/ProviderConfigForm';
import LocalModelPicker from '../../src/components/onboarding/LocalModelPicker';
import CustomProviderForm from '../../src/components/settings/providers/modal/subcomponents/forms/CustomProviderForm';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../src/components/ui/dialog';
import { Plus } from 'lucide-react';
import { defineMessages, useIntl } from '../../src/i18n';
import { useFeatures } from '../../src/contexts/FeaturesContext';
import { EggNest, HomeComputer } from './OptionIllustrations';

const i18n = defineMessages({
  useLocalModel: {
    id: 'newOnboarding.providerSelector.useLocalModel',
    defaultMessage: 'Run a Local Model',
  },
  localModelDescription: {
    id: 'newOnboarding.providerSelector.localModelDescription',
    defaultMessage: 'Download a model to run on this device. No account or API key needed.',
  },
  connectProvider: {
    id: 'newOnboarding.providerSelector.connectProvider',
    defaultMessage: 'Connect to a Provider',
  },
  connectProviderDescription: {
    id: 'newOnboarding.providerSelector.connectProviderDescription',
    defaultMessage:
      'Connect your API key for OpenAI, Anthropic, Google or dozens more. Switch anytime.',
  },
  selectProvider: {
    id: 'newOnboarding.providerSelector.selectProvider',
    defaultMessage: 'Select a provider',
  },
  addCustomProvider: {
    id: 'newOnboarding.providerSelector.addCustomProvider',
    defaultMessage: 'Add a custom provider',
  },
  addCustomProviderTitle: {
    id: 'newOnboarding.providerSelector.addCustomProviderTitle',
    defaultMessage: 'Add Custom Provider',
  },
});

const LOCAL_MODEL = 'local-model' as const;
const OWN_PROVIDER = 'own-provider' as const;

type SelectedPath = typeof LOCAL_MODEL | typeof OWN_PROVIDER | null;

interface ProviderOption {
  value: string;
  label: string;
  provider: ProviderDetails;
}

interface ProviderSelectorProps {
  onConfigured: (providerName: string, modelId?: string) => void | Promise<void>;
  onFirstSelection?: () => void;
  /** An extra option shown first in the row (the Mesh LLM card). */
  leadingOption?: ReactNode;
}

const COLUMNS = ['sm:grid-cols-1', 'sm:grid-cols-1', 'sm:grid-cols-2', 'sm:grid-cols-3'];

export default function ProviderSelector({
  onConfigured,
  onFirstSelection,
  leadingOption,
}: ProviderSelectorProps) {
  const intl = useIntl();
  const { localInference } = useFeatures();
  const [providerList, setProviderList] = useState<ProviderDetails[]>([]);
  const [selectedOption, setSelectedOption] = useState<ProviderOption | null>(null);
  const [selectedPath, setSelectedPath] = useState<SelectedPath>(null);
  const [showCustomModal, setShowCustomModal] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setProviderList(await acpListSetupProviderDetails());
      } catch (err) {
        console.error('Failed to fetch providers:', err);
      }
    };
    load();
  }, []);

  const options: ProviderOption[] = useMemo(() => {
    return [...providerList]
      .sort((a, b) => {
        const aPreferred = a.provider_type === 'Preferred' ? 0 : 1;
        const bPreferred = b.provider_type === 'Preferred' ? 0 : 1;
        if (aPreferred !== bPreferred) return aPreferred - bPreferred;
        return a.metadata.display_name.localeCompare(b.metadata.display_name);
      })
      .map((provider) => ({
        value: provider.name,
        label: provider.metadata.display_name,
        provider,
      }));
  }, [providerList]);

  const fuzzyFilterOption = (option: { label: string; value: string }, inputValue: string) => {
    const normalize = (s: string) => s.toLowerCase().replace(/[\s_-]/g, '');
    return (
      normalize(option.label).includes(normalize(inputValue)) ||
      normalize(option.value).includes(normalize(inputValue))
    );
  };

  const handleLocalModelClick = () => {
    setSelectedPath(LOCAL_MODEL);
    setSelectedOption(null);
    onFirstSelection?.();
  };

  const handleOwnProviderClick = () => {
    setSelectedPath(OWN_PROVIDER);
    onFirstSelection?.();
  };

  const handleProviderSelect = (option: ProviderOption | null) => {
    setSelectedOption(option);
    if (option) onFirstSelection?.();
  };

  const handleCreateCustomProvider = async (data: UpdateCustomProviderRequest) => {
    const result = await acpCreateCustomProviderFromRequest(data);
    setShowCustomModal(false);
    if (result.provider_name) {
      await onConfigured(result.provider_name);
    }
  };

  const selectedProvider = selectedOption?.provider ?? null;

  return (
    <div>
      <div
        className={`grid grid-cols-1 ${COLUMNS[(leadingOption ? 1 : 0) + 1 + (localInference ? 1 : 0)]} gap-3 mb-6`}
      >
        {leadingOption}
        <div
          onClick={handleOwnProviderClick}
          className={`p-4 border rounded-xl transition-all duration-200 cursor-pointer group ${
            selectedPath === OWN_PROVIDER
              ? 'border-[#FF00FF] bg-background-muted'
              : 'border-border-default bg-background-muted hover:border-[#FF00FF]'
          }`}
        >
          <EggNest className="-ml-1 mb-2 h-12 w-12" />
          <span className="font-medium text-text-default text-base block">
            {intl.formatMessage(i18n.connectProvider)}
          </span>
          <p className="text-text-muted text-sm mt-1">
            {intl.formatMessage(i18n.connectProviderDescription)}
          </p>
        </div>

        {localInference && (
          <div
            onClick={handleLocalModelClick}
            className={`p-4 border rounded-xl transition-all duration-200 cursor-pointer group ${
              selectedPath === LOCAL_MODEL
                ? 'border-[#FF00FF] bg-background-muted'
                : 'border-border-default bg-background-muted hover:border-[#FF00FF]'
            }`}
          >
            <HomeComputer className="-ml-1 mb-2 h-12 w-12" />
            <span className="font-medium text-text-default text-base block">
              {intl.formatMessage(i18n.useLocalModel)}
            </span>
            <p className="text-text-muted text-sm mt-1">
              {intl.formatMessage(i18n.localModelDescription)}
            </p>
          </div>
        )}
      </div>

      {localInference && selectedPath === LOCAL_MODEL && (
        <div className="animate-in fade-in slide-in-from-top-2 duration-300">
          <LocalModelPicker onConfigured={onConfigured} />
        </div>
      )}

      {selectedPath === OWN_PROVIDER && (
        <div className="animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="mb-4">
            <Select
              options={options}
              value={selectedOption}
              onChange={(option) => handleProviderSelect(option as ProviderOption | null)}
              placeholder={intl.formatMessage(i18n.selectProvider)}
              isClearable
              isSearchable
              autoFocus
              filterOption={fuzzyFilterOption}
            />
          </div>

          <button
            onClick={() => setShowCustomModal(true)}
            className="flex items-center gap-1 text-sm text-text-muted hover:text-text-default transition-colors mb-6"
          >
            <Plus size={14} />
            <span>{intl.formatMessage(i18n.addCustomProvider)}</span>
          </button>

          {selectedProvider && (
            <ProviderConfigForm
              key={selectedProvider.name}
              provider={selectedProvider}
              onConfigured={onConfigured}
            />
          )}
        </div>
      )}

      <Dialog open={showCustomModal} onOpenChange={setShowCustomModal}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{intl.formatMessage(i18n.addCustomProviderTitle)}</DialogTitle>
          </DialogHeader>
          <CustomProviderForm
            initialData={null}
            isEditable={true}
            onSubmit={handleCreateCustomProvider}
            onCancel={() => setShowCustomModal(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
