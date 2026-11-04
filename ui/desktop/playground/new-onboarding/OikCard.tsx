import { ArrowUpRight } from 'lucide-react';
import { defineMessages, useIntl } from '../../src/i18n';
import { SPIRAL } from './spiral';

// The kit is published today as GDK; the docs live under /docs/gdk.
const OIK_DOCS_URL = 'https://goose-docs.ai/docs/gdk';

const i18n = defineMessages({
  eyebrow: { id: 'newOnboarding.oik.eyebrow', defaultMessage: 'Open Intelligence Kit' },
  title: {
    id: 'newOnboarding.oik.title',
    defaultMessage: 'Build your own agent',
  },
  body: {
    id: 'newOnboarding.oik.body',
    defaultMessage:
      'goose is powered by the Open Intelligence Kit, an open-source agent development platform that makes it easy to embed intelligence into your own applications.',
  },
  cta: { id: 'newOnboarding.oik.cta', defaultMessage: 'Explore OIK' },
});

/** A feature block inviting builders to the kit behind goose. */
export default function OikCard() {
  const intl = useIntl();

  return (
    <div
      className="relative mt-8 overflow-hidden rounded-2xl border border-border-default bg-background-primary p-6"
      style={{
        backgroundImage: `linear-gradient(110deg, ${SPIRAL.pink}0d, ${SPIRAL.blue}0d)`,
      }}
    >
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex-1 min-w-0">
          <p
            className="mb-1 text-xs font-semibold uppercase tracking-widest"
            style={{ color: SPIRAL.pink }}
          >
            {intl.formatMessage(i18n.eyebrow)}
          </p>
          <h3 className="mb-2 text-2xl font-light text-text-primary">
            {intl.formatMessage(i18n.title)}
          </h3>
          <p className="text-sm text-text-muted">{intl.formatMessage(i18n.body)}</p>
        </div>
        <button
          onClick={() => void window.electron.openExternal(OIK_DOCS_URL)}
          className="group flex shrink-0 items-center justify-center gap-1.5 self-start rounded-full bg-background-inverse px-5 py-2.5 text-sm font-semibold text-text-inverse shadow-sm transition-transform hover:-translate-y-0.5 sm:self-center"
        >
          {intl.formatMessage(i18n.cta)}
          <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </button>
      </div>
    </div>
  );
}
