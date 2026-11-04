import type { RefObject } from 'react';
import Hub from '../Hub';
import type { LiveVoiceController } from '../../liveVoice/useLiveVoice';
import type { View, ViewOptions } from '../../utils/navigationUtils';
import { defineMessages, useIntl } from '../../i18n';

// The kit is published today as GDK; the docs live under /docs/gdk.
const OIK_DOCS_URL = 'https://goose-docs.ai/docs/gdk';

const i18n = defineMessages({
  title: { id: 'buildAgent.title', defaultMessage: 'Build your own agent' },
  description: {
    id: 'buildAgent.description',
    defaultMessage:
      'Describe your agent idea and goose will help you build it with the Open Intelligence Kit.',
  },
  context: {
    id: 'buildAgent.context',
    defaultMessage: '(Building with OIK, the Open Intelligence Kit behind goose. Docs: {docsUrl})',
  },
});

/**
 * A chat start screen for building agents with OIK: the regular new-chat
 * screen with its own header, and a short note added to the first message so
 * goose knows which kit and docs to use.
 */
export default function BuildAgentView({
  setView,
  draftRef,
  liveVoice,
}: {
  setView: (view: View, viewOptions?: ViewOptions) => void;
  draftRef: RefObject<string>;
  liveVoice: LiveVoiceController;
}) {
  const intl = useIntl();

  return (
    <Hub
      setView={setView}
      draftRef={draftRef}
      liveVoice={liveVoice}
      header={
        <div className="mb-6">
          <h1 className="text-4xl font-light text-text-primary mb-2">
            {intl.formatMessage(i18n.title)}
          </h1>
          <p className="text-lg text-text-secondary">{intl.formatMessage(i18n.description)}</p>
        </div>
      }
      prepareFirstMessage={(message) =>
        `${message}\n\n${intl.formatMessage(i18n.context, { docsUrl: OIK_DOCS_URL })}`
      }
    />
  );
}
